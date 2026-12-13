# SC-200 Q&A Review – Batch 12 (Q351–Q385)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. All 35 items are HOTSPOT; answers and exhibits were read from page images. `*` = partly unverified, `†` = conceptual / retired-terminology caveat.

## Results

| Q | Supplied answer | Assessment | Recommended |
|---|---|---|---|
| 351 | EmailEvents / IdentityLogonEvents / top 20 | Correct† | Same. Stem uses `MalwareFilterVerdict`, replaced by `ThreatTypes` in Feb 2021 |
| 352 | SHA256 / SHA256 | Correct† | Same. Learn notes EmailAttachmentInfo `SHA256` is often unpopulated |
| 353 | Activity policy / IP address tag | Correct† | Same (botnet = Risky IP tag). Uses "Cloud App Security" |
| 354 | 1 / workspace | Correct* | Same. Case-study facts not in the item; `workspace()` for cross-workspace is documented |
| 355 | Office 365 / Syslog | Correct† | Same (Syslog via AMA is the current mechanism) |
| 356 | Azure Resource / Resource Id | Correct* | Same. Suppression rules support entity conditions |
| 357 | DeployIfNotExists / Logic Apps "alert created or triggered" | Correct† | Same. Trigger now named "When a Defender for Cloud Alert is created or triggered"; legacy "response to alert" trigger no longer opens logic apps |
| 358 | summarize / arg_max | Correct† | Same. Stem has typo `LasModifiedTime` |
| 359 | Yes / No / No | Correct† | Same. Called a "SQL query"; it is KQL. Uses legacy `*CustomEntity` columns |
| 360 | join / project | Correct | Same |
| 361 | Live Response / No automated response group | Ambiguous | Live response is right. Device-group automation level is doubtful: Learn notes a device group with no remediation level must be given at least the minimum level for live response API use |
| 362 | AzureActivity / autocluster() | Ambiguous | Table and autocluster are plausible, but the query as shown has no `ResourceIdCount > 1` filter, so it does not exclude single-account users |
| 363 | `_Im_Dns` / `(starttime=ago(1d), responsecodename='NXDOMAIN')` | Correct | Same (matches Learn example) |
| 364 | AzureActivity / extend | Correct† | Same (legacy `AccountCustomEntity`; entity mapping now in rule settings) |
| 365 | Yes / No / No | Correct† | Duplicate of Q359 (consistent) |
| 366 | PAYG / 90 days | Correct | Same (commitment tiers start at 100 GB/day) |
| 367 | Event hub / Azure Policy at root management group | Correct | Same |
| 368 | No / No / Yes | Ambiguous | Query joins Entra `AuditLogs` to `AzureActivity` "Create role assignment" (Azure RBAC). Entra role assignments are not logged there. Key's "Yes" for User5 is unsupported; lean No/No/No |
| 369 | getschema / invoke | Correct | Same (`<parser> \| getschema \| invoke ASimSchemaTester('<schema>')`) |
| 370 | join kind=inner / IdentityInfo | Correct | Same (matches Learn UEBA example) |
| 371 | imAuthentication / SrcGeoCountry | Correct | Same |
| 372 | Managed identity / Sentinel Responder | Partially correct | Managed identity right. Role: Learn says Reader if the playbook only receives incidents; Responder only if it updates incidents. Least privilege points to Reader |
| 373 | render / bin | Correct | Same |
| 374 | Log Analytics agent / Log Analytics workspace settings | Ambiguous† | Retired MMA custom-logs model. Current: Azure Connected Machine agent (Arc) + AMA, configured via the Custom Logs via AMA data connector (DCR) |
| 375 | Investigate / Comments | Correct* | Same. Investigation graph is opened with Investigate; Comments tab records analyst notes |
| 376 | `where Timestamp > ago(1h)` / `join kind=inner (DeviceFileEvents \| where Timestamp > ago(1h)) on SHA256` | Correct† | Same. Stem filters `Subject`, which is not a column of EmailAttachmentInfo (it is in EmailEvents) |
| 377 | Microsoft.Security/automations / triggers | Correct | Same |
| 378 | Management project + custom role / GCP Cloud Shell script | Correct* | Same. Learn: gcloud script run in GCP; org onboarding enables APIs on the management project |
| 379 | Recommendation trigger / Recommendations | Correct† | Duplicate of Q346 (consistent). "Security Center" wording |
| 380 | BehaviorAnalytics / AuditLogs | Correct | Same |
| 381 | Responder / Directory readers | Correct | Same (guest users assigning incidents need Directory Readers) |
| 382 | Security administrator / Sentinel Contributor | Correct | Same (Learn also lists Log Analytics Contributor, not offered) |
| 383 | inner / IdentityInfo | Correct | Same as Q370 |
| 384 | AzureActivity / extend | Correct† | Duplicate of Q364 (consistent) |
| 385 | join / make-series | Correct | Same |

**Counts:** Correct 30, Partially correct 1 (Q372), Ambiguous 4 (Q361, Q362, Q368, Q374), Incorrect 0, Needs verification 0. Total 35.

## Findings

