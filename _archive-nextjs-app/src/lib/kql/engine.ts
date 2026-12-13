/**
 * KQL simulator.
 *
 * This is NOT Kusto. It implements a documented subset of the Kusto Query
 * Language over small synthetic tables held in memory, so learners can
 * practise without a tenant. The supported subset is listed in SUPPORTED and
 * shown in the UI. Anything outside it fails with an explicit error rather
 * than a guess.
 */

export class TimeSpan {
  constructor(public readonly ms: number) {}
}

export type Value = null | boolean | number | string | Date | TimeSpan | Value[] | { [k: string]: Value };
export type Row = Record<string, Value>;
export interface Table {
  columns: string[];
  rows: Row[];
}

export class KqlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'KqlError';
  }
}

export const SUPPORTED = {
  operators: [
    'where', 'project', 'project-away', 'project-rename', 'extend', 'summarize', 'join', 'union', 'sort / order',
    'take / limit', 'top', 'distinct', 'count', 'parse', 'mv-expand', 'let',
  ],
  joinKinds: ['innerunique (default)', 'inner', 'leftouter', 'rightouter', 'fullouter', 'leftanti', 'leftsemi'],
  comparisons: [
    '==', '!=', '=~', '!~', '<', '<=', '>', '>=', 'contains', 'contains_cs', 'has', 'has_cs', 'has_any', 'startswith',
    'endswith', 'matches regex', 'in', 'in~', 'between', 'and', 'or', 'not()',
  ],
  aggregations: [
    'count()', 'countif()', 'dcount()', 'dcountif()', 'sum()', 'sumif()', 'avg()', 'min()', 'max()', 'make_set()',
    'make_list()', 'arg_max()', 'arg_min()', 'take_any()',
  ],
  functions: [
    'ago', 'now', 'datetime', 'bin', 'startofday', 'hourofday', 'datetime_diff', 'tostring', 'toint', 'tolong',
    'todouble', 'tobool', 'tolower', 'toupper', 'strlen', 'strcat', 'strcat_array', 'substring', 'indexof',
    'replace_string', 'split', 'extract', 'isempty', 'isnotempty', 'isnull', 'isnotnull', 'iff / iif', 'case',
    'coalesce', 'parse_json / todynamic', 'dynamic', 'array_length', 'set_has_element', 'pack_array', 'round', 'abs',
    'ipv4_is_private', 'ipv4_is_in_range', 'base64_decode_tostring',
  ],
  notSupported: [
    'management commands', 'user-defined functions', 'datatable', 'externaldata', 'make-series', 'evaluate plugins',
    'graph operators', 'search', 'render', 'cross-workspace or cross-cluster references', 'mv-expand of several columns',
  ],
};

/* ------------------------------------------------------------------ */
/* Tokenizer                                                           */
/* ------------------------------------------------------------------ */

type TokType = 'id' | 'num' | 'str' | 'ts' | 'dt' | 'dyn' | 'op' | 'eof';
interface Tok {
  t: TokType;
  v: string;
  n?: number;
  pos: number;
}

const HYPHENATED = new Set(['mv-expand', 'project-away', 'project-rename']);
const UNIT_MS: Record<string, number> = { ms: 1, s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
const OPS = ['==', '!=', '=~', '!~', '<=', '>=', '..', '|', '(', ')', '[', ']', ',', '.', '=', '<', '>', '+', '-', '*', '/', '%', ';', ':'];

export const MAX_QUERY_LENGTH = 5000;

function lineCol(src: string, pos: number): string {
  const before = src.slice(0, pos).split('\n');
  return `line ${before.length}, column ${before[before.length - 1]!.length + 1}`;
}

function readBalanced(src: string, open: number): { raw: string; end: number } {
  let depth = 0;
  let quote: string | null = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i]!;
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') {
      depth--;
      if (depth === 0) return { raw: src.slice(open + 1, i), end: i + 1 };
    }
  }
  throw new KqlError(`Missing closing parenthesis (${lineCol(src, open)}).`);
}

function tokenize(src: string): Tok[] {
  if (src.length > MAX_QUERY_LENGTH) throw new KqlError(`The query is longer than ${MAX_QUERY_LENGTH} characters.`);
  const toks: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '/' && src[i + 1] === '/') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    const rest = src.slice(i);
    let m: RegExpExecArray | null;
    if ((m = /^(\d+(?:\.\d+)?)(ms|d|h|m|s)(?![A-Za-z0-9_])/.exec(rest))) {
      toks.push({ t: 'ts', v: m[0], n: Number(m[1]) * UNIT_MS[m[2]!]!, pos: i });
      i += m[0].length;
      continue;
    }
    if ((m = /^\d+(?:\.\d+)?/.exec(rest))) {
      toks.push({ t: 'num', v: m[0], n: Number(m[0]), pos: i });
      i += m[0].length;
      continue;
    }
    const verbatim = c === '@' && (src[i + 1] === '"' || src[i + 1] === "'");
    if (c === '"' || c === "'" || verbatim) {
      const start = i;
      if (verbatim) i++;
      const q = src[i]!;
      i++;
      let out = '';
      let closed = false;
      while (i < src.length) {
        const ch = src[i]!;
        if (ch === '\\' && !verbatim) {
          const nx = src[i + 1] ?? '';
          out += nx === 'n' ? '\n' : nx === 't' ? '\t' : nx;
          i += 2;
          continue;
        }
        if (ch === q) {
          closed = true;
          i++;
          break;
        }
        out += ch;
        i++;
      }
      if (!closed) throw new KqlError(`Unterminated string literal (${lineCol(src, start)}).`);
      toks.push({ t: 'str', v: out, pos: start });
      continue;
    }
    if ((m = /^[!$]?[A-Za-z_][A-Za-z0-9_]*/.exec(rest))) {
      let word = m[0];
      let len = word.length;
      const h = /^-([a-z]+)/.exec(rest.slice(len));
      if (h && HYPHENATED.has(`${word}-${h[1]}`)) {
        word = `${word}-${h[1]}`;
        len += h[0].length;
      }
      if ((word === 'in' || word === '!in') && rest[len] === '~') {
        word += '~';
        len++;
      }
      if ((word === 'datetime' || word === 'dynamic') && rest[len] === '(') {
        const { raw, end } = readBalanced(src, i + len);
        toks.push({ t: word === 'datetime' ? 'dt' : 'dyn', v: raw.trim(), pos: i });
        i = end;
        continue;
      }
      toks.push({ t: 'id', v: word, pos: i });
      i += len;
      continue;
    }
    const op = OPS.find((o) => rest.startsWith(o));
    if (!op) throw new KqlError(`Unexpected character '${c}' (${lineCol(src, i)}).`);
    toks.push({ t: 'op', v: op, pos: i });
    i += op.length;
  }
  toks.push({ t: 'eof', v: '', pos: src.length });
  return toks;
}

/* ------------------------------------------------------------------ */
/* AST                                                                 */
/* ------------------------------------------------------------------ */

type Expr =
  | { k: 'lit'; v: Value }
  | { k: 'id'; name: string }
  | { k: 'star' }
  | { k: 'call'; name: string; args: Expr[] }
  | { k: 'bin'; op: string; l: Expr; r: Expr }
  | { k: 'neg'; e: Expr }
  | { k: 'list'; op: string; e: Expr; items: Expr[] }
  | { k: 'between'; e: Expr; lo: Expr; hi: Expr; neg: boolean }
  | { k: 'member'; e: Expr; name: string }
  | { k: 'index'; e: Expr; i: Expr };

interface Named {
  name: string | null;
  e: Expr;
}

type ParsePart = { lit: string } | { wild: true } | { col: string; type: string };

