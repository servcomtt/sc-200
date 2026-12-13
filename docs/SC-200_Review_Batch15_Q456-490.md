# SC-200 Q&A Review – Batch 15 (Q456–Q490)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. All 35 items are HOTSPOT; answers read from page images. `*` = partly unverified, `†` = caveat (stem defect, wording or date).

## Results

| Q | Supplied answer | Assessment | Recommended |
|---|---|---|---|
| 456 | System-assigned managed identity / Key Vault Secrets User | Correct* | Same (identity lifecycle tied to the Automation account; least-privilege secret read role; role definitions not re-fetched) |
| 457 | Grid / Thresholds | Correct* | Same (workbook grid column renderer; not re-fetched) |
| 458 | (ingestion_delay + rule_look_back) / (rule_look_back) | Correct | Same. Matches Learn's ingestion-delay pattern: `TimeGenerated >= ago(delay + lookback)` then `ingestion_time() > ago(lookback)` |
| 459 | Logs (Analytics) / Microsoft Sentinel | **Incorrect** | Logs (Analytics) / **Log Analytics**. Learn's Sentinel workbook steps: Data source = Logs, Resource type = Log Analytics, then pick workspace(s) |
| 460 | "204" / RequestUri | Correct* | Same (POST adding a role member returns 204; `split(RequestUri,"/")[-3]`) |
| 461 | innerunique / SHA256 | Correct* | Same. "Opened" is not strictly shown by DeviceFileEvents; join logic is plausible |
| 462 | 30 days / 2 years | Correct | Same (interactive 30 days minimum, total retention maximum offered is 2 years; Learn allows up to 12 years but option list stops at 2) |
| 463 | datatable / isfuzzy=true | Correct* | Same (`union isfuzzy=true` tolerates a missing table) |
| 464 | Live Response in Advanced features / Device groups | Correct | Same (automation level is set per device group) |
| 465 | Device1: Group2 only / Device2: Group1 only | Correct | Same. Learn: a device is added only to the highest-ranked matching group |
| 466 | Microsoft-CommonSecurityLog / facilityNames: [ | Correct | Same |
| 467 | Content hub / Data connectors | Correct | Same |
| 468 | Subscription picker / Allow multiple selections | Correct* | Same. Subscription picker is a documented parameter type; "All" special selection is available with multi-select |
| 469 | Sentinel Contributor and Logic App Contributor / Resource group | Correct* | Same |
| 470 | 2 years / 12 years | Correct | Same. Learn: analytics retention up to 2 years, total retention up to 12 years |
| 471 | Windows Forwarded Events connector / Windows Event Forwarding | Correct* | Same |
| 472 | 1440 / 15m | Correct* | Same (delay must exceed 10-minute ingestion lateness) |
| 473 | SentinelBehaviorInfo / AdditionalFields | Correct | Same. Learn: workbooks and workspace artifacts use `SentinelBehaviorInfo`; `AdditionalFields` holds `SupportingEvidence` for raw-log drill-down |
| 474 | RG1: Sentinel Responder / RG2: Sentinel Playbook Operator | Correct | Same |
| 475 | REST API calls / Logs Ingestion API | Correct* | Same. Learn documents Auxiliary table creation via REST, CLI, PowerShell, Bicep and ARM, with a DCR for Logs Ingestion API |
| 476 | File1.exe only / Device1 and Device2 only | Correct | Same. Deep analysis supports PE files only; Windows 10/11 and Server 2012 R2+ |
| 477 | v1.0/security/alerts_v2 / $select=id,title,severity,createdDateTime | Correct | Same |
| 478 | Audit Reader / SendAs | Correct | Same. Learn: Audit Reader grants View-Only Audit Logs; `SendAs` is audited for delegates |
| 479 | alerts_v2 / $filter=createdDateTime ge {DATE-3days} | Correct* | Same. Filtering to MDI and MDE sources is not offered by the options |
| 480 | No / Yes / No | Correct* | Same (app-only call: ServicePrincipalId set, no UserId) |
| 481 | User1 Responder / User2 Contributor | Correct | Same |
| 482 | Assets / Alerts | Correct* | Same. Learn: Assets lists devices; Alerts lists alerts chronologically. The Activities tab is a timeline of actions, so "timeline" is ambiguous |
| 483 | Security Administrator / Microsoft Sentinel Contributor | Correct | Same. Learn: enabling UEBA behaviors needs at least Security Administrator plus Sentinel Contributor |
| 484 | make-series / default=0 on TimeGenerated step 1d | Correct | Same |
| 485 | MicrosoftGraphActivityLogs / GET (`!=`) | Correct* | Same |
| 486 | let / split | Correct | Same |
| 487 | matches / RequestUri | Ambiguous† | Stem defect. The join is on the **deleted** user's ID, so AccountDisplayName/AccountUPN describe the deleted user, not the initiator. Initiator would be `UserId`/`AppId`. Key explanation is inaccurate |
| 488 | now() - delay / endTime - lookback | Correct | Same |
| 489 | ServiceSource / == | Correct | Same. Learn: `ServiceSource == "Microsoft Sentinel"` filters UEBA behaviors |
| 490 | >= ago(24h) / asc | Correct*† | Same. `DeviceCount` is never defined in the shown query |

**Counts:** Correct 33, Partially correct 0, Ambiguous 1 (Q487), Incorrect 1 (Q459), Needs verification 0. Total 35.

## Findings

- **Q459:** key marks Resource type as Microsoft Sentinel; Learn explicitly says Log Analytics.
- **Q487:** stem asks for initiating users but the query projects the deleted user's attributes; needs `UserId`/`AppId` in the answer area.
- **Q490:** query references an undefined `DeviceCount` column (stem defect).
- **Q462/Q470:** consistent with Learn (2-year analytics maximum, 12-year total).
- **Terminology:** Sentinel workbook paths now start in the Defender portal; Azure portal retires Mar 31 2027.

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| Tiers and retention | Manage tables, tiers, and retention in Sentinel | https://learn.microsoft.com/azure/sentinel/manage-table-tiers-retention |
| Table plans | Azure Monitor Logs overview | https://learn.microsoft.com/azure/azure-monitor/logs/data-platform-logs |
| Auxiliary table creation | Add or delete tables and columns in Azure Monitor Logs | https://learn.microsoft.com/azure/azure-monitor/logs/create-custom-table |
| Deep analysis (PE only) | Take response actions on a file | https://learn.microsoft.com/defender-endpoint/respond-file-alerts |
| UEBA enable roles | Enable User and Entity Behavior Analytics (UEBA) in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/enable-entity-behavior-analytics |
| UEBA behaviors tables | Translate raw security logs to behavioral insights using UEBA behaviors in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/entity-behaviors-layer |
| Behavior anomalies | Investigate anomalies on UEBA behaviors in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/ueba-anomalies-on-behaviors |
| Device group ranking | Create and manage device groups in Microsoft Defender for Endpoint | https://learn.microsoft.com/defender-endpoint/machine-groups |
| Sentinel workbook resource type | Visualize and monitor your data by using workbooks in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/monitor-your-data |
| Workbook parameters | Workbook parameters | https://learn.microsoft.com/azure/azure-monitor/visualize/workbooks-parameters |
| Dropdown multi-select / All | Workbook dropdown parameters | https://learn.microsoft.com/azure/azure-monitor/visualize/workbooks-dropdowns |
| Ingestion-delay query pattern | Audit Microsoft Sentinel queries and activities | https://learn.microsoft.com/azure/sentinel/audit-sentinel-data |
| Summary rule timing | Aggregate data in a Log Analytics workspace by using summary rules | https://learn.microsoft.com/azure/azure-monitor/logs/summary-rules |
| Graph alerts_v2 filter | Create custom Microsoft Defender XDR reports using Microsoft Graph security API and Power BI | https://learn.microsoft.com/defender-xdr/custom-reports-powerbi |
| Mailbox audit actions | Manage mailbox auditing | https://learn.microsoft.com/purview/audit-mailboxes |
| Audit roles | Get started with auditing solutions | https://learn.microsoft.com/purview/audit-get-started |
| Incident Assets / Alerts / Activities | Investigate incidents in the Microsoft Defender portal (legacy) | https://learn.microsoft.com/defender-xdr/investigate-incidents |
| Sentinel Responder / Playbook Operator mapping | Map existing RBAC permissions to Microsoft Defender unified RBAC permissions | https://learn.microsoft.com/defender-xdr/compare-rbac-roles |

## Not re-fetched / not found
Q456 (Key Vault built-in roles), Q457 (grid thresholds renderer), Q460 (role-assignment URI/204 semantics), Q461 (DeviceFileEvents "open" semantics), Q463–Q464 (union isfuzzy, Live Response setting names), Q466 (DCR syslog fields), Q468–Q469 (subscription picker "All" option, role scope), Q471 (WEF connector detail), Q474, Q480, Q484–Q486, Q488, Q490.

## Corrected key changes (this batch)
- **Q459:** Resource type → Log Analytics.
- Review: Q487 (stem), Q490 (undefined column).
- Stems needing rewrite (added): Q487, Q490.

## Running ledger (through Q490)

| Batch | Range | C | P | A | I | NV |
|---|---|---|---|---|---|---|
| 1–14 | Q001–455 | 373 | 8 | 40 | 13 | 21 |
| 15 | Q456–490 | 33 | 0 | 1 | 1 | 0 |
| **Total** | **490** | **406** | **8** | **41** | **14** | **21** |

Next batch: Q491–525.
