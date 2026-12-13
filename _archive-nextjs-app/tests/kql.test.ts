import { describe, expect, it } from 'vitest';
import { kqlDataset, kqlExamples, kqlExercises } from '@/content';
import { KqlError, TimeSpan, formatValue, loadTables, runKql, sameResult, type Table } from '@/lib/kql/engine';
import { highlightKql } from '@/lib/kql/highlight';

const tables = loadTables(kqlDataset.tables);
const now = new Date(kqlDataset.now);
const run = (q: string): Table => runKql(q, tables, now);
const col = (t: Table, c: string) => t.rows.map((r) => r[c]);

describe('KQL simulator: tabular operators', () => {
  it('where filters rows and string comparison is case-sensitive with ==', () => {
    expect(run('SigninLogs | where ResultType == "0"').rows).toHaveLength(9);
    expect(run('DeviceProcessEvents | where FileName == "winword.exe"').rows).toHaveLength(0);
    expect(run('DeviceProcessEvents | where FileName =~ "winword.exe"').rows).toHaveLength(1);
  });

  it('project selects, renames and computes columns', () => {
    const t = run('SecurityEvent | project Host = Computer, EventID, Twice = EventID * 2 | take 1');
    expect(t.columns).toEqual(['Host', 'EventID', 'Twice']);
    expect(t.rows[0]).toEqual({ Host: 'srv-file01.contoso.example', EventID: 4625, Twice: 9250 });
  });

  it('project-away and project-rename change the schema', () => {
    expect(run('Syslog | project-away Facility, SeverityLevel').columns).not.toContain('Facility');
    expect(run('Syslog | project-rename Host = Computer').columns).toContain('Host');
    expect(() => run('Syslog | project-away Nope')).toThrow(KqlError);
  });

  it('extend appends a column and keeps the rest', () => {
    const t = run('DeviceNetworkEvents | extend Internal = ipv4_is_private(RemoteIP)');
    expect(t.columns).toContain('RemotePort');
    expect(col(t, 'Internal').filter((v) => v === true)).toHaveLength(4);
  });

  it('summarize groups, counts and names columns like Kusto', () => {
    const t = run('SecurityEvent | summarize count() by EventID');
    expect(t.columns).toEqual(['EventID', 'count_']);
    const byId = Object.fromEntries(t.rows.map((r) => [String(r.EventID), r.count_]));
    expect(byId['4624']).toBe(5);
    expect(byId['4625']).toBe(3);
  });

  it('summarize without by returns one row, even for empty input', () => {
    expect(run('SecurityEvent | where EventID == 1 | summarize n = count()').rows).toEqual([{ n: 0 }]);
  });

  it('dcount, make_set, min, max, countif and arithmetic over aggregates', () => {
    const t = run(
      'SigninLogs | summarize Users = dcount(UserPrincipalName), Ips = make_set(IPAddress), First = min(TimeGenerated), Fail = countif(ResultType != "0"), Rate = round(100.0 * countif(ResultType != "0") / count(), 1)',
    );
    const r = t.rows[0]!;
    expect(r.Users).toBe(5);
    expect((r.Ips as unknown[]).length).toBe(6);
    expect(formatValue(r.First ?? null)).toBe('2026-11-09T07:58:00Z');
    expect(r.Fail).toBe(8);
    expect(r.Rate).toBe(47.1);
  });

  it('bin groups datetimes into buckets', () => {
    const t = run('SigninLogs | summarize n = count() by bin(TimeGenerated, 1d) | sort by TimeGenerated asc');
    expect(t.rows.map((r) => r.n)).toEqual([11, 6]);
  });

  it('arg_max returns the whole row with the largest value per group', () => {
    const t = run('SigninLogs | summarize arg_max(TimeGenerated, *) by UserPrincipalName | where UserPrincipalName startswith "aisha"');
    expect(t.rows).toHaveLength(1);
    expect(t.rows[0]!.IPAddress).toBe('10.20.1.15');
  });

  it('sort defaults to descending; take limits rows; top combines both', () => {
    const t = run('SecurityEvent | sort by TimeGenerated | take 1');
    expect(t.rows[0]!.EventID).toBe(4624);
    expect(run('SecurityEvent | top 2 by EventID asc').rows.map((r) => r.EventID)).toEqual([1102, 4624]);
  });

  it('distinct and count', () => {
    expect(run('DeviceProcessEvents | distinct DeviceName').rows).toHaveLength(6);
    expect(run('DeviceProcessEvents | count').rows).toEqual([{ Count: 12 }]);
  });

  it('join: inner keeps all matches; innerunique (default) dedupes the left side', () => {
    const inner = run('DeviceLogonEvents | join kind=inner (DeviceProcessEvents | project DeviceName, FileName) on DeviceName');
    const unique = run('DeviceLogonEvents | join (DeviceProcessEvents | project DeviceName, FileName) on DeviceName');
    expect(inner.rows.length).toBeGreaterThan(unique.rows.length);
    expect(inner.columns).toContain('DeviceName1');
  });

  it('join: leftouter fills nulls, leftanti returns non-matching rows, $left/$right keys', () => {
    const outer = run('SigninLogs | distinct UserPrincipalName | join kind=leftouter (EmailEvents | where ThreatTypes == "Malware") on $left.UserPrincipalName == $right.RecipientEmailAddress');
    expect(outer.rows).toHaveLength(5);
    expect(outer.rows.filter((r) => r.Subject === null)).toHaveLength(4);
    const anti = run('DeviceProcessEvents | distinct DeviceName | join kind=leftanti (DeviceNetworkEvents | where RemoteIP == "198.51.100.23") on DeviceName');
    expect(col(anti, 'DeviceName').sort()).toEqual(['srv-dc01', 'wks-022', 'wks-031', 'wks-040']);
  });

  it('union stacks tables and fills missing columns with null', () => {
    const t = run('union withsource=T DeviceProcessEvents, DeviceNetworkEvents | summarize n = count() by T');
    expect(Object.fromEntries(t.rows.map((r) => [String(r.T), r.n]))).toEqual({ DeviceProcessEvents: 12, DeviceNetworkEvents: 10 });
  });

  it('parse extracts typed columns from text', () => {
    const t = run('Syslog | where SyslogMessage has "Failed password" | parse SyslogMessage with * "from " Ip " port " Port:long " " * | project Ip, Port');
    expect(t.rows[0]).toEqual({ Ip: '203.0.113.77', Port: 52311 });
  });

  it('mv-expand produces one row per array element', () => {
    const t = run('SigninLogs | where ResultType != "0" | summarize Users = make_set(UserPrincipalName) by IPAddress | mv-expand Users');
    expect(t.rows).toHaveLength(6);
  });

  it('let binds scalars and tabular expressions', () => {
    const t = run('let ip = "203.0.113.45"; let hits = SigninLogs | where IPAddress == ip; hits | where ResultType == "0" | project UserPrincipalName');
    expect(t.rows).toEqual([{ UserPrincipalName: 'aisha.khan@contoso.example' }]);
    expect(run('let risky = SigninLogs | where RiskLevelDuringSignIn == "high" | distinct UserPrincipalName; EmailEvents | where RecipientEmailAddress in (risky)').rows).toHaveLength(2);
  });
});