type Op =
  | { k: 'where'; e: Expr }
  | { k: 'project'; items: Named[] }
  | { k: 'project-away'; cols: string[] }
  | { k: 'project-rename'; pairs: { to: string; from: string }[] }
  | { k: 'extend'; items: Named[] }
  | { k: 'summarize'; aggs: Named[]; by: Named[] }
  | { k: 'sort'; keys: { e: Expr; desc: boolean; nullsFirst: boolean | null }[] }
  | { k: 'take'; n: number }
  | { k: 'top'; n: number; e: Expr; desc: boolean }
  | { k: 'distinct'; items: Expr[]; star: boolean }
  | { k: 'count' }
  | { k: 'join'; kind: string; right: Tabular; on: { l: string; r: string }[] }
  | { k: 'union'; sources: Tabular[]; withSource: string | null }
  | { k: 'parse'; e: Expr; parts: ParsePart[] }
  | { k: 'mv-expand'; col: string };

interface Tabular {
  source: { k: 'table'; name: string } | { k: 'sub'; t: Tabular } | { k: 'union'; sources: Tabular[]; withSource: string | null };
  ops: Op[];
}

interface LetStmt {
  name: string;
  tab?: Tabular;
  expr?: Expr;
}

interface Query {
  lets: LetStmt[];
  body: Tabular;
}

const AGGS = new Set([
  'count', 'countif', 'dcount', 'dcountif', 'sum', 'sumif', 'avg', 'avgif', 'min', 'max', 'make_set', 'make_list',
  'arg_max', 'arg_min', 'take_any', 'any',
]);
const STRING_OPS = new Set([
  'contains', '!contains', 'contains_cs', '!contains_cs', 'has', '!has', 'has_cs', '!has_cs', 'startswith',
  '!startswith', 'startswith_cs', 'endswith', '!endswith', 'endswith_cs',
]);
const LIST_OPS = new Set(['in', '!in', 'in~', '!in~', 'has_any', 'has_all']);
const JOIN_KINDS = new Set(['innerunique', 'inner', 'leftouter', 'rightouter', 'fullouter', 'leftanti', 'leftsemi']);
const TABULAR_OPS = new Set([
  'where', 'filter', 'project', 'project-away', 'project-rename', 'extend', 'summarize', 'sort', 'order', 'take',
  'limit', 'top', 'distinct', 'count', 'join', 'union', 'parse', 'mv-expand',
]);

/* ------------------------------------------------------------------ */
/* Parser                                                              */
/* ------------------------------------------------------------------ */

class Parser {
  private pos = 0;
  private readonly tabularNames: Set<string>;

  constructor(
    private readonly src: string,
    private readonly toks: Tok[],
    tableNames: Iterable<string>,
  ) {
    this.tabularNames = new Set(tableNames);
  }

  private peek(offset = 0): Tok {
    return this.toks[Math.min(this.pos + offset, this.toks.length - 1)]!;
  }
  private next(): Tok {
    const t = this.peek();
    if (this.pos < this.toks.length - 1) this.pos++;
    return t;
  }
  private isOp(v: string, offset = 0): boolean {
    const t = this.peek(offset);
    return t.t === 'op' && t.v === v;
  }
  private isId(v: string, offset = 0): boolean {
    const t = this.peek(offset);
    return t.t === 'id' && t.v === v;
  }
  private fail(msg: string, tok: Tok = this.peek()): never {
    const near = tok.t === 'eof' ? 'end of query' : `'${tok.v}'`;
    throw new KqlError(`${msg} Found ${near} (${lineCol(this.src, tok.pos)}).`);
  }
  private expectOp(v: string): void {
    if (!this.isOp(v)) this.fail(`Expected '${v}'.`);
    this.next();
  }
  private expectIdent(what: string): string {
    const t = this.peek();
    if (t.t !== 'id' || t.v.startsWith('!') || t.v.startsWith('$')) this.fail(`Expected ${what}.`);
    return this.next().v;
  }
  private expectNumber(what: string): number {
    const t = this.peek();
    if (t.t !== 'num') this.fail(`Expected ${what}.`);
    return this.next().n!;
  }

  parseQuery(): Query {
    const lets: LetStmt[] = [];
    while (this.isId('let')) {
      this.next();
      const name = this.expectIdent('a name after let');
      this.expectOp('=');
      if (this.looksTabular(0)) {
        lets.push({ name, tab: this.parseTabular() });
        this.tabularNames.add(name);
      } else {
        lets.push({ name, expr: this.parseExpr() });
      }
      if (!this.isOp(';')) this.fail("A let statement must end with ';'.");
      this.next();
    }
    const body = this.parseTabular();
    if (this.isOp(';')) this.next();
    if (this.peek().t !== 'eof') this.fail('Unexpected text after the end of the query.');
    return { lets, body };
  }

  private looksTabular(offset: number): boolean {
    const t = this.peek(offset);
    if (t.t === 'op' && t.v === '(') return this.looksTabular(offset + 1);
    if (t.t !== 'id') return false;
    if (t.v === 'union') return true;
    return this.tabularNames.has(t.v) && !this.isOp('(', offset + 1);
  }

  private parseSource(): Tabular {
    if (this.isOp('(')) {
      this.next();
      const t = this.parseTabular();
      this.expectOp(')');
      return t;
    }
    const name = this.expectIdent('a table name');
    return { source: { k: 'table', name }, ops: [] };
  }

  private parseUnionArgs(): { sources: Tabular[]; withSource: string | null } {
    let withSource: string | null = null;
    while (this.peek().t === 'id' && this.isOp('=', 1) && ['kind', 'withsource', 'isfuzzy'].includes(this.peek().v)) {
      const param = this.next().v;
      this.next();
      const value = this.next().v;
      if (param === 'withsource') withSource = value;
    }
    const sources: Tabular[] = [this.parseSource()];
    while (this.isOp(',')) {
      this.next();
      sources.push(this.parseSource());
    }
    return { sources, withSource };
  }

  parseTabular(): Tabular {
    let result: Tabular;
    if (this.isOp('(')) {
      this.next();
      const inner = this.parseTabular();
      this.expectOp(')');
      result = { source: { k: 'sub', t: inner }, ops: [] };
    } else if (this.isId('union')) {
      this.next();
      result = { source: { k: 'union', ...this.parseUnionArgs() }, ops: [] };
    } else {
      const name = this.expectIdent('a table name');
      result = { source: { k: 'table', name }, ops: [] };
    }
    while (this.isOp('|')) {
      this.next();
      result.ops.push(this.parseOp());
    }
    return result;
  }

  private parseNamedList(stop: (p: Parser) => boolean): Named[] {
    const items: Named[] = [];
    for (;;) {
      if (stop(this)) break;
      if (this.peek().t === 'id' && this.isOp('=', 1) && !this.isOp('==', 1)) {
        const name = this.next().v;
        this.next();
        items.push({ name, e: this.parseExpr() });
      } else {
        items.push({ name: null, e: this.parseExpr() });
      }
      if (!this.isOp(',')) break;
      this.next();
    }
    return items;
  }

