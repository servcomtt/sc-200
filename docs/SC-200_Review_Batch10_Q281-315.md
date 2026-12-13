# SC-200 Q&A Review: Batch 10 (Q281–Q315)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL, PowerShell or portal steps were executed. KQL items (Q296, Q299, Q302, Q303) were checked by reading the logic against documented table and operator behaviour, not by running them.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 281 | A | Correct† | A |
| 282 | B | Correct† | B |
| 283 | D | Correct† | D |
| 284 | B | Correct | B SignInActivityId |
| 285 | C | Correct | C tag |
| 286 | C | Correct | C Audit log search |
| 287 | A | Correct* | A (terminology note) |
| 288 | B | **Ambiguous** | see note |
| 289 | D | Correct | D |
| 290 | C | Correct | C |
| 291 | D | Correct* | D |
| 292 | B | Correct | B Soft delete |
| 293 | A | Correct | A UrlClickEvents |
| 294 | C | Correct | C |
| 295 | A | Correct* | A |
| 296 | B | Correct | B |
| 297 | C | Correct | C Responder |
| 298 | C | Correct | C True positive |
| 299 | A | Correct | A |
| 300 | D | Correct | D Audit |
| 301 | B | Correct* | B AnonymousLinkCreated |
| 302 | A | Correct | A |
| 303 | C | Correct | C `arg_max` |
| 304 | B | Correct | B AppId |
| 305 | A | Correct† | A |
| 306 | D | Correct* | D remediation task |
| 307 | C | Correct* | C |
| 308 | A | Correct | A |
| 309 | D | Correct | D |
| 310 | B | Correct | B |
| 311 | C | Correct | C |
| 312 | C | Correct | C Isolate |
| 313 | B | Correct | B |
| 314 | D | Correct† | D |
| 315 | A | Correct | A |

`*` = rests partly on standard product behaviour I did not re-fetch (see "Not re-fetched"). `†` = conceptual item; the key is the only sound option, but no single Learn page decides it.

**Counts (35):** Correct 34, Partially correct 0, Ambiguous 1 (Q288), Incorrect 0, Needs verification 0.

## Findings

**Q288 (Ambiguous; Learn favours Yes, key says No).** Learn (Export, configure, and view audit log records): JSON columns come from "the first 1,000 rows" of the CSV. To prevent missing columns, Learn advises rerunning the search "and narrow the search criteria so that fewer records return". The proposed solution (narrow the search, export again) is the first documented workaround, so "No" conflicts with Learn. The stem gives no target row count, so it may still fail if the narrowed export still exceeds 1,000 rows with varying properties. Lean A (Yes), and revise the stem to state a row count. Also, audit search lives in the Microsoft Purview portal, not Defender.

**Q287 (Correct, terminology).** Azure Security Center is now Microsoft Defender for Cloud. Learn (Manage and respond to security alerts): the **Take action** tab has **Mitigate the threat** (manual remediation steps) and **Prevent future attacks** (security recommendations). "Recommendations to resolve the alert" matches the mitigation steps, so Yes is defensible. A stricter reading ("recommendations") points to Prevent future attacks. Revise wording.

**Q289 (Correct).** Learn (Syslog and CEF via AMA connectors): when the facility can't be changed on appliances, add an ingestion-time `transformKql` to the Syslog stream that filters out CEF messages (`ProcessName !contains "CEF" and SyslogMessage !contains "CEF:0"`). Separate facilities (A) require changing the appliances, which the stem forbids. Learn notes that from AMA 1.41 the `ProcessName` check alone isn't reliable.

**Q290 (Correct).** Learn (Troubleshoot live response issues): for "file can't be accessed", save a PS1 script that copies the file, add it to the live response library, run it with the file path, then act on the copy in TEMP. B (tamper protection) and A/D don't address file access.

**Q285 (Correct).** Learn (Configure device discovery): under standard discovery you can choose **Select tags** so only onboarded devices with those tags scan. Device tags must exist on the scanner devices first. Basic discovery (A) is passive and not scoped by tag.

**Q292 (Correct).** Learn (Remediate malicious email): soft delete moves the message to Recoverable Items\Deletions, "recoverable by the user and admins". Hard delete purges it. Move to Deleted Items leaves it in a regular folder.

**Q313 (Correct).** Learn (automation rules): the update trigger supports state-change operators "changed", "changed from" and "changed to". Severity changed to High with the update trigger avoids firing on creation or on comments.

**Q284 (Correct).** Learn (Microsoft Graph activity logs): `SignInActivityId` correlates a request with a sign-in (join on the sign-in log's unique token identifier). `UserId` and `SessionId` would include other tokens.

**Q304 (Correct).** `AppId` identifies the client application in Graph activity logs; `IPAddress` is shared, `UserId` is the same, `RequestId` is per request.

**Q303 (Correct).** `arg_max(Timestamp, ReportId)` returns both values from the same row. `max()` on each column can pair values from different events.

## Microsoft Learn evidence

| Topic | Page | Link |
|---|---|---|
| Discovery scope (Q285) | Configure device discovery in Microsoft Defender for Endpoint | https://learn.microsoft.com/defender-endpoint/configure-device-discovery |
| Syslog and CEF duplication (Q289) | Syslog and Common Event Format (CEF) via AMA connectors for Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/cef-syslog-ama-overview |
| Live response file access (Q290) | Troubleshoot Microsoft Defender for Endpoint live response issues | https://learn.microsoft.com/defender-endpoint/troubleshoot-live-response |
| Live response commands (Q290) | Investigate entities on devices using live response | https://learn.microsoft.com/defender-endpoint/live-response |
| Email remediation (Q292) | Remediate malicious email delivered in Office 365 | https://learn.microsoft.com/defender-office-365/remediate-malicious-email-delivered-office-365 |
| Automation rule triggers (Q313) | Automate threat response in Microsoft Sentinel with automation rules | https://learn.microsoft.com/azure/sentinel/automate-incident-handling-with-automation-rules |
| Audit export to Excel (Q288) | Export, configure, and view audit log records | https://learn.microsoft.com/purview/audit-log-export-records |
| Alert response tabs (Q287) | Manage and respond to security alerts | https://learn.microsoft.com/azure/defender-for-cloud/manage-respond-alerts |
| Graph activity logs (Q284, Q304) | Access Microsoft Graph activity logs | https://learn.microsoft.com/graph/microsoft-graph-activity-logs-overview |
| Windows event sets (Q294) | Windows security event sets that can be sent to Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/windows-security-event-id-reference |
| Custom detections (Q303) | Create custom detection rules | https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| Incident roles (Q297) | Microsoft Sentinel roles and permissions | https://learn.microsoft.com/azure/sentinel/roles |

## Not re-fetched

Q291 (Microsoft Sentinel Automation Contributor for the Sentinel service account), Q295 (revoke user consent grant in Defender for Cloud Apps), Q301 (`AnonymousLinkCreated` operation name), Q306 (Azure Policy remediation task), Q307 (Entra revoke sessions). Q297, Q300 and Q294 rely on facts confirmed in earlier batches.

**Bank quality note:** Q281–Q283, Q305, Q314 and similar items are generic, principle-style questions that don't resemble real exam scenarios. Treat them as low exam-fidelity. Q287 still uses the retired name "Azure Security Center".

## Corrected key changes (this batch)

- Q288: key B (No) conflicts with Learn's documented workaround; lean A (Yes). Revise stem.
- No other answer-letter changes.

## Running ledger (through Q315)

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
| B10 | 34 | 0 | 1 | 0 | 0 |
| **Total (315)** | **258** | **6** | **24** | **11** | **16** |

Next batch: Q316 onward.
