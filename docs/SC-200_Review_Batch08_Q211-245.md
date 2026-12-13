# SC-200 Q&A Review: Batch 8 (Q211–Q245)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL, PowerShell or portal steps were executed. The Q230 exhibit (file table) was read from the page image.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 211 | A | **Needs verification** | see note |
| 212 | C | Correct | C |
| 213 | D | Correct | D |
| 214 | D | Correct | D |
| 215 | C | Correct* | C |
| 216 | C | **Incorrect** | A (frequency) |
| 217 | A | **Ambiguous** | see note |
| 218 | D | **Ambiguous** | see note |
| 219 | B | Correct | B |
| 220 | A | Correct | A |
| 221 | A | **Incorrect** | no valid option |
| 222 | A | Correct | A |
| 223 | D | Correct | D |
| 224 | A | **Ambiguous** | see note |
| 225 | C | Correct | C (1 hour) |
| 226 | C | Correct* | C |
| 227 | A | Correct | A |
| 228 | A | Correct | A Sentinel Reader |
| 229 | C | Correct | C CommonSecurityLog |
| 230 | D | Correct | D (File2.pdf + File3.txt) |
| 231 | B | Correct | B |
| 232 | D | Correct | D |
| 233 | B | Correct* | B |
| 234 | D | Correct | D |
| 235 | C | Correct* | C |
| 236 | B | Correct | B |
| 237 | A | Correct | A |
| 238 | D | Correct | D |
| 239 | D | Correct | D |
| 240 | A | Correct | A |
| 241 | B | **Ambiguous** | see note |
| 242 | B | Correct | B |
| 243 | A | Correct | A |
| 244 | C | Correct | C |
| 245 | B | **Ambiguous** | see note |

`*` = rests partly on standard product behaviour I did not re-fetch (see "Not re-fetched").

**Counts (35):** Correct 27, Partially correct 0, Ambiguous 5 (Q217, Q218, Q224, Q241, Q245), Incorrect 2 (Q216, Q221), Needs verification 1 (Q211).

## Findings