  private parseOp(): Op {
    const t = this.peek();
    if (t.t !== 'id' || !TABULAR_OPS.has(t.v)) {
      this.fail(`Expected a tabular operator after '|'. Supported: ${[...TABULAR_OPS].join(', ')}.`);
    }
    this.next();
    const atEnd = (p: Parser) => p.isOp('|') || p.peek().t === 'eof' || p.isOp(')') || p.isOp(';');
    switch (t.v) {
      case 'where':
      case 'filter':
        return { k: 'where', e: this.parseExpr() };
      case 'project':
        return { k: 'project', items: this.parseNamedList(atEnd) };
      case 'extend':
        return { k: 'extend', items: this.parseNamedList(atEnd) };
      case 'project-away': {
        const cols = [this.expectIdent('a column name')];
        while (this.isOp(',')) {
          this.next();
          cols.push(this.expectIdent('a column name'));
        }
        return { k: 'project-away', cols };
      }
      case 'project-rename': {
        const pairs: { to: string; from: string }[] = [];
        for (;;) {
          const to = this.expectIdent('a new column name');
          this.expectOp('=');
          pairs.push({ to, from: this.expectIdent('an existing column name') });
          if (!this.isOp(',')) break;
          this.next();
        }
        return { k: 'project-rename', pairs };
      }
      case 'summarize': {
        const aggs = this.parseNamedList((p) => atEnd(p) || p.isId('by'));
        let by: Named[] = [];
        if (this.isId('by')) {
          this.next();
          by = this.parseNamedList(atEnd);
        }
        return { k: 'summarize', aggs, by };
      }
      case 'sort':
      case 'order': {
        if (!this.isId('by')) this.fail(`'${t.v}' must be followed by 'by'.`);
        this.next();
        const keys: { e: Expr; desc: boolean; nullsFirst: boolean | null }[] = [];
        for (;;) {
          const e = this.parseExpr();
          let desc = true;
          let nullsFirst: boolean | null = null;
          if (this.isId('asc') || this.isId('desc')) desc = this.next().v === 'desc';
          if (this.isId('nulls')) {
            this.next();
            const w = this.next().v;
            if (w !== 'first' && w !== 'last') this.fail("Expected 'first' or 'last' after 'nulls'.");
            nullsFirst = w === 'first';
          }
          keys.push({ e, desc, nullsFirst });
          if (!this.isOp(',')) break;
          this.next();
        }
        return { k: 'sort', keys };
      }
      case 'take':
      case 'limit':
        return { k: 'take', n: this.expectNumber('a row count') };
      case 'top': {
        const n = this.expectNumber('a row count');
        if (!this.isId('by')) this.fail("'top' needs 'by'.");
        this.next();
        const e = this.parseExpr();
        let desc = true;
        if (this.isId('asc') || this.isId('desc')) desc = this.next().v === 'desc';
        return { k: 'top', n, e, desc };
      }
      case 'distinct': {
        if (this.isOp('*')) {
          this.next();
          return { k: 'distinct', items: [], star: true };
        }
        const items = [this.parseExpr()];
        while (this.isOp(',')) {
          this.next();
          items.push(this.parseExpr());
        }
        return { k: 'distinct', items, star: false };
      }
      case 'count':
        return { k: 'count' };
      case 'join': {
        let kind = 'innerunique';
        while (this.peek().t === 'id' && this.isOp('=', 1) && ['kind', 'hint'].includes(this.peek().v.split('.')[0]!)) {
          const param = this.next().v;
          this.next();
          const value = this.next().v;
          if (param === 'kind') kind = value;
        }
        if (!JOIN_KINDS.has(kind)) {
          throw new KqlError(`join kind '${kind}' is not supported by the simulator. Supported: ${[...JOIN_KINDS].join(', ')}.`);
        }
        const right = this.parseSource();
        if (!this.isId('on')) this.fail("'join' needs an 'on' clause.");
        this.next();
        const on: { l: string; r: string }[] = [];
        for (;;) {
          if (this.isId('$left') || this.isId('$right')) {
            const a = this.next().v;
            this.expectOp('.');
            const ac = this.expectIdent('a column name');
            this.expectOp('==');
            const b = this.next().v;
            if ((b !== '$left' && b !== '$right') || a === b) this.fail('A join condition must compare $left and $right.');
            this.expectOp('.');
            const bc = this.expectIdent('a column name');
            on.push(a === '$left' ? { l: ac, r: bc } : { l: bc, r: ac });
          } else {
            const c = this.expectIdent('a join column');
            on.push({ l: c, r: c });
          }
          if (this.isOp(',') || this.isId('and')) {
            this.next();
            continue;
          }
          break;
        }
        return { k: 'join', kind, right, on };
      }
      case 'union':
        return { k: 'union', ...this.parseUnionArgs() };
      case 'parse': {
        if (this.isId('kind') && this.isOp('=', 1)) {
          this.next();
          this.next();
          const kind = this.next().v;
          if (kind !== 'simple') throw new KqlError(`parse kind=${kind} is not supported by the simulator; only the default (simple) mode is.`);
        }
        const e = this.parseExpr();
        if (!this.isId('with')) this.fail("'parse' needs 'with' followed by a pattern.");
        this.next();
        const parts: ParsePart[] = [];
        while (!atEnd(this)) {
          const p = this.next();
          if (p.t === 'str') parts.push({ lit: p.v });
          else if (p.t === 'op' && p.v === '*') parts.push({ wild: true });
          else if (p.t === 'id') {
            let type = 'string';
            if (this.isOp(':')) {
              this.next();
              type = this.expectIdent('a type name');
            }
            parts.push({ col: p.v, type });
          } else this.fail('Unexpected token in parse pattern.', p);
        }
        if (!parts.some((p) => 'col' in p)) throw new KqlError('The parse pattern does not name any column to extract.');
        return { k: 'parse', e, parts };
      }
      default: {
        const col = this.expectIdent('a column to expand');
        if (this.isOp(',')) throw new KqlError('The simulator supports mv-expand of a single column only.');
        if (this.isId('to')) {
          this.next();
          this.next();
          this.expectOp('(');
          this.next();
          this.expectOp(')');
        }
        return { k: 'mv-expand', col };
      }
    }
  }

  parseExpr(): Expr {
    let left = this.parseAnd();
    while (this.isId('or')) {
      this.next();
      left = { k: 'bin', op: 'or', l: left, r: this.parseAnd() };
    }
    return left;
  }

  private parseAnd(): Expr {
    let left = this.parseCmp();
    while (this.isId('and')) {
      this.next();
      left = { k: 'bin', op: 'and', l: left, r: this.parseCmp() };
    }
    return left;
  }

  private parseExprList(): Expr[] {
    this.expectOp('(');
    const items: Expr[] = [];
    if (!this.isOp(')')) {
      items.push(this.parseExpr());
      while (this.isOp(',')) {
        this.next();
        items.push(this.parseExpr());
      }
    }
    this.expectOp(')');
    return items;
  }

  private parseCmp(): Expr {
    const left = this.parseAdd();
    const t = this.peek();
    if (t.t === 'op' && ['==', '!=', '=~', '!~', '<', '>', '<=', '>='].includes(t.v)) {
      this.next();
      return { k: 'bin', op: t.v, l: left, r: this.parseAdd() };
    }
    if (t.t === 'op' && t.v === '=') {
      this.fail("Use '==' to compare values; a single '=' only assigns a column name.");
    }
    if (t.t !== 'id') return left;
    if (STRING_OPS.has(t.v)) {
      this.next();
      return { k: 'bin', op: t.v, l: left, r: this.parseAdd() };
    }
    if (t.v === 'matches') {
      this.next();
      if (!this.isId('regex')) this.fail("Expected 'regex' after 'matches'.");
      this.next();
      return { k: 'bin', op: 'matches regex', l: left, r: this.parseAdd() };
    }
    if (LIST_OPS.has(t.v)) {
      this.next();
      return { k: 'list', op: t.v, e: left, items: this.parseExprList() };
    }
    if (t.v === 'between' || t.v === '!between') {
      this.next();
      this.expectOp('(');
      const lo = this.parseAdd();
      this.expectOp('..');
      const hi = this.parseAdd();
      this.expectOp(')');
      return { k: 'between', e: left, lo, hi, neg: t.v === '!between' };
    }
    return left;
  }

  private parseAdd(): Expr {
    let left = this.parseMul();
    while (this.isOp('+') || this.isOp('-')) {
      const op = this.next().v;
      left = { k: 'bin', op, l: left, r: this.parseMul() };
    }
    return left;
  }