- **Q372:** Learn's permissions table is explicit: Reader for playbooks that only receive incidents, Responder for update/comment actions. The explanation's "create and update incidents" does not match the stem.
- **Q368:** schema mismatch (Entra vs Azure RBAC). The three statements cannot be derived from the query as written; the item likely derives from a variant that joined two `AuditLogs` operations.
- **Q362:** the displayed query ends at the summarize. A `where ResourceIdCount > 1` step is needed to meet the stated requirement.
- **Q374:** MMA/Log Analytics agent is retired; the key reflects the old custom-logs workflow. Treat as outdated.
- **Q361:** second dropdown unreliable. Rewrite the stem or confirm against the Defender for Endpoint RBAC/device-group pages.
- **Q351:** retired column `MalwareFilterVerdict`. The table choices still work.
- **Q376:** `Subject` is not in EmailAttachmentInfo, so the displayed query would not run.
- **Duplicates, consistent:** Q346/Q379, Q359/Q365, Q364/Q384, Q370/Q383, Q350/Q377 (and Q349 vs Q350 family).
- **Terminology to modernize:** Cloud App Security (Q353), Security Center (Q357, Q379), Azure AD (Q381, Q382), Azure Sentinel (older stems), Log Analytics agent (Q374).

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| Retired email columns | Advanced hunting schema - Naming changes | https://learn.microsoft.com/defender-xdr/advanced-hunting-schema-changes |
| Email tables | EmailAttachmentInfo / EmailEvents | https://learn.microsoft.com/defender-xdr/advanced-hunting-emailattachmentinfo-table |
| IP tags / botnet | Work with IP ranges and tags | https://learn.microsoft.com/defender-cloud-apps/ip-tags |
| Suppression rules | Suppress alerts from Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/alerts-suppression-rules |
| Workflow automation | Automate remediation responses in Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/workflow-automations |
| Continuous export at scale | Set up continuous export with Azure Policy | https://learn.microsoft.com/azure/defender-for-cloud/continuous-export-azure-policy |
| Syslog export | Stream alerts to monitoring solutions | https://learn.microsoft.com/azure/defender-for-cloud/export-to-siem |
| Live response | Investigate entities on devices using live response | https://learn.microsoft.com/defender-endpoint/live-response |
| Live response API limits | Run live response commands on a device | https://learn.microsoft.com/defender-endpoint/api/run-live-response |
| ASIM unifying parser | Using the Advanced Security Information Model (ASIM) | https://learn.microsoft.com/azure/sentinel/normalization-about-parsers |
| ASIM DNS parameters | ASIM DNS normalization schema reference | https://learn.microsoft.com/azure/sentinel/normalization-schema-dns |
| ASIM schema test | Develop ASIM parsers | https://learn.microsoft.com/azure/sentinel/isv/normalization-develop-parsers |
| Retention / pricing | Plan costs and understand Microsoft Sentinel pricing and billing | https://learn.microsoft.com/azure/sentinel/billing |
| Playbook identity and roles | Authenticate playbooks to Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/automation/authenticate-playbooks-to-sentinel |
| Custom logs (current) | Collect logs from text files with the Azure Monitor Agent and ingest to Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/connect-custom-logs-ama |
| Azure RBAC log operations | View activity logs for Azure RBAC changes | https://learn.microsoft.com/azure/role-based-access-control/change-history-report |
| Entra role audit | Security operations for privileged accounts in Microsoft Entra ID | https://learn.microsoft.com/entra/architecture/security-operations-privileged-accounts |
| UEBA + IdentityInfo join | Tutorial: Investigate incidents with UEBA data | https://learn.microsoft.com/azure/sentinel/investigate-with-ueba |
| UEBA enablement roles | Enable User and Entity Behavior Analytics (UEBA) in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/enable-entity-behavior-analytics |
| Guest user incident roles | Navigate, triage, and manage Microsoft Sentinel incidents in the Azure portal | https://learn.microsoft.com/azure/sentinel/incident-navigate-triage |
| Investigation graph | Investigate Microsoft Sentinel incidents in depth in the Azure portal | https://learn.microsoft.com/azure/sentinel/investigate-incidents |
| GCP connector | Connect your GCP project to Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/quickstart-onboard-gcp |
| ARM automation resource | Quickstart: Create an automatic response to a specific security alert using an ARM template or Bicep | https://learn.microsoft.com/azure/defender-for-cloud/quickstart-automation-alert |

## Not re-fetched
Q354 (Contoso/Fabrikam case study not in the item), Q358/Q380/Q385 (workbook/KQL patterns checked by operator semantics, not by a dedicated page), Q371 (`imAuthentication` field names checked against the schema page excerpt only). Q375 "Comments" choice is inferred from the legacy investigation page.

## Corrected key changes (this batch)
- Q372: second selection Responder → Reader (Learn: Reader when the playbook only receives incidents).
- Q368: lean No / No / No (Ambiguous).
- Q374: recommend Azure Connected Machine agent + Data connectors page (Custom Logs via AMA); key is outdated.
- Q361, Q362: keys unreliable / need stem fixes.

## Running ledger (through Q385)

| Batch | Range | C | P | A | I | NV |
|---|---|---|---|---|---|---|
| 1 | Q001–008 | 7 | 0 | 1 | 0 | 0 |
| 2 | – | 26 | 3 | 3 | 2 | 0 |
| 3 | – | 30 | 0 | 1 | 0 | 2 |
| 4 | – | 30 | 0 | 2 | 1 | 0 |
| 5 | – | 24 | 0 | 4 | 2 | 4 |
| 6 | – | 23 | 2 | 3 | 1 | 5 |
| 7 | – | 24 | 0 | 3 | 3 | 4 |
| 8 | – | 27 | 0 | 5 | 2 | 1 |
| 9 | – | 33 | 1 | 1 | 0 | 0 |
| 10 | Q281–315 | 34 | 0 | 1 | 0 | 0 |
| 11 | Q316–350 | 30 | 0 | 3 | 1 | 1 |
| 12 | Q351–385 | 30 | 1 | 4 | 0 | 0 |
| **Total** | **385** | **318** | **7** | **31** | **12** | **17** |

Next batch: Q386–420.
