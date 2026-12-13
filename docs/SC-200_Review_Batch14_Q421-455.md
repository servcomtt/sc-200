# SC-200 Q&A Review – Batch 14 (Q421–Q455)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. All 35 items are HOTSPOT; answers and exhibits were read from page images. `*` = partly unverified, `†` = caveat (date-dependent, stem defect or outdated terminology).

## Results

| Q | Supplied answer | Assessment | Recommended |
|---|---|---|---|
| 421 | ReportId / ReportId | Correct* | Same (custom detections need Timestamp, DeviceId, ReportId) |
| 422 | Microsoft.Security / Microsoft.Logic | Correct | Same |
| 423 | distinct DeviceId / project Timestamp, DeviceId, ReportId | Correct* | Same |
| 424 | where EventID == 4624 → summarize arg_max | Ambiguous | Stem ("last record … with EventID 4624") reads as *last record per account is 4624*, which is arg_max first, then where. Key does the reverse (last 4624 record per account). Both are plausible; fix the stem |
| 425 | Fabrikam workspaces = 1 / workspace | Needs verification | The case study is not in this item. `workspace()` is the cross-workspace element, but the count cannot be verified |
| 426 | Yes / No / Yes | Correct*† | Same. ID3 (SHA-1, Block execution) expires Jan 1, 2026, which has passed as of the review date; the key assumes it is valid. Update the dates |
| 427 | Conditional Access / Defender for Cloud Apps | Correct | Same |
| 428 | Azure Resource / Resource Id | Correct* | Same. Learn confirms entity conditions in suppression rules; the specific field is not shown |
| 429 | MicrosoftGraphActivityLogs / 401 | Correct | Same. Learn's own example uses `ResponseStatusCode == 401 or == 403` |
| 430 | System[ / EventData | Ambiguous† | Defective item. Learn shows `Keywords` as a child of `System`, e.g. `Security!*[System[(band(Keywords,…))]]`. `EventData` is not a valid wrapper. No option set yields valid syntax |
| 431 | LOG_DAEMON / LOG_ERR | Ambiguous† | Stem says "critical", but no LOG_CRIT option exists. Learn: a level collects that level **and higher**, so LOG_ERR also collects Error. Facility choice is an assumption |
| 432 | No / Yes / No | Correct | Same (on-prem servers need Azure Arc to be DCR resources) |
| 433 | Defender portal / Session | Correct | Same |
| 434 | When incident is created / Change status | Correct | Same. Learn: time-limited automation rules can close noisy incidents; wording "configure the Fusion rule" is loose |
| 435 | putfile / remediate | Correct | Same |
| 436 | Microsoft Sentinel Automation Contributor / RG2 | Correct | Same (role goes on the playbook's resource group) |
| 437 | No / No / Yes | Ambiguous | S1 No and S3 Yes are supported (provisioning needs Azure Owner/Contributor **and** Entra Security Administrator or higher). S2: Learn says Copilot owners can view the usage dashboard, and Entra Security Administrator inherits Copilot owner, so User2 may be able to view usage. Key's "Reader" reasoning is not supported |
| 438 | BIN / {HOME} | Needs verification | **Conflicts with Q444** (XLSX and PDF only). Lure file types not found on Learn |
| 439 | AADServicePrincipalSignInLogs / UniqueTokenIdentifier | Correct | Same (Learn joins `SignInActivityId` to `UniqueTokenIdentifier`) |
| 440 | MicrosoftGraphActivityLogs / AuditLogs and MicrosoftGraphActivityLogs | Correct* | Same. Admin-center updates are certain in AuditLogs; Graph log coverage is assumed |
| 441 | No / Yes / Yes | Ambiguous† | Stem defect. `ItemClass` is an Exchange property, not a documented site property. `filetype` is not in the Learn site-property table (`FileExtension` is), and `doc` ≠ `docx`. Learn also says `author` takes display names, not email addresses |
| 442 | "{text1}" / {grouptime1} | Correct | Same |
| 443 | Yes / No / Yes | Ambiguous | S1, S2 are consistent with isolation. S3: live response `processes` lists running processes, not all startup processes |
| 444 | XLSX and PDF only / the active user | Needs verification | **Conflicts with Q438**. Not found on Learn |
| 445 | No / No / Yes | Correct* | Same. Learn: Azure Firewall plugin needs resource-specific structured IDPS logs in Log Analytics plus Azure RBAC. AFW3 RBAC scope is not shown |
| 446 | Yes / No / Yes | Correct* | Same. Learn: blocked files are blocked on all devices, with device-group control. "Mark user as compromised" → High risk (not re-fetched) |
| 447 | Security Administrator / Microsoft Sentinel Reader | Correct* | Same. Learn: Sentinel Reader gives Copilot access to incidents; Security Administrator inherits Copilot owner (needed for data sharing) |
| 448 | Yes / Yes / No | Correct* | Same. `=` is exact match in KeyQL; property list for mailboxes not re-fetched |
| 449 | run / & | Correct | Same |
| 450 | "ZAP" / AccountUpn | Correct* | Same |
| 451 | DeviceFileEvents / project-keep | Correct | Same |
| 452 | Microsoft.Logic | Correct | Same (duplicate of Q422) |
| 453 | AzureActivity / make-series | Correct | Same |
| 454 | Secret1: User1 and User3 / Secret2: User1 only | Correct* | Same (built-in Key Vault roles, not re-fetched) |
| 455 | Incident trigger / FullIncidentProperties only | Correct* | Same. Learn confirms **Entities – Get Hosts** works on the Entities field in incident-trigger playbooks; the parameter choice is not documented |

**Counts:** Correct 26, Partially correct 0, Ambiguous 6 (Q424, 430, 431, 437, 441, 443), Incorrect 0, Needs verification 3 (Q425, 438, 444). Total 35.

## Findings

- **Q438 vs Q444** give different answers to the same deception-lure scenario (BIN vs XLSX/PDF). At least one key is wrong; I could not resolve it from Learn.
- **Q430** and **Q431** are defective items (no valid XPath option; no LOG_CRIT option).
- **Q437:** Learn's role table is the cause of the doubt on statement 2.
- **Q441/Q448:** the two items rely on different KeyQL assumptions (`=` exact match in Q448; `filetype=doc` matching `docx` in Q441). They cannot both hold.
- **Q426:** date-dependent; indicator expiry dates fall before the review date.
- **Duplicates, consistent:** Q422/Q452.
- **Terminology:** "Microsoft Copilot for Security" is now Microsoft Security Copilot (Q437, 445, 447).

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| Custom detection actions / block scope | Create custom detection rules in Microsoft Defender XDR | https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| Defender for Cloud suppression | Suppress alerts from Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/alerts-suppression-rules |
| XPath filters / Keywords | Collect Windows events from virtual machine with Azure Monitor | https://learn.microsoft.com/azure/azure-monitor/vm/data-collection-windows-events |
| Syslog levels | Collect Syslog events from virtual machine client with Azure Monitor | https://learn.microsoft.com/azure/azure-monitor/vm/data-collection-syslog |
| Graph activity logs | Access Microsoft Graph activity logs | https://learn.microsoft.com/graph/microsoft-graph-activity-logs-overview |
| Token linkage | Track and investigate identity activities with linkable identifiers in Microsoft Entra | https://learn.microsoft.com/entra/identity/authentication/how-to-authentication-track-linkable-identifiers |
| Copilot roles | Understand authentication in Microsoft Security Copilot | https://learn.microsoft.com/copilot/security/authentication |
| Copilot owner settings | Configure Copilot settings with the owner role | https://learn.microsoft.com/copilot/security/owner-settings |
| SCU usage dashboard | Manage security compute unit usage in Security Copilot | https://learn.microsoft.com/copilot/security/manage-usage |
| Copilot onboarding roles | Onboarding to Security Copilot for non-Microsoft 365 E5 and E7 customers | https://learn.microsoft.com/copilot/security/manual-onboarding |
| Azure Firewall plugin | Azure Firewall integration in Microsoft Security Copilot | https://learn.microsoft.com/azure/firewall/firewall-copilot |
| Sentinel roles | Roles and permissions in the Microsoft Sentinel platform | https://learn.microsoft.com/azure/sentinel/roles |
| Playbook entity actions | Supported triggers and actions in Microsoft Sentinel playbooks | https://learn.microsoft.com/azure/sentinel/automation/playbook-triggers-actions |
| Automation rules | Create and use Microsoft Sentinel automation rules to manage response | https://learn.microsoft.com/azure/sentinel/create-manage-use-automation-rules |
| Incident suppression | Automate threat response in Microsoft Sentinel with automation rules | https://learn.microsoft.com/azure/sentinel/automate-incident-handling-with-automation-rules |
| Site KeyQL properties | Finding content in sites in eDiscovery | https://learn.microsoft.com/purview/edisc-search-sites |
| KeyQL operators | Keyword Query Language (KeyQL) syntax reference | https://learn.microsoft.com/sharepoint/dev/general-development/keyword-query-language-kql-syntax-reference |
| Live response commands | Investigate entities on devices using live response | https://learn.microsoft.com/defender-endpoint/live-response |

## Not re-fetched / not found
Q421, Q423 (columns required by custom detections, from Learn page above but column rules not re-read), Q425 (case study missing), Q426 (file-indicator scope/platform rules), Q432–Q433 (Arc/DCR requirement, CA session control), Q438 and Q444 (deception lure, no Learn page located), Q440, Q448 (mailbox property list), Q450–Q451, Q453–Q454 (Key Vault built-in roles), Q455 (parameter selection).

## Corrected key changes (this batch)
- None changed outright. Keys requiring review: Q424 (order), Q430, Q431, Q437 (S2 likely Yes), Q438/Q444 (conflict), Q441, Q443 (S3).
- Stems needing rewrite (added): Q424, Q425, Q430, Q431, Q441, Q443.
- Unconfirmed keys (added): Q438, Q444.

## Running ledger (through Q455)

| Batch | Range | C | P | A | I | NV |
|---|---|---|---|---|---|---|
| 1–12 | Q001–385 | 318 | 7 | 31 | 12 | 17 |
| 13 | Q386–420 | 29 | 1 | 3 | 1 | 1 |
| 14 | Q421–455 | 26 | 0 | 6 | 0 | 3 |
| **Total** | **455** | **373** | **8** | **40** | **13** | **21** |

Next batch: Q456–490.