  private parseMul(): Expr {
    let left = this.parseUnary();
    while (this.isOp('*') || this.isOp('/') || this.isOp('%')) {
      const op = this.next().v;
      left = { k: 'bin', op, l: left, r: this.parseUnary() };
    }
    return left;
  }

  private parseUnary(): Expr {
    if (this.isOp('-')) {
      this.next();
      return { k: 'neg', e: this.parseUnary() };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): Expr {
    let e = this.parsePrimary();
    for (;;) {
      if (this.isOp('.') && this.peek(1).t === 'id') {
        this.next();
        e = { k: 'member', e, name: this.next().v };
      } else if (this.isOp('[')) {
        this.next();
        const i = this.parseExpr();
        this.expectOp(']');
        e = { k: 'index', e, i };
      } else break;
    }
    return e;
  }

  private parsePrimary(): Expr {
    const t = this.next();
    switch (t.t) {
      case 'num':
        return { k: 'lit', v: t.n! };
      case 'str':
        return { k: 'lit', v: t.v };
      case 'ts':
        return { k: 'lit', v: new TimeSpan(t.n!) };
      case 'dt':
        return { k: 'lit', v: parseDate(t.v) };
      case 'dyn':
        return { k: 'lit', v: parseDynamic(t.v) };
      case 'op':
        if (t.v === '(') {
          const e = this.parseExpr();
          this.expectOp(')');
          return e;
        }
        if (t.v === '*') return { k: 'star' };
        return this.fail('Expected a value or column name.', t);
      case 'id': {
        if (t.v === 'true' || t.v === 'false') return { k: 'lit', v: t.v === 'true' };
        if (t.v.startsWith('!') || t.v.startsWith('$')) return this.fail('Expected a value or column name.', t);
        if (this.isOp('(')) {
          this.next();
          const args: Expr[] = [];
          if (!this.isOp(')')) {
            args.push(this.parseExpr());
            while (this.isOp(',')) {
              this.next();
              args.push(this.parseExpr());
            }
          }
          this.expectOp(')');
          return { k: 'call', name: t.v, args };
        }
        return { k: 'id', name: t.v };
      }
      default:
        return this.fail('The query ended where a value or column name was expected.', t);
    }
  }
}

function parseDate(raw: string): Date {
  let s = raw.trim().replace(' ', 'T');
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) s += 'T00:00:00Z';
  else if (!/(Z|[+-]\d{2}:?\d{2})$/.test(s)) s += 'Z';
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) throw new KqlError(`'datetime(${raw})' is not a valid datetime literal.`);
  return d;
}

function parseDynamic(raw: string): Value {
  if (raw === 'null') return null;
  try {
    return JSON.parse(raw) as Value;
  } catch {
    try {
      return JSON.parse(raw.replace(/'((?:[^'\\]|\\.)*)'/g, (_, body: string) => JSON.stringify(body))) as Value;
    } catch {
      throw new KqlError(`'dynamic(${raw})' is not a valid dynamic literal.`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Evaluation                                                          */
/* ------------------------------------------------------------------ */

type LetVal = { kind: 'scalar'; v: Value } | { kind: 'table'; t: Table };
interface Ctx {
  tables: Record<string, Table>;
  lets: Map<string, LetVal>;
  now: Date;
}

const isDate = (v: Value): v is Date => v instanceof Date;
const isSpan = (v: Value): v is TimeSpan => v instanceof TimeSpan;
const isBag = (v: Value): v is { [k: string]: Value } =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && !isDate(v) && !isSpan(v);

export function formatValue(v: Value): string {
  if (v === null) return '';
  if (isDate(v)) return v.toISOString().replace('.000Z', 'Z');
  if (isSpan(v)) {
    const sign = v.ms < 0 ? '-' : '';
    let ms = Math.abs(v.ms);
    const d = Math.floor(ms / 86_400_000);
    ms -= d * 86_400_000;
    const h = Math.floor(ms / 3_600_000);
    ms -= h * 3_600_000;
    const m = Math.floor(ms / 60_000);
    ms -= m * 60_000;
    const s = Math.floor(ms / 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${sign}${d > 0 ? `${d}.` : ''}${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  if (typeof v === 'object') return JSON.stringify(v, (_k, x: unknown) => (x instanceof TimeSpan ? formatValue(x) : x));
  return String(v);
}

const keyOf = (v: Value): string =>
  v === null ? 'null' : isDate(v) ? `d:${v.getTime()}` : isSpan(v) ? `t:${v.ms}` : `${typeof v}:${formatValue(v)}`;

function compare(a: Value, b: Value): number {
  if (isDate(a) && isDate(b)) return a.getTime() - b.getTime();
  if (isSpan(a) && isSpan(b)) return a.ms - b.ms;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b);
  return NaN;
}

const equal = (a: Value, b: Value): boolean => a !== null && b !== null && keyOf(a) === keyOf(b);
const str = (v: Value): string => formatValue(v);
const truthy = (v: Value): boolean => v === true;

function terms(s: string): string[] {
  return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

/** `has`: whole-term match. Approximates Kusto's term index using ASCII alphanumeric terms. */
function hasTerm(hay: string, needle: string, cs: boolean): boolean {
  if (needle === '') return true;
  if (/^[A-Za-z0-9]+$/.test(needle)) {
    if (!cs) return terms(hay).includes(needle.toLowerCase());
    return hay.split(/[^A-Za-z0-9]+/).includes(needle);
  }
  const h = cs ? hay : hay.toLowerCase();
  const n = cs ? needle : needle.toLowerCase();
  let at = h.indexOf(n);
  while (at !== -1) {
    const before = at === 0 ? '' : h[at - 1]!;
    const after = h[at + n.length] ?? '';
    if (!/[a-z0-9]/i.test(before) && !/[a-z0-9]/i.test(after)) return true;
    at = h.indexOf(n, at + 1);
  }
  return false;
}

function safeRegex(pattern: Value): RegExp {
  const p = str(pattern);
  if (p.length > 200) throw new KqlError('Regular expressions longer than 200 characters are not supported by the simulator.');
  try {
    return new RegExp(p);
  } catch {
    throw new KqlError(`'${p}' is not a valid regular expression.`);
  }
}

function ipv4(v: Value): number | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(str(v).trim());
  if (!m) return null;
  const parts = m.slice(1).map(Number);
  if (parts.some((p) => p > 255)) return null;
  return ((parts[0]! << 24) | (parts[1]! << 16) | (parts[2]! << 8) | parts[3]!) >>> 0;
}

function inCidr(ip: number, cidr: string): boolean | null {
  const [net, bitsRaw] = cidr.split('/');
  const base = ipv4(net ?? '');
  const bits = bitsRaw === undefined ? 32 : Number(bitsRaw);
  if (base === null || !Number.isInteger(bits) || bits < 0 || bits > 32) return null;
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return (ip & mask) >>> 0 === (base & mask) >>> 0;
}

function binValue(v: Value, size: Value): Value {
  if (v === null || size === null) return null;
  if (isDate(v) && isSpan(size) && size.ms > 0) return new Date(Math.floor(v.getTime() / size.ms) * size.ms);
  if (isSpan(v) && isSpan(size) && size.ms > 0) return new TimeSpan(Math.floor(v.ms / size.ms) * size.ms);
  if (typeof v === 'number' && typeof size === 'number' && size > 0) return Math.floor(v / size) * size;
  throw new KqlError('bin() needs a datetime with a timespan, or a number with a number.');
}

function arith(op: string, a: Value, b: Value): Value {
  if (a === null || b === null) return null;
  if (typeof a === 'number' && typeof b === 'number') {
    switch (op) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      case '/': return b === 0 ? null : a / b;
      default: return b === 0 ? null : a % b;
    }
  }
  if (isDate(a) && isDate(b) && op === '-') return new TimeSpan(a.getTime() - b.getTime());
  if (isDate(a) && isSpan(b) && (op === '+' || op === '-')) return new Date(a.getTime() + (op === '+' ? b.ms : -b.ms));
  if (isSpan(a) && isDate(b) && op === '+') return new Date(b.getTime() + a.ms);
  if (isSpan(a) && isSpan(b)) {
    if (op === '+') return new TimeSpan(a.ms + b.ms);
    if (op === '-') return new TimeSpan(a.ms - b.ms);
    if (op === '/') return b.ms === 0 ? null : a.ms / b.ms;
  }
  if (isSpan(a) && typeof b === 'number') {
    if (op === '*') return new TimeSpan(a.ms * b);
    if (op === '/') return b === 0 ? null : new TimeSpan(a.ms / b);
  }
  if (typeof a === 'number' && isSpan(b) && op === '*') return new TimeSpan(a * b.ms);
  if (typeof a === 'string' || typeof b === 'string') {
    throw new KqlError(`Operator '${op}' cannot be applied to strings. Use strcat() to join text.`);
  }
  throw new KqlError(`Operator '${op}' cannot be applied to these value types.`);
}

function need(name: string, args: Value[], min: number, max = min): void {
  if (args.length < min || args.length > max) {
    throw new KqlError(`${name}() expects ${min === max ? min : `${min} to ${max}`} argument${max === 1 ? '' : 's'}.`);
  }
}

const num = (v: Value): number | null => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v))) return Number(v);
  if (typeof v === 'boolean') return Number(v);
  return null;
};

