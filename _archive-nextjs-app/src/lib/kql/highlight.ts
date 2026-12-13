export type KqlTokenClass = 'kw' | 'fn' | 'str' | 'num' | 'com' | 'op' | 'plain';

export interface KqlToken {
  text: string;
  cls: KqlTokenClass;
}

const KEYWORDS = new Set([
  'where', 'filter', 'project', 'project-away', 'project-rename', 'extend', 'summarize', 'by', 'join', 'kind', 'on',
  'union', 'sort', 'order', 'asc', 'desc', 'take', 'limit', 'top', 'distinct', 'count', 'parse', 'with', 'mv-expand',
  'let', 'and', 'or', 'in', 'between', 'contains', 'has', 'has_any', 'has_all', 'startswith', 'endswith', 'matches',
  'regex', 'true', 'false', 'nulls', 'first', 'last', 'to', 'typeof', 'contains_cs', 'has_cs',
]);

/** Split KQL into display tokens for syntax colouring. Purely cosmetic; never used for execution. */
export function highlightKql(src: string): KqlToken[] {
  const out: KqlToken[] = [];
  const re =
    /(\/\/[^\n]*)|(@?"(?:[^"\\]|\\.)*"?|@?'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?(?:ms|d|h|m|s)?\b)|([A-Za-z_][A-Za-z0-9_]*(?:-[a-z]+)?)|(\s+)|([^\sA-Za-z0-9_])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src)) !== null) {
    if (m[1] !== undefined) out.push({ text: m[1], cls: 'com' });
    else if (m[2] !== undefined) out.push({ text: m[2], cls: 'str' });
    else if (m[3] !== undefined) out.push({ text: m[3], cls: 'num' });
    else if (m[4] !== undefined) {
      const word = m[4];
      if (word === 'count' && src[re.lastIndex] === '(') out.push({ text: word, cls: 'fn' });
      else if (KEYWORDS.has(word)) out.push({ text: word, cls: 'kw' });
      else if (word.includes('-')) {
        // Not a known hyphenated operator: treat as identifier, minus, identifier.
        const [a, b] = word.split('-');
        out.push({ text: a ?? '', cls: 'plain' }, { text: '-', cls: 'op' }, { text: b ?? '', cls: 'plain' });
      } else if (src[re.lastIndex] === '(') out.push({ text: word, cls: 'fn' });
      else out.push({ text: word, cls: 'plain' });
    } else if (m[5] !== undefined) out.push({ text: m[5], cls: 'plain' });
    else if (m[6] !== undefined) out.push({ text: m[6], cls: 'op' });
  }
  return out;
}
