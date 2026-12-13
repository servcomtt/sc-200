# SC-200 Q&A Review – Batch 13 (Q386–Q420)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. All 35 items are HOTSPOT; answers and exhibits were read from page images. `*` = partly unverified, `†` = conceptual / retired-terminology / stem-defect caveat.

## Results

| Q | Supplied answer | Assessment | Recommended |
|---|---|---|---|
| 386 | IdentityLogonEvents / union | Correct† | Same ("Azure AD" wording) |
| 387 | IdentityQueryEvents / isnotempty | Correct† | Same ("Azure AD" wording) |
| 388 | No / Yes / No | Partially correct | No / Yes / **Yes**. Learn: Quarantine file works on `SHA1`, `InitiatingProcessSHA1`, `SHA256` or `InitiatingProcessSHA256`. Key explanation ("require SHA1") is outdated |
| 389 | IdentityInfo / IdentityLogonEvents | Correct* | Same. "Interactive" logon filter not shown in the item |
| 390 | Share file, folder, or site / MicrosoftTeams / OneDrive | Ambiguous | Activity and workload OK. Record type: Learn lists `OneDrive` for OneDrive for Business and `MicrosoftTeams` for Teams activity; sharing of a OneDrive file is a OneDrive/SharePoint sharing event. Lean OneDrive |
| 391 | Add an environment / Configure OAuth | Correct† | Same. Learn: Authorize, and "Third-party application access via OAuth" must be On. Secret detection now relies on GitHub Advanced Security for Azure DevOps |
| 392 | MDI sensors / Security Events | Correct* | Same. Learn: on-prem AD sync needs MDI sensor on DCs; Security Events is a listed UEBA source |
| 393 | summarize / bin | Correct | Same |
| 394 | Diagnostic settings / remediation task | Correct | Same (Policy wizard + "Create a remediation task") |
| 395 | Exchange mailboxes / Kind | Correct† | Same. Classic Content Search retired Aug 31, 2025; use new eDiscovery |
| 396 | MSCA extension / Steps | Incorrect* | Install **Microsoft Security DevOps** extension, Steps. MSCA is not the extension Learn documents for Defender for Cloud. Note: MSDO secrets scanning (CredScan) deprecated Sep 20, 2023 → GitHub Advanced Security for Azure DevOps |
| 397 | Investigate / Comments | Correct* | Same (duplicate of Q375) |
| 398 | inputs: / categories: | Correct† | Same syntax, but CredScan secrets scanning in MSDO is deprecated |
| 399 | Yes / No / No | Correct | Same |
| 400 | Isolate / Contain | Correct | Same (Learn: containment is for unmanaged devices) |
| 401 | VM extension / AMA + extension | Correct* | Same (not re-fetched) |
| 402 | Defender CSPM / Tagging | Correct | Same |
| 403 | Audit Reader / Data Investigator | Correct* | Same (role-group docs not re-fetched) |
| 404 | Template Analyzer / Terrascan | Correct* | Same (not re-fetched) |
| 405 | Live Response for Servers / Automation level | Correct* | Same. Device-group automation level cannot be "No automated response" for live response (see Q361) |
| 406 | FilterXPath expression | Correct | Same |
| 407 | Tasks / Automated response | Correct* | Same (tasks via automation rules or playbooks) |
| 408 | MicrosoftGraphActivityLogs / parse_url(RequestUri).Path | Correct† | Same. Stem says "Azure resources" but the query analyses Graph requests |
| 409 | remediate / analyze | Correct | Same (Learn command table) |
| 410 | Entities / Action type | Needs verification | Detection-event timeline fields not found on Learn |
| 411 | putfile / & | Correct* | Same. Learn: library limit 250 MB; `&` backgrounds long commands |
| 412 | Network connections / Prefetch files | Correct | Same |
| 413 | MpCmdRun.exe / -Restore | Correct | Same |
| 414 | jobs / fg | Correct | Same (Learn: `fg` takes a command ID from `jobs`) |
| 415 | No / Yes / Yes | Ambiguous | S1 No is sound. S2 uses lowercase `and` (KeyQL operators must be uppercase). S3 uses `..` on a text property (range supports DateTime/number only). Rewrite queries |
| 416 | imAuthentication / targetusername_has | Correct | Same |
| 417 | RequestUri / "GET" | Correct | Same |
| 418 | `"{Operations:label}" == "All" or Operation in ({Operations})` / `where SiteUrl != ""` | Correct† | Same. Bank text has typos (`:lable`, "AH") |
| 419 | bin / TimeGenerated | Ambiguous | Query bins at `7d` (weekly), but stem asks for count by day; no option fixes it. Fix stem to `1d` |
| 420 | join / inner | Correct | Same |