function callScalar(name: string, a: Value[], ctx: Ctx): Value {
  switch (name) {
    case 'now': return ctx.now;
    case 'ago': {
      need(name, a, 1);
      if (!isSpan(a[0]!)) throw new KqlError('ago() expects a timespan such as 1h or 7d.');
      return new Date(ctx.now.getTime() - a[0].ms);
    }
    case 'bin': need(name, a, 2); return binValue(a[0]!, a[1]!);
    case 'startofday': need(name, a, 1); return isDate(a[0]!) ? binValue(a[0], new TimeSpan(86_400_000)) : null;
    case 'hourofday': need(name, a, 1); return isDate(a[0]!) ? a[0].getUTCHours() : null;
    case 'datetime_diff': {
      need(name, a, 3);
      const unit = UNIT_MS[{ second: 's', minute: 'm', hour: 'h', day: 'd' }[str(a[0]!)] ?? ''];
      if (!unit) throw new KqlError("datetime_diff() supports 'second', 'minute', 'hour' and 'day' in the simulator.");
      return isDate(a[1]!) && isDate(a[2]!) ? Math.trunc((a[1].getTime() - a[2].getTime()) / unit) : null;
    }
    case 'tostring': need(name, a, 1); return str(a[0]!);
    case 'toint':
    case 'tolong': { need(name, a, 1); const n = num(a[0]!); return n === null ? null : Math.trunc(n); }
    case 'todouble':
    case 'toreal': need(name, a, 1); return num(a[0]!);
    case 'tobool': {
      need(name, a, 1);
      const v = a[0]!;
      if (typeof v === 'boolean') return v;
      const s = str(v).toLowerCase();
      return s === 'true' || s === '1' ? true : s === 'false' || s === '0' ? false : null;
    }
    case 'tolower': need(name, a, 1); return str(a[0]!).toLowerCase();
    case 'toupper': need(name, a, 1); return str(a[0]!).toUpperCase();
    case 'strlen': need(name, a, 1); return str(a[0]!).length;
    case 'strcat': return a.map(str).join('');
    case 'strcat_array': need(name, a, 2); return Array.isArray(a[0]) ? a[0].map(str).join(str(a[1]!)) : null;
    case 'substring': {
      need(name, a, 2, 3);
      const s = str(a[0]!);
      const start = num(a[1]!) ?? 0;
      return a.length === 3 ? s.substr(start, num(a[2]!) ?? 0) : s.slice(start);
    }
    case 'indexof': need(name, a, 2); return str(a[0]!).indexOf(str(a[1]!));
    case 'replace_string': need(name, a, 3); return str(a[0]!).split(str(a[1]!)).join(str(a[2]!));
    case 'split': need(name, a, 2); return str(a[0]!).split(str(a[1]!));
    case 'extract': {
      need(name, a, 3);
      const m = safeRegex(a[0]!).exec(str(a[2]!));
      return m ? (m[num(a[1]!) ?? 0] ?? null) : null;
    }
    case 'isempty': need(name, a, 1); return a[0] === null || a[0] === '';
    case 'isnotempty': need(name, a, 1); return !(a[0] === null || a[0] === '');
    case 'isnull': need(name, a, 1); return a[0] === null;
    case 'isnotnull': need(name, a, 1); return a[0] !== null;
    case 'not': need(name, a, 1); return a[0] === null ? null : !truthy(a[0]!);
    case 'iff':
    case 'iif': need(name, a, 3); return truthy(a[0]!) ? a[1]! : a[2]!;
    case 'case': {
      if (a.length < 3 || a.length % 2 === 0) throw new KqlError('case() expects pairs of (condition, value) followed by a default value.');
      for (let i = 0; i + 1 < a.length; i += 2) if (truthy(a[i]!)) return a[i + 1]!;
      return a[a.length - 1]!;
    }
    case 'coalesce': return a.find((v) => v !== null && v !== '') ?? null;
    case 'parse_json':
    case 'todynamic': {
      need(name, a, 1);
      if (typeof a[0] !== 'string') return a[0]!;
      try {
        return JSON.parse(a[0]) as Value;
      } catch {
        return null;
      }
    }
    case 'array_length': need(name, a, 1); return Array.isArray(a[0]) ? a[0].length : null;
    case 'set_has_element': need(name, a, 2); return Array.isArray(a[0]) ? a[0].some((x) => equal(x, a[1]!)) : false;
    case 'pack_array': return a;
    case 'round': {
      need(name, a, 1, 2);
      const n = num(a[0]!);
      if (n === null) return null;
      const f = 10 ** (num(a[1] ?? 0) ?? 0);
      return Math.round(n * f) / f;
    }
    case 'abs': { need(name, a, 1); const n = num(a[0]!); return n === null ? null : Math.abs(n); }
    case 'ipv4_is_private': {
      need(name, a, 1);
      const ip = ipv4(a[0]!);
      if (ip === null) return null;
      return ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].some((c) => inCidr(ip, c) === true);
    }
    case 'ipv4_is_in_range': {
      need(name, a, 2);
      const ip = ipv4(a[0]!);
      return ip === null ? null : inCidr(ip, str(a[1]!));
    }
    case 'base64_decode_tostring': {
      need(name, a, 1);
      try {
        const bin = atob(str(a[0]!));
        return new TextDecoder().decode(Uint8Array.from(bin, (ch) => ch.charCodeAt(0)));
      } catch {
        return null;
      }
    }
    default:
      throw new KqlError(`The function '${name}()' is not supported by the simulator.`);
  }
}

