# SC-200 Q&A Review – Batch 16 (Q491–Q525)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. Q491–500 are HOTSPOT, Q501–525 are DRAG DROP; answers read from page images. `*` = partly unverified, `†` = caveat (outdated terminology or product, stem defect).

## Results

| Q | Supplied answer | Assessment | Recommended |
|---|---|---|---|
| 491 | Extend / summarize | Correct | Same (`extend` creates entity columns, `summarize` groups by account and IP) |
| 492 | project / summarize | Correct*† | Same. `Isolated` is unquoted in the shown query; `IsolationStatus` field not verified |
| 493 | AttachmentNames:File1.xlsx / recipients:contoso-partner.com | Correct* | Same (keyword properties not re-fetched; `kind:email` in the option text is odd) |
| 494 | BehaviorInfo / leftouter | Correct*† | Same. Stem defect: `where EntityType == "User"` after the join removes rows with no user, which defeats "even when there is no UPN" |
| 495 | Private: mailbox of each Team1 member / Shared: mailbox of Team1 | Correct*† | Same, but Learn is inconsistent for private channels: one page says members' mailboxes, another says a dedicated private-channel mailbox, and the Teams admin page says the group mailbox. Shared channels use the parent team's mailbox (consistent) |
| 496 | BehaviorId / Project AccountUpn from BehaviorEntities | Correct | Same. Learn joins `BehaviorInfo` to `BehaviorEntities` on `BehaviorId` and projects `AccountUpn` |
| 497 | Azure Event Hub / Azure Policy assignment at the root management group | Correct | Same. Learn: stream to syslog via Event Hubs; assign the "Deploy export to Event Hub" policy at the root management group |
| 498 | Windows Security Events via AMA / CEF via AMA | Correct | Same |
| 499 | "x-mcp-client-tenant-id" / Use '1111…' as the workspaceId | Correct* | Same. Learn's troubleshooting page gives the `x-mcp-client-tenant-id` header for guest sign-in; the prompt-suffix pattern is documented for `'default'`, so the specific-ID form is inferred |
| 500 | Paused pending approval or device availability / Action center | Correct† | Same. **Date caveat:** Learn says that from Sep 1, 2026 AIR no longer runs as a separate experience for Defender for Endpoint alerts |
| 501 | where DeviceName in… / ActionType=="LogonFailed" / summarize… / where ActionType==FailureReason / project count() | **Incorrect** | Defective key: no table name, a `where ActionType` after `summarize` (column no longer exists), and `project …=count()` is invalid. Use the Q510 structure |
| 502 | Select the app; Tag as Unsanctioned; Generate block script; Run script on the source appliance | Correct*† | Same. Product is now Microsoft Defender for Cloud Apps ("Cloud App Security" retired); steps not re-fetched |
| 503 | Weaknesses → Security recommendations → Create remediation request | Correct† | Same. TVM is now Microsoft Defender Vulnerability Management |
| 504 | Enable Azure Defender; copy exe renamed ASC_AlertTest_662jfi039N.exe; run with arguments | Needs verification† | Current Learn alert-validation page uses sample alerts or a PowerShell/EICAR test, not the `ASC_AlertTest` file. Legacy method |
| 505 | SCC configure → Security Health Analytics → SCC API → service account/key → add cloud connectors | Needs verification† | Legacy Security Center/SCC connector flow. Current onboarding uses the multicloud GCP connector in Defender for Cloud; not verified |
| 506 | Install Log Analytics agent → listen on 25226 → configure syslog daemon | Correct*† | Same for the legacy flow. The Log Analytics agent (MMA) is retired; current flow is CEF via AMA |
| 507 | Hunting → Filter by tactics → Run All Queries | Correct*† | Same ("Azure Sentinel" is now Microsoft Sentinel) |
| 508 | Playbooks: Logic App Contributor / Workbooks and rules: Sentinel Contributor | Correct† | Same |
| 509 | Add AWS connector → scheduled query rule → set alert logic | Correct† | Same |
| 510 | DeviceLogonEvents / where DeviceName in / ActionType=="LogonFailed" / summarize | Correct | Same |
| 511 | Security alerts → Suppression rules → Azure Resource entity + ID | Correct*† | Same. Learn confirms entity-condition suppression; "Pricing & settings" is old navigation |
| 512 | Subscription Contributor / Resource Group Owner | **Incorrect** | **Security Admin** / Resource Group Owner. Learn: Security Admin can enable/disable Defender plans; Subscription Contributor is broader. Q527 (same stem) answers Security Admin |
| 513 | Server1 / CEF1 | Correct*† | Same for the legacy flow (remove CEF facilities on the CEF source; disable Syslog synchronization on the forwarder) |
| 514 | Create logic app → add workflow automation → create sample alert | Correct | Same. Learn: sample alerts validate workflow automation and email notifications |
| 515 | Investigate → entity VM1 → Timeline | Correct*† | Same (legacy investigation graph) |
| 516 | User1 Owner / User2 Contributor | Needs verification | Learn's role table supports Security Admin for "assign initiatives" and "edit policy". The role needed for "enable automatic provisioning" is not shown |
| 517 | Editor / Tap / Similarity checker | Correct* | Same. Not an SC-200 topic; not verified on Learn |
| 518 | Arc install script → Connected Machine agent → Azure Monitor agent | Correct* | Same |
| 519 | Filter by alert title → Take action → Trigger automated response | Correct* | Same |
| 520 | Logs blade / Hunting blade | Correct*† | Same (bookmark created from Logs, added to an incident from Hunting) |
| 521 | Add Sentinel → Syslog connector → install Log Analytics agent for Linux | Correct*† | Legacy; AMA with DCR is current |
| 522 | User1 / User3 | Correct* | Same. Learn: Security Admin can enable plans; Contributor can apply recommendations. User3 (Contributor) could also enable plans |
| 523 | Enable enhanced security; copy renamed exe; run | Needs verification† | Same concern as Q504 |
| 524 | WEF on AD DS → Windows Forwarded Events connector → enable UEBA | Correct* | Same |
| 525 | User1 Sentinel Responder / User2 Sentinel Contributor | Correct | Same (Learn RBAC mapping) |

