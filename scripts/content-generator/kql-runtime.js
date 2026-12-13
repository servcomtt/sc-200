// ===== KQL code panels (replaces the template's Python highlighter and line explainer) =====
const KQL_KEYWORDS = new Set(['where','summarize','project','project-away','project-rename','project-keep','project-reorder','extend','join','union','let','order','sort','by','top','take','limit','distinct','count','parse','parse-where','mv-expand','mv-apply','render','evaluate','invoke','make-series','datatable','externaldata','lookup','search','find','print','as','on','kind','inner','leftouter','rightouter','fullouter','leftanti','leftsemi','rightanti','rightsemi','innerunique','asc','desc','nulls','first','last','and','or','not','in','in~','has','has_any','has_all','contains','startswith','endswith','between','matches','regex','true','false','null','with','of','to','from','materialize','getschema','set','declare','pattern','restrict','access','alias','database','toscalar','tostring','todynamic']);
const KQL_FUNCS = new Set(['ago','now','bin','startofday','startofweek','endofday','datetime','timespan','dcount','dcountif','count','countif','sum','sumif','avg','min','max','make_set','make_list','make_bag','arg_max','arg_min','any','percentile','percentiles','stdev','variance','strcat','strcat_delim','substring','split','replace_string','replace_regex','extract','extract_all','parse_json','parse_xml','parse_url','tolower','toupper','trim','strlen','tostring','toint','tolong','toreal','todouble','todatetime','totimespan','tobool','isempty','isnotempty','isnull','isnotnull','iff','iif','case','coalesce','array_length','bag_keys','pack','pack_all','bag_pack','mv_expand','format_datetime','datetime_diff','dayofweek','hourofday','round','floor','ceiling','abs','log','pow','sqrt','row_number','prev','next','series_decompose','externaldata','ingestion_time','column_ifexists','has_ipv4','ipv4_is_private','ipv4_is_in_range','geo_info_from_ip_address','hash','hash_sha256','base64_decode_tostring','url_decode']);

function highlightKql(raw) {
  if (!raw) return '';
  const src = escHtml(raw);
  let out = '';
  let i = 0;
  const span = (cls, t) => '<span class="' + cls + '">' + t + '</span>';
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      let j = i; while (j < src.length && src[j] !== '\n') j++;
      out += span('py-c', src.slice(i, j)); i = j; continue;
    }
    if (c === '"' || c === "'" || (c === '@' && (src[i + 1] === '"' || src[i + 1] === "'")) || (src.slice(i, i + 6) === '&quot;') || (src.slice(i, i + 5) === '&#39;')) {
      let j = i;
      const q = src.slice(i, i + 6) === '&quot;' ? '&quot;' : (c === '@' ? src[i + 1] : c);
      j = i + (c === '@' ? 1 : 0) + q.length;
      while (j < src.length) {
        if (src[j] === '\\') { j += 2; continue; }
        if (src.slice(j, j + q.length) === q) { j += q.length; break; }
        if (src[j] === '\n') break;
        j++;
      }
      out += span('py-s', src.slice(i, j)); i = j; continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i; while (j < src.length && /[0-9._]/.test(src[j])) j++;
      if (j < src.length && /[smhd]/.test(src[j]) && !/[A-Za-z0-9_]/.test(src[j + 1] || '')) j++;
      out += span('py-n', src.slice(i, j)); i = j; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (j < src.length && /[A-Za-z0-9_\-]/.test(src[j])) j++;
      let word = src.slice(i, j);
      if (/-$/.test(word) && !KQL_KEYWORDS.has(word)) { word = word.replace(/-+$/, ''); j = i + word.length; }
      let cls = '';
      const lower = word.toLowerCase();
      if (KQL_KEYWORDS.has(lower)) cls = 'py-k';
      else if (src[j] === '(' && KQL_FUNCS.has(lower)) cls = 'py-f';
      else if (/^[A-Z][A-Za-z0-9]+$/.test(word) && /(^|\n)\s*$/.test(src.slice(Math.max(0, i - 40), i).replace(/[^\n]*\n/g, '\n').split('\n').pop() || '') ) cls = 'py-b';
      out += cls ? span(cls, word) : word; i = j; continue;
    }
    out += c; i++;
  }
  return out;
}
function highlightPython(raw) { return highlightKql(raw); }

function explainKqlLines(code) {
  const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
  return lines.map((line, idx) => {
    const t = line.trim();
    if (!t) return 'Blank line — separates logical steps for readability.';
    if (t.startsWith('//')) return 'Comment — explains the query for the reader; it is ignored when the query runs.';
    const m = t.replace(/^\|\s*/, '');
    const piped = /^\|/.test(t);
    const first = (m.match(/^[A-Za-z_][A-Za-z0-9_\-]*/) || [''])[0].toLowerCase();
    const map = {
      where: 'Filters rows — keeps only the rows that match the condition.',
      summarize: 'Aggregates rows into groups — computes the listed aggregates, optionally by the grouping columns.',
      project: 'Selects (and can rename or compute) the columns that continue down the pipeline.',
      'project-away': 'Removes the named columns from the output.',
      'project-rename': 'Renames columns without changing their values.',
      'project-keep': 'Keeps only the columns that match the given names or patterns.',
      'project-reorder': 'Changes the order of the output columns.',
      extend: 'Adds one or more calculated columns to every row.',
      join: 'Combines rows from this table with rows from another table on matching key columns.',
      union: 'Appends rows from the listed tables into one result set.',
      let: 'Defines a named value, table or function that later statements can reuse.',
      order: 'Sorts the rows by the listed columns.',
      sort: 'Sorts the rows by the listed columns.',
      top: 'Returns the first N rows after sorting by the given column.',
      take: 'Returns up to N arbitrary rows — useful for a quick look at the data.',
      limit: 'Returns up to N arbitrary rows — useful for a quick look at the data.',
      distinct: 'Returns the unique combinations of the listed columns.',
      count: 'Counts the rows in the current result set.',
      parse: 'Extracts values from a string column by using a pattern.',
      'mv-expand': 'Expands a multi-value (array or bag) column into one row per element.',
      render: 'Asks the client to draw the result as a chart.',
      evaluate: 'Runs a plugin over the current result set.',
      invoke: 'Calls a function with the current result set as its input.',
      datatable: 'Defines a small inline table of literal values.',
      externaldata: 'Reads data from an external storage location into a table.',
      'make-series': 'Builds evenly spaced time series from the rows.',
      lookup: 'Enriches rows by looking up matching values in a dimension table.',
      search: 'Searches for a term across the columns of the listed tables.',
      print: 'Evaluates and returns the given expressions as a one-row result.',
    };
    if (piped && map[first]) return map[first];
    if (!piped && idx === 0 && /^[A-Za-z_][A-Za-z0-9_]*$/.test(t)) return 'Starts the query by reading rows from the ' + t + ' table.';
    if (!piped && map[first] && first !== 'count') return map[first];
    if (/^(by\b|on\b|\$left|\$right)/i.test(t)) return 'Continues the previous operator: names the grouping or join keys.';
    if (/^[\)\]\}],?$/.test(t)) return 'Closes the preceding expression or sub-query.';
    if (/^\(/.test(t) || /\($/.test(t)) return 'Opens a nested expression or sub-query used by the previous line.';
    return 'Continues the expression from the previous line (additional columns, conditions or arguments).';
  });
}
function explainPythonLines(code) { return explainKqlLines(code); }