function evalAgg(name: string, args: Expr[], rows: Row[], ctx: Ctx): Value {
  const val = (i: number, r: Row): Value => {
    const e = args[i];
    if (!e) throw new KqlError(`${name}() is missing an argument.`);
    return evalExpr(e, r, ctx);
  };
  const where = (i: number) => rows.filter((r) => truthy(val(i, r)));
  const numbers = (rs: Row[]) => rs.map((r) => num(val(0, r))).filter((n): n is number => n !== null);
  const extreme = (dir: 1 | -1): Value => {
    let best: Value = null;
    for (const r of rows) {
      const v = val(0, r);
      if (v === null) continue;
      if (best === null || compare(v, best) * dir > 0) best = v;
    }
    return best;
  };
  switch (name) {
    case 'count': return rows.length;
    case 'countif': return where(0).length;
    case 'dcount': return new Set(rows.map((r) => val(0, r)).filter((v) => v !== null).map(keyOf)).size;
    case 'dcountif': return new Set(where(1).map((r) => val(0, r)).filter((v) => v !== null).map(keyOf)).size;
    case 'sum': return numbers(rows).reduce((s, n) => s + n, 0);
    case 'sumif': return numbers(where(1)).reduce((s, n) => s + n, 0);
    case 'avg':
    case 'avgif': {
      const ns = numbers(name === 'avg' ? rows : where(1));
      return ns.length === 0 ? null : ns.reduce((s, n) => s + n, 0) / ns.length;
    }
    case 'min': return extreme(-1);
    case 'max': return extreme(1);
    case 'make_list': return rows.map((r) => val(0, r)).filter((v) => v !== null);
    case 'make_set': {
      const seen = new Set<string>();
      const out: Value[] = [];
      for (const r of rows) {
        const v = val(0, r);
        if (v === null || seen.has(keyOf(v))) continue;
        seen.add(keyOf(v));
        out.push(v);
      }
      return out;
    }
    case 'take_any':
    case 'any': return rows[0] ? val(0, rows[0]) : null;
    default:
      throw new KqlError(`${name}() can only be used directly as a summarize aggregation in the simulator.`);
  }
}

function evalExpr(e: Expr, row: Row, ctx: Ctx, group?: Row[]): Value {
  switch (e.k) {
    case 'lit': return e.v;
    case 'star': throw new KqlError("'*' is only valid inside count(*), arg_max() or arg_min().");
    case 'id': {
      if (Object.prototype.hasOwnProperty.call(row, e.name)) return row[e.name]!;
      const l = ctx.lets.get(e.name);
      if (l?.kind === 'scalar') return l.v;
      if (l?.kind === 'table') {
        // A tabular let used as a value, as in `where X in (myTable)`: its first column.
        const first = l.t.columns[0];
        return first ? l.t.rows.map((r) => r[first] ?? null) : [];
      }
      throw new KqlError(`Failed to resolve the column or scalar expression named '${e.name}'. Check the spelling and capitalisation; column names are case-sensitive.`);
    }
    case 'neg': {
      const v = evalExpr(e.e, row, ctx, group);
      if (v === null) return null;
      if (typeof v === 'number') return -v;
      if (isSpan(v)) return new TimeSpan(-v.ms);
      throw new KqlError("Unary '-' needs a number or timespan.");
    }
    case 'member': {
      const v = evalExpr(e.e, row, ctx, group);
      return isBag(v) ? (v[e.name] ?? null) : null;
    }
    case 'index': {
      const v = evalExpr(e.e, row, ctx, group);
      const i = evalExpr(e.i, row, ctx, group);
      if (Array.isArray(v) && typeof i === 'number') return v[i < 0 ? v.length + i : i] ?? null;
      if (isBag(v) && typeof i === 'string') return v[i] ?? null;
      return null;
    }
    case 'call': {
      if (AGGS.has(e.name)) {
        if (!group) throw new KqlError(`${e.name}() is an aggregation function and can only be used in summarize.`);
        return evalAgg(e.name, e.args.filter((a) => a.k !== 'star'), group, ctx);
      }
      return callScalar(e.name, e.args.map((a) => evalExpr(a, row, ctx, group)), ctx);
    }
    case 'between': {
      const v = evalExpr(e.e, row, ctx, group);
      const lo = evalExpr(e.lo, row, ctx, group);
      let hi = evalExpr(e.hi, row, ctx, group);
      if (v === null || lo === null || hi === null) return null;
      if (isDate(lo) && isSpan(hi)) hi = new Date(lo.getTime() + hi.ms);
      const inside = compare(v, lo) >= 0 && compare(v, hi) <= 0;
      return e.neg ? !inside : inside;
    }
    case 'list': {
      const v = evalExpr(e.e, row, ctx, group);
      const items = e.items.flatMap((x) => {
        const iv = evalExpr(x, row, ctx, group);
        return Array.isArray(iv) ? iv : [iv];
      });
      if (v === null) return e.op.startsWith('!');
      let hit: boolean;
      if (e.op === 'has_any') hit = items.some((x) => hasTerm(str(v), str(x), false));
      else if (e.op === 'has_all') hit = items.every((x) => hasTerm(str(v), str(x), false));
      else if (e.op.endsWith('~')) hit = items.some((x) => x !== null && str(x).toLowerCase() === str(v).toLowerCase());
      else hit = items.some((x) => equal(x, v));
      return e.op.startsWith('!') ? !hit : hit;
    }
    case 'bin': {
      if (e.op === 'and' || e.op === 'or') {
        const l = evalExpr(e.l, row, ctx, group);
        if (e.op === 'and' && l === false) return false;
        if (e.op === 'or' && l === true) return true;
        const r = evalExpr(e.r, row, ctx, group);
        if (e.op === 'and') return l === null || r === null ? (r === false ? false : null) : truthy(l) && truthy(r);
        return r === true ? true : l === null || r === null ? null : false;
      }
      const l = evalExpr(e.l, row, ctx, group);
      const r = evalExpr(e.r, row, ctx, group);
      switch (e.op) {
        case '+': case '-': case '*': case '/': case '%': return arith(e.op, l, r);
        case '==': return l === null || r === null ? null : equal(l, r);
        case '!=': return l === null || r === null ? null : !equal(l, r);
        case '=~': return l === null || r === null ? null : str(l).toLowerCase() === str(r).toLowerCase();
        case '!~': return l === null || r === null ? null : str(l).toLowerCase() !== str(r).toLowerCase();
        case '<': case '>': case '<=': case '>=': {
          if (l === null || r === null) return null;
          const c = compare(l, r);
          if (Number.isNaN(c)) throw new KqlError(`Cannot compare these value types with '${e.op}'.`);
          return e.op === '<' ? c < 0 : e.op === '>' ? c > 0 : e.op === '<=' ? c <= 0 : c >= 0;
        }
        case 'matches regex': return l === null ? false : safeRegex(r).test(str(l));
        default: {
          const neg = e.op.startsWith('!');
          const base = neg ? e.op.slice(1) : e.op;
          const cs = base.endsWith('_cs');
          const kind = cs ? base.slice(0, -3) : base;
          const hay = cs ? str(l) : str(l).toLowerCase();
          const needle = cs ? str(r) : str(r).toLowerCase();
          let hit: boolean;
          if (kind === 'contains') hit = hay.includes(needle);
          else if (kind === 'startswith') hit = hay.startsWith(needle);
          else if (kind === 'endswith') hit = hay.endsWith(needle);
          else hit = hasTerm(str(l), str(r), cs);
          if (l === null) hit = false;
          return neg ? !hit : hit;
        }
      }
    }
  }
}

function defaultName(e: Expr, index: number): string {
  if (e.k === 'id') return e.name;
  if (e.k === 'member') return `${defaultName(e.e, index)}_${e.name}`;
  if (e.k === 'call') {
    const first = e.args[0];
    const arg = first && first.k === 'id' ? first.name : '';
    switch (e.name) {
      case 'count': return 'count_';
      case 'countif': return 'countif_';
      case 'make_set': return `set_${arg}`;
      case 'make_list': return `list_${arg}`;
      case 'bin': case 'startofday': case 'tolower': case 'toupper': case 'tostring':
        if (arg) return arg;
        break;
      default:
        if (AGGS.has(e.name)) return `${e.name}_${arg}`;
    }
  }
  return `Column${index + 1}`;
}