**Q216 (Incorrect).** Learn (Create custom detection rules): the lookback window is set by the rule frequency (12-hourly gives 48 hours; the stem's 12-hour lookback is the 3-hourly setting). Changing a `where` clause does not extend the lookback. Key C → A (frequency).

**Q221 (Incorrect, stem/option flaw).** Learn (Create file indicators): file indicators apply to portable executable (PE) files only, so a `.docx` cannot be blocked this way. No option fully meets the stem. DLP (B) is the nearest but does not "prevent downloads of a known threat file". Revise the stem (e.g. use an `.exe`) or the options.

**Q211 (Needs verification).** Deception rules with a decoy or lure: Learn did not resolve which element alerts on attacker connection to a specific device. Key A is plausible, but I could not confirm it. Same scope gap as Q163 and Q205.

**Q217 (Ambiguous).** Learn (Configure automatic attack disruption): prerequisites are the device group remediation level (Full or Semi) and Defender for Endpoint/XDR coverage, not EDR in block mode alone. The stem lists settings that do not map to these prerequisites. A is defensible only as a "most related" setting.

**Q218 (Ambiguous).** Learn (live response): needs the **Advanced features** live response toggle on and the right RBAC. The stem's options include RBAC (D) but not the toggle, and the order ("first") is not defined by Learn. D is acceptable, with the toggle as an equal prerequisite.

**Q224 (Ambiguous).** Learn conflict: the GPT plugins page lists gpt-4o, while the Agent Manifest page names gpt-4.1. A matches the plugin page, but the pages disagree. Re-check before the exam.

**Q241 (Ambiguous).** Learn statements conflict on who can undo Contain user (Global Administrator vs Security Administrator). B is least-privilege consistent with one page. Needs a single authoritative source.

**Q245 (Ambiguous).** Learn: contain device is intended for unmanaged devices; Isolate device (full isolation) is supported on Linux, though the `isolate` live response command is not. The stem says the device must be blocked from communicating with onboarded devices, and does not state whether the Linux devices are onboarded. B or C depending on that fact.

**Q230 (Correct).** Learn (Add a source by uploading a file): DOCX, MD, PDF and TXT are accepted, up to 3 MB per file and 20 MB total. File1.docx is 4 MB, so only File2.pdf and File3.txt qualify.

**Q225 (Correct).** Smallest billable interval for SCUs is one hour.

**Q237 (Correct).** Audit (Standard) retains 180 days for E3 users; 240 days is past that. Audit Premium gives one year for E5.

**Q243 (Correct).** Troubleshooting mode allows disabling tamper protection temporarily.

**Q238/239/240 (Correct).** KQL job output goes to a new table (suffix `_KQL_CL` auto-added) or an existing table with a matching schema; data lake ingestion latency is about 15 minutes; `ingestion_time()` is unsupported in data lake KQL.

## Microsoft Learn evidence

| Topic | Page | Link |
|---|---|---|
| Graph paging (Q212) | Paging Microsoft Graph data | https://learn.microsoft.com/graph/paging |
| Lookback and frequency (Q216) | Create custom detection rules | https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| Attack disruption (Q217) | Configure automatic attack disruption | https://learn.microsoft.com/defender-xdr/configure-attack-disruption |
| Live response (Q218) | Investigate entities using live response | https://learn.microsoft.com/defender-endpoint/live-response |
| File indicators (Q221, Q234) | Create file indicators | https://learn.microsoft.com/defender-endpoint/indicator-file |
| MITRE coverage (Q222) | View MITRE ATT&CK coverage | https://learn.microsoft.com/azure/sentinel/mitre-coverage |
| GPT model (Q224) | GPT plugins in Security Copilot | https://learn.microsoft.com/copilot/security/plugin-gpt |
| GPT model conflict (Q224) | Agent Manifest | https://learn.microsoft.com/copilot/security/developer/agent-manifest |
| SCU billing (Q225) | Security Compute Units and capacity | https://learn.microsoft.com/copilot/security/security-compute-units-capacity |
| File upload (Q230) | Add a source by uploading a file | https://learn.microsoft.com/copilot/security/upload-file |
| Retention (Q231, Q232) | Manage tables, tiers, and retention in Sentinel | https://learn.microsoft.com/azure/sentinel/manage-table-tiers-retention |
| Retention (Q231) | Manage data retention in a Log Analytics workspace | https://learn.microsoft.com/azure/azure-monitor/logs/data-retention-configure |
| Troubleshooting mode (Q243) | Enable and use troubleshooting mode | https://learn.microsoft.com/defender-endpoint/troubleshooting-mode-enable |
| Audit retention (Q237) | Learn about auditing solutions in Microsoft Purview | https://learn.microsoft.com/purview/audit-solutions-overview |
| Audit search (Q237) | Search the audit log | https://learn.microsoft.com/purview/audit-search |
| KQL jobs (Q238) | Create KQL jobs in the Sentinel data lake | https://learn.microsoft.com/azure/sentinel/datalake/kql-jobs |
| Jobs vs rules (Q240) | Compare KQL jobs, summary rules, and search jobs | https://learn.microsoft.com/azure/sentinel/datalake/kql-jobs-summary-rules-search-jobs |
| Data lake KQL (Q239) | Run KQL queries on the data lake | https://learn.microsoft.com/azure/sentinel/datalake/kql-queries |
| Device actions (Q245) | Take response actions on a device | https://learn.microsoft.com/defender-endpoint/respond-machine-alerts |
| Undo containment (Q241) | View and manage actions in the Action center | https://learn.microsoft.com/defender-xdr/m365d-autoir-actions |
| Isolate API (Q245) | Isolate machine API | https://learn.microsoft.com/defender-endpoint/api/isolate-machine |
| ASR rules (Q236, Q242) | ASR rules reference | https://learn.microsoft.com/defender-endpoint/attack-surface-reduction-rules-reference |
| Baselines (Q242) | Monitor security baselines in Intune | https://learn.microsoft.com/intune/device-security/security-baselines/monitor-baselines |
| Automation rules (Q223) | Automate threat response with automation rules | https://learn.microsoft.com/azure/sentinel/automate-incident-handling-with-automation-rules |
| Multi-tenant (Q244) | Extend Sentinel across workspaces and tenants | https://learn.microsoft.com/azure/sentinel/extend-sentinel-across-workspaces-tenants |
| Lighthouse (Q244) | Manage Sentinel workspaces at scale | https://learn.microsoft.com/azure/lighthouse/how-to/manage-sentinel-workspaces |
| Copilot roles (Q228) | Understand authentication in Security Copilot | https://learn.microsoft.com/copilot/security/authentication |
| Windows event sets (Q227) | Windows security event sets | https://learn.microsoft.com/azure/sentinel/windows-security-event-id-reference |
| Intune connection (Q226) | Defender for Business troubleshooting | https://learn.microsoft.com/defender-business/mdb-troubleshooting |

## Not re-fetched

Q215, Q226, Q233 and Q235 rest partly on standard product or Kusto behaviour that I did not re-check against Learn in this batch. Q229 (CEF → CommonSecurityLog) and Q227/Q228 rely on previously confirmed Learn statements.

**Bank defects:** the Q229 option D contains a typo ("TrreatIntelligentIndicator"); Q218 uses the retired name "Microsoft 365 Defender portal"; Q228 uses "Microsoft Copilot for Security" (now Security Copilot).

## Corrected key changes (this batch)

- Q216: C → A.
- Q221: no valid option; stem needs revision.
- Unconfirmed or needing stem work: Q211, Q217, Q218, Q224, Q241, Q245.

## Running ledger (through Q245)

| Batch | Correct | Partial | Ambiguous | Incorrect | Needs verification |
|---|---|---|---|---|---|
| B1 | 7 | 0 | 1 | 0 | 0 |
| B2 | 26 | 3 | 3 | 2 | 0 |
| B3 | 30 | 0 | 1 | 0 | 2 |
| B4 | 30 | 0 | 2 | 1 | 0 |
| B5 | 24 | 0 | 4 | 2 | 4 |
| B6 | 23 | 2 | 3 | 1 | 5 |
| B7 | 24 | 0 | 3 | 3 | 4 |
| B8 | 27 | 0 | 5 | 2 | 1 |
| **Total (245)** | **191** | **5** | **22** | **11** | **16** |

Next batch: Q246 onward.
