# SC-200 Q&A Review – Batch 17 (Q526–Q538, final)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. All 13 items are DRAG DROP; answers read from page images. `*` = partly unverified, `†` = caveat.

## Results

| Q | Supplied answer | Assessment | Recommended |
|---|---|---|---|
| 526 | Connect-IPPSSession → New-ComplianceSearch → Start-ComplianceSearch | Correct*† | Same. Classic Content Search / Security & Compliance PowerShell is legacy; current guidance is eDiscovery (new experience) in Purview. Cmdlet sequence not re-fetched |
| 527 | Enable/disable plans: Security Admin; Apply recommendations: Resource Group Owner | Correct | Same. Learn: Security Admin can enable/disable plans; apply (Fix) needs Contributor or Owner (resource group or higher). Least privilege met |
| 528 | Call all ProcessCreate parsers: vimProcessCreate; Standardize to Process schema: imProcessCreate | **Incorrect** | Call all → **imProcessCreate** (workspace unifying parser, which calls source-specific parsers); Standardize fields → **vimProcessCreate** (the new source-specific parser does the normalization). `_Im_ProcessCreate` is built-in and not editable. Key looks swapped; explanation also reversed |
| 529 | View entity data: BehaviorAnalytics; Assess rule quality: Anomalies | Correct* | Same. `BehaviorAnalytics` holds enriched entity behavior; `Anomalies` holds detected anomalies. `IdentityInfo` is the entity-profile table but is not offered |
| 530 | Logic app with recommendation trigger → configure workflow automation → configure trigger condition | Correct*† | Same order is plausible (other orders may also work). Learn: workflow automation triggers on alerts, recommendations, regulatory compliance changes. "Microsoft Secure Score action" wording is loose |
| 531 | Navigate to device page → collect investigation package → Action center invoke action → extract ZIP | Correct* | Same. Learn also documents live response (`processes` command); alternative path, but package route fits "minimize effort" |
| 532 | Install Entra ID solution (Content hub) → Workbooks, View Template → Save | Correct | Same |
| 533 | Assign device tag → Advanced features, Deception On → create advanced lure | Correct* | Same. Learn search did not return the Deception page; not verified. Distractors (Honeytoken accounts, device group) fit Identities and a different scope |
| 534 | Select Logs → Search job mode On → KQL + Search job → new table name → Run a search job | Correct*† | Same order. Current Learn UI is Logs → Run → "Run as Search job" (or ellipsis → Search job) → time range → name → Run. Results table needs `_SRCH` suffix |
| 535 | Run two search jobs → query Log Analytics tables → delete `_SRCH` tables | Correct | Same. Learn: search jobs are single-table and don't support join; results go to an Analytics table |
| 536 | Create session (standalone portal) → enter four prompts → select prompts → create promptbook | Correct* | Same (not re-fetched) |
| 537 | Advanced features → upload Script1.ps1 to library → `library` command | Ambiguous† | Steps 1–2 supported (script must be in the library; unsigned scripts need the Advanced features setting). Step 3 should be the **`run`** command: Learn says `library` only lists library files and `putfile` copies a file to the device. No `run` option is offered; explanation is inaccurate |
| 538 | Advanced hunting → Query in builder → data domain and filter | Correct | Same. Learn: query builder (guided mode) needs no KQL; choose domain, then filters |

**Counts:** Correct 11, Partially correct 0, Ambiguous 1 (Q537), Incorrect 1 (Q528), Needs verification 0. Total 13.

## Findings
- **Q528:** key and explanation assign the two parsers to the wrong requirements.
- **Q537:** third option does not match the documented command; stem should state whether live response and unsigned scripts are already enabled.
- **Q516 (Batch 16 follow-up):** this batch's Learn role table shows Security Admin can assign initiatives, edit security policy and enable plans, so User1 → Security administrator is more likely than Owner. Contributor (subscription) can view alerts, apply recommendations and dismiss alerts, so User2 → Contributor stands. Auto-provisioning permission still not explicit. Treat Q516 as probably incorrect.
- **Q527 vs Q512:** now consistent; Security Admin is the supported least-privilege role for enabling Defender plans.
- **Legacy:** Q526 (classic Content Search), Q534 (Search job mode toggle).

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| ASIM unifying vs source-specific parsers | The Advanced Security Information Model (ASIM) parsers | https://learn.microsoft.com/azure/sentinel/normalization-parsers-overview |
| Workspace unifying parsers (imProcessCreate) | Advanced Security Information Model (ASIM) workspace deployed parsers | https://learn.microsoft.com/azure/sentinel/normalization-about-workspace-parsers |
| Custom parsers added to unifying parsers | Manage Advanced Security Information Model (ASIM) parsers | https://learn.microsoft.com/azure/sentinel/normalization-manage-parsers |
| UEBA tables | Advanced threat detection with User and Entity Behavior Analytics (UEBA) in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/identify-threats-with-entity-behavior-analytics |
| Defender for Cloud roles | User roles and permissions | https://learn.microsoft.com/azure/defender-for-cloud/permissions |
| Workflow automation triggers | Automate remediation responses in Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/workflow-automations |
| Search jobs | Run search jobs in Azure Monitor | https://learn.microsoft.com/azure/azure-monitor/logs/search-jobs |
| Search job vs join / auxiliary | Compare KQL jobs, summary rules, and search jobs in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/datalake/kql-jobs-summary-rules-search-jobs |
| Live response commands and library | Investigate entities on devices using live response | https://learn.microsoft.com/defender-endpoint/live-response |
| Library management | Manage the live response file library in Microsoft Defender for Endpoint | https://learn.microsoft.com/defender-endpoint/configure-libraries-live-response |
| Advanced features | Configure advanced features in Defender for Endpoint | https://learn.microsoft.com/defender-endpoint/advanced-features |
| Guided hunting | Build hunting queries using guided mode in Microsoft Defender | https://learn.microsoft.com/defender-xdr/advanced-hunting-query-builder |

## Not re-fetched / not found
Q526 (cmdlet sequence), Q529 (Anomalies for rule quality), Q531 (package contents), Q532, Q536 (promptbook steps). Not found: Defender XDR Deception / lure documentation (Q533).

## Corrected key changes (this batch)
- **Q528:** Call all → imProcessCreate; Standardize → vimProcessCreate.
- **Q537:** third step should be `run` (not offered); mark stem for revision.
- **Q516:** User1 → Security administrator (probable; carried from Batch 16 note).
- Stems needing rewrite (added): Q528, Q537.
- Unconfirmed keys (added): Q533.

## Running ledger (final)

| Batch | Range | C | P | A | I | NV |
|---|---|---|---|---|---|---|
| 1–16 | Q001–525 | 435 | 8 | 41 | 16 | 25 |
| 17 | Q526–538 | 11 | 0 | 1 | 1 | 0 |
| **Total** | **538** | **446** | **8** | **42** | **17** | **25** |