function sortRows(rows: Row[], keys: { e: Expr; desc: boolean; nullsFirst: boolean | null }[], ctx: Ctx): Row[] {
  const decorated = rows.map((r, i) => ({ r, i, k: keys.map((key) => evalExpr(key.e, r, ctx)) }));
  decorated.sort((a, b) => {
    for (let n = 0; n < keys.length; n++) {
      const key = keys[n]!;
      const av = a.k[n]!;
      const bv = b.k[n]!;
      // Kusto default: nulls last for desc, nulls first for asc.
      const nullsFirst = key.nullsFirst ?? !key.desc;
      if (av === null || bv === null) {
        if (av === null && bv === null) continue;
        return (av === null) === nullsFirst ? -1 : 1;
      }
      const c = compare(av, bv);
      if (Number.isNaN(c) || c === 0) continue;
      return key.desc ? -c : c;
    }
    return a.i - b.i;
  });
  return decorated.map((d) => d.r);
}

function requireColumns(t: Table, cols: string[], opName: string): void {
  for (const c of cols) {
    if (!t.columns.includes(c)) throw new KqlError(`${opName}: the column '${c}' does not exist in the input.`);
  }
}

function applyOp(input: Table, op: Op, ctx: Ctx): Table {
  switch (op.k) {
    case 'where':
      return { columns: input.columns, rows: input.rows.filter((r) => truthy(evalExpr(op.e, r, ctx))) };
    case 'project': {
      const names = op.items.map((it, i) => it.name ?? defaultName(it.e, i));
      return {
        columns: names,
        rows: input.rows.map((r) => Object.fromEntries(op.items.map((it, i) => [names[i]!, evalExpr(it.e, r, ctx)]))),
      };
    }
    case 'extend': {
      const names = op.items.map((it, i) => it.name ?? defaultName(it.e, i));
      const columns = [...input.columns, ...names.filter((n) => !input.columns.includes(n))];
      return {
        columns,
        rows: input.rows.map((r) => {
          const out: Row = { ...r };
          op.items.forEach((it, i) => {
            out[names[i]!] = evalExpr(it.e, r, ctx);
          });
          return out;
        }),
      };
    }
    case 'project-away': {
      requireColumns(input, op.cols, 'project-away');
      const columns = input.columns.filter((c) => !op.cols.includes(c));
      return { columns, rows: input.rows.map((r) => Object.fromEntries(columns.map((c) => [c, r[c] ?? null]))) };
    }
    case 'project-rename': {
      requireColumns(input, op.pairs.map((p) => p.from), 'project-rename');
      const rename = (c: string) => op.pairs.find((p) => p.from === c)?.to ?? c;
      return {
        columns: input.columns.map(rename),
        rows: input.rows.map((r) => Object.fromEntries(input.columns.map((c) => [rename(c), r[c] ?? null]))),
      };
    }
    case 'summarize': {
      const byNames = op.by.map((b, i) => b.name ?? defaultName(b.e, i));
      const groups = new Map<string, { keys: Value[]; rows: Row[] }>();
      for (const r of input.rows) {
        const keys = op.by.map((b) => evalExpr(b.e, r, ctx));
        const id = keys.map(keyOf).join('\u0001');
        const g = groups.get(id);
        if (g) g.rows.push(r);
        else groups.set(id, { keys, rows: [r] });
      }
      if (op.by.length === 0 && groups.size === 0) groups.set('', { keys: [], rows: [] });
      const columns = [...byNames];
      const rows: Row[] = [];
      let first = true;
      for (const g of groups.values()) {
        const out: Row = {};
        byNames.forEach((n, i) => {
          out[n] = g.keys[i] ?? null;
        });
        op.aggs.forEach((agg, i) => {
          const e = agg.e;
          if (e.k === 'call' && (e.name === 'arg_max' || e.name === 'arg_min')) {
            const by = e.args[0];
            if (!by || by.k === 'star') throw new KqlError(`${e.name}() needs an expression to maximise as its first argument.`);
            const dir = e.name === 'arg_max' ? 1 : -1;
            let best: Row | null = null;
            let bestV: Value = null;
            for (const r of g.rows) {
              const v = evalExpr(by, r, ctx);
              if (v === null) continue;
              if (bestV === null || compare(v, bestV) * dir > 0) {
                best = r;
                bestV = v;
              }
            }
            const byName = agg.name ?? (by.k === 'id' ? by.name : `${e.name}_`);
            const rest = e.args.slice(1);
            const cols = rest.some((a) => a.k === 'star')
              ? input.columns.filter((c) => c !== byName && !byNames.includes(c))
              : rest.map((a) => {
                  if (a.k !== 'id') throw new KqlError(`${e.name}() accepts '*' or column names after the first argument.`);
                  return a.name;
                });
            out[byName] = bestV;
            for (const c of cols) out[c] = best ? (best[c] ?? null) : null;
            if (first) for (const c of [byName, ...cols]) if (!columns.includes(c)) columns.push(c);
            return;
          }
          const name = agg.name ?? defaultName(e, i);
          out[name] = evalExpr(e, g.rows[0] ?? {}, ctx, g.rows);
          if (first && !columns.includes(name)) columns.push(name);
        });
        first = false;
        rows.push(out);
      }
      return { columns, rows };
    }
    case 'sort':
      return { columns: input.columns, rows: sortRows(input.rows, op.keys, ctx) };
    case 'take':
      return { columns: input.columns, rows: input.rows.slice(0, Math.max(0, Math.trunc(op.n))) };
    case 'top':
      return {
        columns: input.columns,
        rows: sortRows(input.rows, [{ e: op.e, desc: op.desc, nullsFirst: null }], ctx).slice(0, Math.max(0, Math.trunc(op.n))),
      };
    case 'distinct': {
      const projected = op.star
        ? input
        : applyOp(input, { k: 'project', items: op.items.map((e) => ({ name: null, e })) }, ctx);
      const seen = new Set<string>();
      const rows = projected.rows.filter((r) => {
        const id = projected.columns.map((c) => keyOf(r[c] ?? null)).join('\u0001');
        if (seen.has(id)) return false;
        seen.add(id);
        return true;
      });
      return { columns: projected.columns, rows };
    }
    case 'count':
      return { columns: ['Count'], rows: [{ Count: input.rows.length }] };
    case 'join': {
      const right = evalTabular(op.right, ctx);
      requireColumns(input, op.on.map((c) => c.l), 'join (left side)');
      requireColumns(right, op.on.map((c) => c.r), 'join (right side)');
      const rightName = (c: string) => (input.columns.includes(c) ? `${c}1` : c);
      const keyL = (r: Row) => op.on.map((c) => r[c.l] ?? null);
      const keyR = (r: Row) => op.on.map((c) => r[c.r] ?? null);
      const idOf = (k: Value[]) => (k.some((v) => v === null) ? null : k.map(keyOf).join('\u0001'));
      const index = new Map<string, Row[]>();
      for (const r of right.rows) {
        const id = idOf(keyR(r));
        if (id === null) continue;
        const list = index.get(id);
        if (list) list.push(r);
        else index.set(id, [r]);
      }
      let leftRows = input.rows;
      if (op.kind === 'innerunique') {
        const seen = new Set<string>();
        leftRows = leftRows.filter((r) => {
          const id = idOf(keyL(r));
          if (id === null || seen.has(id)) return false;
          seen.add(id);
          return true;
        });
      }
      if (op.kind === 'leftanti' || op.kind === 'leftsemi') {
        const want = op.kind === 'leftsemi';
        return {
          columns: input.columns,
          rows: leftRows.filter((r) => {
            const id = idOf(keyL(r));
            return (id !== null && index.has(id)) === want;
          }),
        };
      }
      const columns = [...input.columns, ...right.columns.map(rightName)];
      const blank = (cols: string[]): Row => Object.fromEntries(cols.map((c) => [c, null]));
      const merge = (l: Row | null, r: Row | null): Row => ({
        ...(l ?? blank(input.columns)),
        ...(r ? Object.fromEntries(right.columns.map((c) => [rightName(c), r[c] ?? null])) : blank(right.columns.map(rightName))),
      });
      const rows: Row[] = [];
      const matchedRight = new Set<Row>();
      for (const l of leftRows) {
        const id = idOf(keyL(l));
        const matches = id === null ? [] : (index.get(id) ?? []);
        if (matches.length === 0) {
          if (op.kind === 'leftouter' || op.kind === 'fullouter') rows.push(merge(l, null));
          continue;
        }
        for (const r of matches) {
          matchedRight.add(r);
          rows.push(merge(l, r));
        }
      }
      if (op.kind === 'rightouter' || op.kind === 'fullouter') {
        for (const r of right.rows) if (!matchedRight.has(r)) rows.push(merge(null, r));
      }
      return { columns, rows };
    }
    case 'union':
      return unionTables([{ name: '', t: input }, ...op.sources.map((s) => ({ name: sourceName(s), t: evalTabular(s, ctx) }))], op.withSource);
    case 'parse': {
      const cols = op.parts.filter((p): p is { col: string; type: string } => 'col' in p);
      let pattern = '^';
      op.parts.forEach((p, i) => {
        const last = i === op.parts.length - 1;
        if ('lit' in p) pattern += p.lit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        else if ('wild' in p) pattern += last ? '[\\s\\S]*' : '[\\s\\S]*?';
        else pattern += last ? '([\\s\\S]*)' : '([\\s\\S]*?)';
      });
      if (!('wild' in op.parts[op.parts.length - 1]!) && !('col' in op.parts[op.parts.length - 1]!)) pattern += '[\\s\\S]*';
      const re = new RegExp(pattern);
      const columns = [...input.columns, ...cols.map((c) => c.col).filter((c) => !input.columns.includes(c))];
      return {
        columns,
        rows: input.rows.map((r) => {
          const out: Row = { ...r };
          const m = re.exec(str(evalExpr(op.e, r, ctx)));
          cols.forEach((c, i) => {
            const raw = m ? (m[i + 1] ?? null) : null;
            out[c.col] = raw === null ? null : ['long', 'int', 'real', 'double'].includes(c.type) ? num(raw) : raw;
          });
          return out;
        }),
      };
    }
    case 'mv-expand': {
      requireColumns(input, [op.col], 'mv-expand');
      const rows: Row[] = [];
      for (const r of input.rows) {
        const v = r[op.col] ?? null;
        if (Array.isArray(v) && v.length > 0) for (const item of v) rows.push({ ...r, [op.col]: item });
        else if (isBag(v) && Object.keys(v).length > 0) for (const [k, item] of Object.entries(v)) rows.push({ ...r, [op.col]: { [k]: item } });
        else rows.push({ ...r, [op.col]: Array.isArray(v) || isBag(v) ? null : v });
      }
      return { columns: input.columns, rows };
    }
  }
}