**Counts:** Correct 29, Partially correct 1 (Q388), Ambiguous 3 (Q390, Q415, Q419), Incorrect 1 (Q396), Needs verification 1 (Q410). Total 35.

## Findings

- **Q388:** Learn's custom-detection page lists SHA256 for Quarantine file; the key's third answer is wrong. Statement 1 is right because `NetworkMessageId` and `RecipientEmailAddress` must both be in the output; `NetworkMessageId` is missing.
- **Q396/Q398:** the MSDO secrets tool is deprecated; refresh both items for GitHub Advanced Security for Azure DevOps.
- **Q415:** KeyQL operators are case-sensitive (uppercase); `..` is not defined for text. Intended meaning matches the key, literal syntax does not.
- **Q419:** stem/answer mismatch (daily vs `7d`).
- **Q399:** consistent with Learn: Basic-plan tables are not supported for analytics rules; interactive retention, not total retention, limits queryable range.
- **Duplicates, consistent:** Q375/Q397 (Investigate/Comments), Q386/Q350-family (IdentityLogonEvents union).
- **Terminology to modernize:** Azure AD (Q386, Q387, Q392), Content Search (Q395), CredScan/MSDO secrets (Q396, Q398).

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| Custom detection actions | Create and manage custom detection rules | https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| MSDO extension | Configure the Microsoft Security DevOps Azure DevOps extension | https://learn.microsoft.com/azure/defender-for-cloud/configure-azure-devops-extension |
| Secrets scanning | Protect code repository secrets | https://learn.microsoft.com/azure/defender-for-cloud/secrets-scanning-code |
| DevOps support matrix | Support and prerequisites: DevOps security | https://learn.microsoft.com/azure/defender-for-cloud/devops-support |
| ADO connector | Connect Azure DevOps environments to Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/quickstart-onboard-devops |
| Policy-managed connectors | Connect Microsoft Sentinel to other Microsoft services by using diagnostic settings-based connections | https://learn.microsoft.com/azure/sentinel/connect-services-diagnostic-setting-based |
| Table plans | Azure Monitor Logs overview | https://learn.microsoft.com/azure/azure-monitor/logs/data-platform-logs |
| Tiers and retention | Manage tables, tiers, and retention in Sentinel | https://learn.microsoft.com/azure/sentinel/manage-table-tiers-retention |
| Teams content location | Finding content in Microsoft Teams in eDiscovery | https://learn.microsoft.com/purview/edisc-search-teams |
| Mailbox KeyQL `kind` | Finding content in mailboxes in eDiscovery | https://learn.microsoft.com/purview/edisc-search-mailboxes |
| KeyQL syntax | Keyword Query Language (KeyQL) syntax reference | https://learn.microsoft.com/sharepoint/dev/general-development/keyword-query-language-kql-syntax-reference |
| Sharing audit activity | Audit log activities | https://learn.microsoft.com/purview/audit-log-activities |
| Audit record types | Microsoft services that support auditing | https://learn.microsoft.com/purview/audit-supported-services |
| Isolate vs contain | Take response actions on a device | https://learn.microsoft.com/defender-endpoint/respond-machine-alerts |
| Isolate API / unmanaged | Isolate machine API | https://learn.microsoft.com/defender-endpoint/api/isolate-machine |
| Live response commands | Investigate entities on devices using live response | https://learn.microsoft.com/defender-endpoint/live-response |
| Live response examples | Live response command examples | https://learn.microsoft.com/defender-endpoint/live-response-command-examples |
| UEBA + AD DS | Enable User and Entity Behavior Analytics (UEBA) in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/enable-entity-behavior-analytics |
| IdentityInfo / identity tables | Extend advanced hunting coverage with the right settings | https://learn.microsoft.com/defender-xdr/advanced-hunting-extend-data |

## Not re-fetched
Q401 (SQL IaaS extension/AMA), Q403 (Purview role groups), Q404 (Template Analyzer/Terrascan mapping), Q405 (Live Response for Servers setting), Q407 (tasks), Q410 (detection timeline fields), Q413 (MpCmdRun `-Restore`), Q416 (`imAuthentication` parameters), Q417–Q418, Q419–Q420 (KQL semantics checked by operator behaviour, not by page). Q396 "MSCA retired" is from general knowledge; Learn results here only document MSDO.

## Corrected key changes (this batch)
- Q388: third statement No → Yes.
- Q396: Install MSCA → Microsoft Security DevOps extension (secrets scanning deprecated).
- Q390: record type lean OneDrive (Ambiguous).
- Q415, Q419: stems need rewrite; keys unconfirmed.
- Stems needing rewrite (added): Q415, Q419.

## Running ledger (through Q420)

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
| 13 | Q386–420 | 29 | 1 | 3 | 1 | 1 |
| **Total** | **420** | **347** | **8** | **34** | **13** | **18** |

Next batch: Q421–455.