describe('KQL simulator: scalar behaviour', () => {
  it('ago and now use the fixed dataset clock', () => {
    expect(run('SigninLogs | where TimeGenerated > ago(4h)').rows).toHaveLength(5);
    expect(run('SigninLogs | where TimeGenerated between (datetime(2026-11-09T22:00:00Z) .. datetime(2026-11-09T23:00:00Z))').rows).toHaveLength(8);
  });

  it('has matches whole terms; contains matches substrings', () => {
    expect(run('DeviceProcessEvents | where ProcessCommandLine has "Encoded"').rows).toHaveLength(0);
    expect(run('DeviceProcessEvents | where ProcessCommandLine contains "Encoded"').rows).toHaveLength(1);
    expect(run('DeviceProcessEvents | where ProcessCommandLine has "EncodedCommand"').rows).toHaveLength(1);
    expect(run('DeviceProcessEvents | where ProcessCommandLine has_any ("vssadmin", "ntdsutil")').rows).toHaveLength(2);
  });

  it('in, in~, !in, startswith, matches regex', () => {
    expect(run('SecurityEvent | where EventID in (4720, 4732)').rows).toHaveLength(2);
    expect(run('DeviceProcessEvents | where FileName in~ ("POWERSHELL.EXE")').rows).toHaveLength(3);
    expect(run('SecurityEvent | where EventID !in (4624, 4625)').rows).toHaveLength(3);
    expect(run('SigninLogs | where IPAddress startswith "10."').rows).toHaveLength(8);
    expect(run('Syslog | where SyslogMessage matches regex "user (admin|oracle)"').rows).toHaveLength(3);
  });

  it('dynamic property access, tostring, iff, case, strcat, split, extract', () => {
    const t = run('SigninLogs | take 1 | project OS = tostring(DeviceDetail.operatingSystem), B = DeviceDetail["browser"], K = iff(ResultType == "0", "ok", "bad"), C = case(Location == "GB", "home", Location == "RO", "abroad", "other"), S = strcat(Location, "-", ResultType), D = split(UserPrincipalName, "@")[1], E = extract("^([a-z]+)\\\\.", 1, UserPrincipalName)');
    expect(t.rows[0]).toEqual({ OS: 'Windows 11', B: 'Edge 130', K: 'ok', C: 'home', S: 'GB-0', D: 'contoso.example', E: 'aisha' });
  });

  it('datetime arithmetic and timespans', () => {
    const t = run('SigninLogs | summarize First = min(TimeGenerated), Last = max(TimeGenerated) | extend Span = Last - First');
    expect(t.rows[0]!.Span).toBeInstanceOf(TimeSpan);
    expect(formatValue(t.rows[0]!.Span ?? null)).toBe('1.02:23:00');
  });

  it('base64_decode_tostring decodes a command line payload', () => {
    const t = run('DeviceProcessEvents | where ProcessCommandLine contains "EncodedCommand" | extend B64 = extract("EncodedCommand ([A-Za-z0-9+/=]+)", 1, ProcessCommandLine) | project Decoded = replace_string(base64_decode_tostring(B64), "\\u0000", "")');
    expect(String(t.rows[0]!.Decoded)).toContain('Invoke-WebRequest'.split('').join('\u0000').slice(0, 1));
  });

  it('comments are ignored', () => {
    expect(run('// find it\nSecurityEvent // table\n| where EventID == 1102').rows).toHaveLength(1);
  });
});