const sourceName = (t: Tabular): string => (t.source.k === 'table' ? t.source.name : '');

function unionTables(parts: { name: string; t: Table }[], withSource: string | null): Table {
  const columns: string[] = withSource ? [withSource] : [];
  for (const p of parts) for (const c of p.t.columns) if (!columns.includes(c)) columns.push(c);
  const rows: Row[] = [];
  for (const p of parts) {
    for (const r of p.t.rows) {
      const out: Row = Object.fromEntries(columns.map((c) => [c, r[c] ?? null]));
      if (withSource) out[withSource] = p.name;
      rows.push(out);
    }
  }
  return { columns, rows };
}

function evalTabular(t: Tabular, ctx: Ctx): Table {
  let current: Table;
  if (t.source.k === 'sub') current = evalTabular(t.source.t, ctx);
  else if (t.source.k === 'union') {
    current = unionTables(t.source.sources.map((s) => ({ name: sourceName(s), t: evalTabular(s, ctx) })), t.source.withSource);
  } else {
    const name = t.source.name;
    const l = ctx.lets.get(name);
    if (l?.kind === 'table') current = l.t;
    else if (ctx.tables[name]) current = ctx.tables[name]!;
    else {
      const near = Object.keys(ctx.tables).find((k) => k.toLowerCase() === name.toLowerCase());
      throw new KqlError(
        near
          ? `The table '${name}' was not found. Table names are case-sensitive; did you mean '${near}'?`
          : `The table '${name}' does not exist in this sample dataset. Available tables: ${Object.keys(ctx.tables).join(', ')}.`,
      );
    }
  }
  for (const op of t.ops) current = applyOp(current, op, ctx);
  return current;
}

/** Run a query against the given tables. Throws KqlError with a learner-readable message. */
export function runKql(query: string, tables: Record<string, Table>, now: Date): Table {
  if (!query.trim()) throw new KqlError('Type a query to run.');
  const parsed = new Parser(query, tokenize(query), Object.keys(tables)).parseQuery();
  const ctx: Ctx = { tables, lets: new Map(), now };
  for (const l of parsed.lets) {
    if (l.tab) ctx.lets.set(l.name, { kind: 'table', t: evalTabular(l.tab, ctx) });
    else if (l.expr) ctx.lets.set(l.name, { kind: 'scalar', v: evalExpr(l.expr, {}, ctx) });
  }
  return evalTabular(parsed.body, ctx);
}

/**
 * Compare a learner's result with the reference result. Column order is
 * ignored; row order is ignored unless `ordered` is set.
 */
export function sameResult(actual: Table, expected: Table, ordered: boolean): { ok: boolean; reason: string } {
  const a = [...actual.columns].sort();
  const e = [...expected.columns].sort();
  if (a.length !== e.length || a.some((c, i) => c !== e[i])) {
    return { ok: false, reason: `Expected the columns ${expected.columns.join(', ')} but the query returned ${actual.columns.join(', ') || 'no columns'}.` };
  }
  if (actual.rows.length !== expected.rows.length) {
    return { ok: false, reason: `Expected ${expected.rows.length} row${expected.rows.length === 1 ? '' : 's'} but the query returned ${actual.rows.length}.` };
  }
  const rowKey = (r: Row) => e.map((c) => keyOf(normalize(r[c] ?? null))).join('\u0001');
  const ak = actual.rows.map(rowKey);
  const ek = expected.rows.map(rowKey);
  if (!ordered) {
    ak.sort();
    ek.sort();
  }
  const firstDiff = ak.findIndex((k, i) => k !== ek[i]);
  if (firstDiff !== -1) {
    return {
      ok: false,
      reason: ordered
        ? `The rows match in number but differ in content or order, starting at row ${firstDiff + 1}.`
        : 'The row count matches but at least one row has different values.',
    };
  }
  return { ok: true, reason: 'The result matches the expected output.' };
}

/** Sets compare without regard to element order. */
function normalize(v: Value): Value {
  return Array.isArray(v) ? [...v].map(normalize).sort((x, y) => (keyOf(x) < keyOf(y) ? -1 : 1)) : v;
}

/** Load a JSON dataset: ISO strings in datetime columns become Date values. */
export interface RawTable {
  description: string;
  columns: { name: string; type: 'string' | 'datetime' | 'long' | 'real' | 'bool' | 'dynamic' }[];
  rows: unknown[][];
}

export function loadTables(raw: Record<string, RawTable>): Record<string, Table> {
  const out: Record<string, Table> = {};
  for (const [name, t] of Object.entries(raw)) {
    out[name] = {
      columns: t.columns.map((c) => c.name),
      rows: t.rows.map((r) =>
        Object.fromEntries(
          t.columns.map((c, i) => {
            const v = r[i] ?? null;
            return [c.name, c.type === 'datetime' && typeof v === 'string' ? new Date(v) : (v as Value)];
          }),
        ),
      ),
    };
  }
  return out;
}
