# SC-200 Q&A Review: Batch 9 (Q246–Q280)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL, PowerShell or portal steps were executed. Exhibits read from page images: Q246 (table plans), Q251 (query options), Q258 (device table), Q230-style tables where relevant.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 246 | E | Correct | E |
| 247 | C | Correct | C |
| 248 | C | Correct | C Action center |
| 249 | D | Correct | D |
| 250 | B | Correct* | B |
| 251 | C | Correct | C |
| 252 | D | Correct | D Action center |
| 253 | B | Correct* | B |
| 254 | A | Correct | A Security operations efficiency |
| 255 | A | Correct | A EDR in block mode |
| 256 | C | Correct | C device group |
| 257 | D | Correct | D remediate |
| 258 | B | **Partially correct** | see note |
| 259 | B | Correct | B data-exploration |
| 260 | D | Correct | D KQL job |
| 261 | B | Correct | B scheduled notebook job |
| 262 | A | Correct | A Audit |
| 263 | D | **Ambiguous** | see note |
| 264 | B | Correct† | B |
| 265 | D | Correct† | D |
| 266 | A | Correct | A automation rule |
| 267 | C | Correct† | C |
| 268 | C | Correct† | C |
| 269 | A | Correct† | A |
| 270 | D | Correct† | D |
| 271 | B | Correct† | B |
| 272 | D | Correct† | D |
| 273 | B | Correct | B KQL job |
| 274 | A | Correct† | A |
| 275 | C | Correct | C Logic Apps playbook |
| 276 | B | Correct† | B |
| 277 | C | Correct† | C |
| 278 | D | Correct | D |
| 279 | A | Correct† | A |
| 280 | C | Correct | C NRT rule |

`*` = rests partly on standard product behaviour I did not re-fetch. `†` = conceptual or best-practice item; the key is the only sound option, but no single Learn page decides it.

**Counts (35):** Correct 33, Partially correct 1 (Q258), Ambiguous 1 (Q263), Incorrect 0, Needs verification 0.

## Findings

**Q258 (Partially correct).** Learn (Take response actions on a device): the investigation package is documented for Windows, macOS and Linux. I found no Learn statement that it is available for Android or iOS, and the stem lists Android and iOS devices (the table also names two devices "Device3"). B holds for Device1 (Windows 11) and Device2 (macOS) only. Revise the stem and drop mobile devices, or add per-platform options.

**Q263 (Ambiguous, stem flaw).** Learn: Defender for Endpoint **Plan 1** "includes only" four manual response actions (antivirus scan, isolate device, stop and quarantine file, add indicator). Collect investigation package, live response, contain device and restrict app execution all need Plan 2. So no option is available under the stem's Plan 1. D is the right feature (it includes running processes and network connections) if the stem said Plan 2. Revise "Plan 1" → "Plan 2".

**Q247 (Correct).** Learn (Handle ingestion delay in scheduled analytics rules): widen the TimeGenerated lookback to cover ingestion delay, then add `ingestion_time() > ago(rule_look_back)` to avoid duplicates. Learn's sample uses 2-minute delay + 5-minute lookback. The stem's delay is up to 5 minutes, so 10 minutes matches.

**Q249 (Correct).** Learn (troubleshooting mode): "Investigation package: use Collect investigation package on the device page to collect the logs and snapshots." B (Defender Antivirus diagnostic files via `MpCmdRun.exe`) is a manual on-device method, so D minimizes effort.

**Q251 (Correct).** Option C matches the Learn sample for Microsoft Graph activity logs (3 days, 401 or 403, `/groups`, `count_distinct(RequestId)` by AppId, ServicePrincipalId, UserId, top 20). Options A (status 200), B (`/users`, 30 days) and D (SigninLogs) fail the stem. Column names confirmed on the table reference.

**Q246 (Correct).** Learn (KQL jobs, summary rules and search jobs comparison): in a workspace without data lake, search jobs cover Auxiliary, Basic and archived tiers, and also Analytics. All four tables (Basic and Analytics, interactive or archive) are searchable. Note a search job is single-table.

**Q259 (Correct).** Learn (data exploration collection): hosted at `https://sentinel.microsoft.com/mcp/data-exploration`. Triage and agent-creation have their own URLs. `/mcp/graph` as a separate collection is not listed in the collections overview, so C is a distractor.

**Q260/Q273 (Correct).** Learn: KQL jobs support up to 12 years lookback, joins and unions, scheduled or ad hoc. Summary rules look back only 1 day; search jobs don't support joins.

**Q261 (Correct).** Learn (notebook jobs): scheduled notebook jobs run on a managed Spark pool and write results to custom tables in the lake or analytics tier.

**Q254 (Correct).** Learn (incident metrics): the Security operations efficiency template includes mean time to closure and can be used to build custom workbooks.