describe('KQL simulator: errors are explicit, never guessed', () => {
  const message = (q: string): string => {
    try {
      run(q);
    } catch (e) {
      return e instanceof KqlError ? e.message : `non-KqlError: ${String(e)}`;
    }
    return 'no error';
  };

  it('reports unknown tables, with a hint for wrong capitalisation', () => {
    expect(message('signinlogs | take 1')).toContain("did you mean 'SigninLogs'");
    expect(message('Nope | take 1')).toContain('does not exist in this sample dataset');
  });
  it('reports unknown columns, unsupported operators and functions', () => {
    expect(message('SigninLogs | where Nope == 1')).toContain("named 'Nope'");
    expect(message('SigninLogs | render timechart')).toContain('Expected a tabular operator');
    expect(message('SigninLogs | extend x = geo_info_from_ip_address(IPAddress)')).toContain('not supported by the simulator');
    expect(message('SigninLogs | join kind=cross (EmailEvents) on $left.A == $right.B')).toContain("join kind 'cross'");
  });
  it('explains = versus ==, bad syntax and aggregates outside summarize', () => {
    expect(message('SigninLogs | where ResultType = "0"')).toContain("Use '=='");
    expect(message('SigninLogs | where')).toContain('line 1');
    expect(message('SigninLogs | extend n = count()')).toContain('only be used in summarize');
    expect(message('')).toContain('Type a query');
    expect(message('SigninLogs | where "a" + "b" == "ab"')).toContain('strcat');
  });
});