**Counts:** Correct 29, Partially correct 0, Ambiguous 0, Incorrect 2 (Q501, Q512), Needs verification 4 (Q504, Q505, Q516, Q523). Total 35.

## Findings

- **Q501 vs Q510:** same scenario; Q510's key is valid KQL, Q501's is not.
- **Q512 vs Q527:** same stem; keys differ for the first task (Subscription Contributor vs Security Admin). Learn supports Security Admin.
- **Legacy content:** Q504, 505, 506, 513, 521, 523 describe retired tooling (Security Center alert test file, GCP SCC connector, Log Analytics agent). Recommend replacing with current Defender for Cloud and AMA flows.
- **Q500:** scenario depends on Defender for Endpoint AIR, which Learn says changes on Sep 1, 2026.
- **Q495:** Learn's private-channel storage description is inconsistent across pages.
- **Terminology:** Azure Sentinel, Cloud App Security, Security Center, Azure Defender, TVM.

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| Event Hub continuous export via policy | Set up continuous export with Azure Policy | https://learn.microsoft.com/azure/defender-for-cloud/continuous-export-azure-policy |
| Streaming to syslog | Stream alerts to monitoring solutions | https://learn.microsoft.com/azure/defender-for-cloud/export-to-siem |
| Root-scope policy | Prepare Azure resources for exporting to Splunk and QRadar | https://learn.microsoft.com/azure/defender-for-cloud/export-to-splunk-or-qradar |
| Teams eDiscovery locations | Finding content in Microsoft Teams in eDiscovery | https://learn.microsoft.com/purview/edisc-search-teams |
| Private channel compliance copies | IT Admins - Private channels in Microsoft Teams | https://learn.microsoft.com/microsoftteams/private-channels |
| Shared channel storage | Shared channels in Microsoft Teams | https://learn.microsoft.com/microsoftteams/shared-channels |
| UEBA behaviors tables and join | Translate raw security logs to behavioral insights using UEBA behaviors in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/entity-behaviors-layer |
| Investigation states | Details and results of an automated investigation | https://learn.microsoft.com/defender-xdr/m365d-autoir-results |
| Approve in Action center / AIR change | View and manage actions in the Action center | https://learn.microsoft.com/defender-xdr/m365d-autoir-actions |
| Sentinel MCP guest tenant header | Microsoft Sentinel MCP tool collection best practices and troubleshooting | https://learn.microsoft.com/azure/sentinel/datalake/troubleshoot-sentinel-mcp |
| Alert validation / sample alerts | Validate alerts in Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/alert-validation |
| Defender for Cloud roles | User roles and permissions | https://learn.microsoft.com/azure/defender-for-cloud/permissions |
| Sentinel RBAC mapping | Map existing RBAC permissions to Microsoft Defender unified RBAC permissions | https://learn.microsoft.com/defender-xdr/compare-rbac-roles |

## Not re-fetched / not found
Q491–Q493 (KQL columns and keyword properties), Q499 (prompt-suffix form), Q502–Q503, Q506–Q511, Q513, Q515, Q517–Q522, Q524 (legacy or portal-flow questions, sequence order not verified against current pages). Not found: the `ASC_AlertTest` method (Q504, Q523), legacy GCP SCC onboarding (Q505), role for enabling automatic provisioning (Q516).

## Corrected key changes (this batch)
- **Q501:** use the Q510 sequence (DeviceLogonEvents; where DeviceName in; ActionType == "LogonFailed"; summarize).
- **Q512:** first task → Security Admin (second stays Resource Group Owner).
- Review: Q494 (stem), Q516, Q504/523, Q505.
- Stems needing rewrite (added): Q494, Q496, Q500 (AIR date), Q501, Q504, Q505, Q506, Q523.
- Unconfirmed keys (added): Q504, Q505, Q516, Q523.

## Running ledger (through Q525)

| Batch | Range | C | P | A | I | NV |
|---|---|---|---|---|---|---|
| 1–15 | Q001–490 | 406 | 8 | 41 | 14 | 21 |
| 16 | Q491–525 | 29 | 0 | 0 | 2 | 4 |
| **Total** | **525** | **435** | **8** | **41** | **16** | **25** |

Next batch: Q526–538 (final).