**Q255 (Correct).** Learn (EDR in block mode): requires Plan 2 and helps when Defender Antivirus is passive and a non-Microsoft antivirus is primary. The Smart App Control detail in the stem is a distractor.

**Q262 (Correct).** Learn (Audit logs for Copilot and AI applications): audit records show who interacted with Copilot, when and where, and which resources were accessed. They don't contain prompt text (eDiscovery or DSPM for AI does). The stem asks which interactions occurred, so Audit fits.

**Q278 (Correct).** Learn: the Windows Security Events via AMA connector uses a DCR; choose All, Common, Minimal or Custom (XPath) event sets, scoped to selected machines.

**Q280 (Correct).** Learn (NRT rules): NRT rules run every minute with a two-minute delay and have limited query support. Threat intelligence and machine-learning rule types need matching indicators or built-in models.

## Microsoft Learn evidence

| Topic | Page | Link |
|---|---|---|
| Ingestion delay (Q247) | Handle ingestion delay in scheduled analytics rules | https://learn.microsoft.com/azure/sentinel/ingestion-delay |
| NRT rules (Q280) | Quick threat detection with near-real-time (NRT) analytics rules | https://learn.microsoft.com/azure/sentinel/near-real-time-rules |
| Troubleshooting mode (Q249) | Enable and use troubleshooting mode | https://learn.microsoft.com/defender-endpoint/troubleshooting-mode-enable |
| Response actions, Plan 1 limits (Q258, Q263) | Take response actions on a device | https://learn.microsoft.com/defender-endpoint/respond-machine-alerts |
| Search tiers (Q246) | Compare KQL jobs, summary rules, and search jobs | https://learn.microsoft.com/azure/sentinel/datalake/kql-jobs-summary-rules-search-jobs |
| Search jobs (Q246) | Start an investigation by searching for events in large datasets | https://learn.microsoft.com/azure/sentinel/investigate-large-datasets |
| Graph logs query (Q251) | Access Microsoft Graph activity logs | https://learn.microsoft.com/graph/microsoft-graph-activity-logs-overview |
| Incident metrics (Q254) | Use incident metrics in Microsoft Sentinel to measure SOC performance | https://learn.microsoft.com/azure/sentinel/manage-soc-with-incident-metrics |
| EDR block mode (Q255) | Endpoint detection and response in block mode | https://learn.microsoft.com/defender-endpoint/edr-in-block-mode |
| MCP collections (Q259) | Tool collection in Microsoft Sentinel MCP server | https://learn.microsoft.com/azure/sentinel/datalake/sentinel-mcp-tools-overview |
| Data exploration (Q259) | Explore Microsoft Sentinel data lake with data exploration collection | https://learn.microsoft.com/azure/sentinel/datalake/sentinel-mcp-data-exploration-tool |
| Notebook jobs (Q261) | Create and manage Jupyter notebook jobs | https://learn.microsoft.com/azure/sentinel/datalake/notebook-jobs |
| Copilot audit (Q262) | Audit logs for Copilot and AI applications | https://learn.microsoft.com/purview/audit-copilot |
| Windows event sets (Q278) | Windows security event sets that can be sent to Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/windows-security-event-id-reference |
| Windows connector DCR (Q278) | Connect Microsoft Sentinel to other Microsoft services with a Windows agent-based data connector | https://learn.microsoft.com/azure/sentinel/connect-services-windows-based |
| Live response (Q257) | Investigate entities on devices using live response | https://learn.microsoft.com/defender-endpoint/live-response |
| Action center (Q248, Q252) | View and manage actions in the Action center | https://learn.microsoft.com/defender-xdr/m365d-autoir-actions |

## Not re-fetched

Q250 (attack disruption coverage of AWS entities is not confirmed here; B is still the only option meeting "review and undo" with minimal effort), Q253 (B vs D: the Defender portal flow starts from a hunting query, then creates the rule; D is the end artifact), Q256, and the conceptual items Q264–Q277 and Q279. Q248, Q252, Q257 and Q266 rely on facts confirmed in earlier batches.

**Bank quality note:** Q264–Q280 are generic, principle-style questions with no exhibits and long, parallel-structured options. They don't resemble the scenario style of the exam and are easy to answer by elimination. Treat them as low exam-fidelity.

## Corrected key changes (this batch)

- Q258: key B holds for Windows and macOS only; revise stem.
- Q263: stem says Plan 1; revise to Plan 2 (D stays).
- No answer-letter changes.

## Running ledger (through Q280)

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
| B9 | 33 | 1 | 1 | 0 | 0 |
| **Total (280)** | **224** | **6** | **23** | **11** | **16** |

Next batch: Q281 onward.