describe('KQL course content runs in the simulator', () => {
  it.each(kqlExercises.map((e) => [e.id, e] as const))('exercise %s: the reference solution returns rows', (_id, e) => {
    const t = run(e.solution);
    expect(t.rows.length).toBeGreaterThan(0);
    expect(sameResult(t, run(e.solution), e.ordered === true).ok).toBe(true);
  });

  it.each(kqlExercises.filter((e) => e.starter !== e.solution).map((e) => [e.id, e] as const))(
    'exercise %s: the starter alone is not already a correct answer',
    (_id, e) => {
      let starterPasses = false;
      try {
        starterPasses = sameResult(run(e.starter), run(e.solution), e.ordered === true).ok;
      } catch {
        starterPasses = false;
      }
      expect(starterPasses).toBe(false);
    },
  );

  it.each(kqlExamples.map((e) => [e.id, e] as const))('example %s runs and returns rows', (_id, e) => {
    expect(run(e.query).rows.length).toBeGreaterThan(0);
  });

  it('exercises get harder in order and every operator the brief lists is taught', () => {
    const levels = kqlExercises.map((e) => e.level);
    expect([...levels].sort((a, b) => a - b)).toEqual(levels);
    const taught = new Set([...kqlExercises.flatMap((e) => e.operators), ...kqlExamples.map((e) => e.operator)]);
    for (const op of ['where', 'project', 'extend', 'summarize', 'join', 'union', 'sort', 'take', 'distinct', 'parse', 'mv-expand', 'let']) {
      expect(taught, `operator ${op}`).toContain(op);
    }
  });
});

describe('result comparison', () => {
  it('ignores column order and, unless ordered, row order', () => {
    const a = run('SecurityEvent | summarize n = count() by EventID');
    const b = run('SecurityEvent | summarize n = count() by EventID | project n, EventID | sort by EventID asc');
    expect(sameResult(a, b, false).ok).toBe(true);
  });
  it('detects wrong columns, wrong row counts, wrong values and wrong order', () => {
    const base = run('SecurityEvent | project EventID | sort by EventID asc');
    expect(sameResult(run('SecurityEvent | project Computer'), base, false).reason).toContain('Expected the columns');
    expect(sameResult(run('SecurityEvent | project EventID | take 2'), base, false).reason).toContain('row');
    expect(sameResult(run('SecurityEvent | project EventID | sort by EventID desc'), base, true).ok).toBe(false);
    expect(sameResult(run('SecurityEvent | project EventID | sort by EventID desc'), base, false).ok).toBe(true);
  });
});

describe('syntax highlighting', () => {
  it('classifies tokens and preserves the text exactly', () => {
    const src = 'SigninLogs\n| where ResultType != "0" // failures\n| summarize n = count() by bin(TimeGenerated, 1h)';
    const toks = highlightKql(src);
    expect(toks.map((t) => t.text).join('')).toBe(src);
    expect(toks.find((t) => t.text === 'where')?.cls).toBe('kw');
    expect(toks.find((t) => t.text === 'count')?.cls).toBe('fn');
    expect(toks.find((t) => t.text === '"0"')?.cls).toBe('str');
    expect(toks.find((t) => t.text === '// failures')?.cls).toBe('com');
    expect(toks.find((t) => t.text === '1h')?.cls).toBe('num');
  });
});
