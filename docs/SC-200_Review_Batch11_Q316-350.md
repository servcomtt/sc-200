# SC-200 Q&A Review – Batch 11 (Q316–Q350)

- Source: `SC-200_Q&A_16NOV2026.pdf` (third-party question bank, not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL or commands were executed. Hotspot answers and exhibits were read from page images. `*` = partly unverified, `†` = conceptual / outdated-terminology caveat.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 316 | BC | Correct* | BC (both commands set rule D4F940AB… to AuditMode; Add- appends, Set- overwrites) |
| 317 | BDE | Ambiguous† | Stem uses retired "suppression rule"; current model is alert tuning (Hide alert). Rewrite stem |
| 318 | AE | Correct | AE |
| 319 | CDE | Incorrect | ABE (same scenario as Q335; "new admin role" is not needed) |
| 320 | AD | Correct | AD |
| 321 | AB | Correct | AB |
| 322 | BC | Correct | BC (analytics rule for immediate alerting) |
| 323 | AD | Correct | AD |
| 324 | BE | Correct | BE |
| 325 | AD | Correct | AD |
| 326 | AC | Correct† | AC (uses retired "Security Center" names) |
| 327 | BD | Correct | BD |
| 328 | CE | Correct | CE |
| 329 | AD | Correct | AD |
| 330 | AB | Correct | AB (Corporate category for IP ranges) |
| 331 | BD | Correct | BD |
| 332 | CD | Correct | CD |
| 333 | CD | Correct | CD |
| 334 | BC | Correct* | BC (explanation imprecise: Learn pins a parser via a custom unifying parser + `ASim Disabled Parsers` watchlist, not by redeploying) |
| 335 | ABE | Correct* | ABE (tag device group, rank-1 group, tag machines) |
| 336 | AE | Ambiguous† | Stem relies on MMA-era auto-provisioning (deprecated); Common data collection level is the current concept |
| 337 | DE | Correct | DE |
| 338 | AE | Correct | AE |
| 339 | BC | Correct | BC (alert tuning: Hide, Resolve) |
| 340 | AC | Correct* | AC (Learn prerequisite is the Microsoft 365 connector) |
| 341 | AE | Correct* | AE (explanation's Security Operator claim not directly confirmed) |
| 342 | CD | Correct | CD |
| 343 | CF | Correct | CF |
| 344 | CD | Ambiguous | Same scenario as Q322 (BC). Learn favours an analytics rule for an immediate alert; livestream is a hunting aid. Key inconsistent |
| 345 | (hotspot) | Needs verification | Timeline for bookmarks supported; "hover shows running processes" not confirmed on Learn |
| 346 | Recommendation trigger / Recommendations | Correct | Same (manual trigger from a recommendation) |
| 347 | Yes / No / Yes | Correct† | Same (exhibit: Restrict network access 2 of 2 unhealthy; Secure management ports 1 of 2, +4 points). Legacy Security Center UI |
| 348 | join / project / project | Correct | Same |
| 349 | 0 alerts / 1 alert | Correct† | Same (one row per Caller vs threshold >2; all events grouped into one alert). Uses "Azure Sentinel" |
| 350 | Microsoft.Security / Microsoft.Logic | Correct† | Same (Microsoft.Security/automations; callback URI under Microsoft.Logic/workflows). Uses "Security Center" |

**Counts:** Correct 30, Partially correct 0, Ambiguous 3 (Q317, Q336, Q344), Incorrect 1 (Q319), Needs verification 1 (Q345). Total 35.

## Findings

- **Q319 vs Q335:** same device-group scenario, conflicting keys. Learn: rank 1 is highest, a device joins only its highest-ranked matching group, and tags drive matching. Q335 (ABE) fits; Q319 adds an unnecessary admin role.
- **Q322 vs Q344:** same scenario, different keys. Fix Q344 to match Q322, or rewrite the stem.
- **Q317:** "suppression rule" is now alert tuning. Hide alert applies only to Defender for Endpoint alerts. The option set is incoherent; rewrite.
- **Q336:** MMA is retired and auto-provisioning of the Log Analytics agent is deprecated. Update to AMA / data collection level wording.
- **Q316:** options B and C are functionally the same; keep but note it.
- **Q345:** hover behaviour not documented in the pages checked.
- **Q348:** matches the standard join-on-SHA256 hunting pattern.
- **Q346:** Learn supports manual trigger of a logic app from a recommendation; trigger type "recommendation is created or triggered".
- **Q349:** Learn: default event grouping is a single alert; alert threshold applies per run.
- **Q350:** Learn: `Microsoft.Security/automations`; legacy trigger "response to alert" no longer opens logic apps (not tested by this item).
- Terminology to modernize: Azure Security Center (Q326, Q347, Q350), Azure Sentinel (Q349), MMA (Q336), alert suppression (Q317).
- New Learn note: direct invocation of playbooks from analytics rules is deprecated; use an automation rule (alert created trigger). Not tested in this batch but relevant to Sentinel items.

## Microsoft Learn evidence

| Topic | Page title | Link |
|---|---|---|
| Alert tuning | Alert tuning in Microsoft Defender XDR | https://learn.microsoft.com/defender-xdr/alert-tuning |
| Attack disruption + Cloud Apps | Automatic attack disruption in Microsoft Defender XDR | https://learn.microsoft.com/defender-xdr/automatic-attack-disruption |
| Device groups | Create and manage device groups | https://learn.microsoft.com/defender-endpoint/machine-groups |
| ASIM parser pinning | Manage Advanced Security Information Model (ASIM) parsers | https://learn.microsoft.com/azure/sentinel/normalization-manage-parsers |
| Alert grouping, event grouping | Scheduled analytics rules in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/scheduled-rules-overview |
| Rule wizard | Create a scheduled analytics rule from scratch | https://learn.microsoft.com/azure/sentinel/create-analytics-rules |
| Playbooks from rules | Migrate your Microsoft Sentinel alert-trigger playbooks to automation rules | https://learn.microsoft.com/azure/sentinel/automation/migrate-playbooks-to-automation-rules |
| Fusion | Advanced multistage attack detection in Microsoft Sentinel | https://learn.microsoft.com/azure/sentinel/fusion |
| IP ranges / categories | Work with IP ranges and tags | https://learn.microsoft.com/defender-cloud-apps/ip-tags |
| Impossible travel | Create Defender for Cloud Apps anomaly detection policies | https://learn.microsoft.com/defender-cloud-apps/anomaly-detection-policy |
| MDI WEF | Configure Windows event forwarding to your Defender for Identity standalone sensor | https://learn.microsoft.com/defender-for-identity/deploy/configure-event-forwarding |
| MDI auditing | Configure Windows event auditing | https://learn.microsoft.com/defender-for-identity/deploy/configure-windows-event-collection |
| Defender for Cloud alert test | Validate alerts in Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/alert-validation |
| Workflow automation / triggers | Automate remediation responses in Microsoft Defender for Cloud | https://learn.microsoft.com/azure/defender-for-cloud/workflow-automations |
| Automation ARM resource | Quickstart: Create an automatic response to a specific security alert using an ARM template or Bicep | https://learn.microsoft.com/azure/defender-for-cloud/quickstart-automation-alert |
| Action center | Review remediation actions following an automated investigation | https://learn.microsoft.com/defender-endpoint/manage-auto-investigation |

## Not re-fetched
Q329 and Q330 rely on the searched excerpts above, not full pages. Q343 (AMA DCR) and Q341 (Security Copilot RBAC) rely on earlier-batch Learn checks. Q345 hover claim unresolved.

Bank quality notes: duplicated scenarios with conflicting keys (Q319/Q335, Q322/Q344); retired product names in multiple stems.

## Corrected key changes (this batch)
- Q319: CDE → ABE
- Q344: CD → BC-style (analytics rule) – Ambiguous
- Q317, Q336: rewrite stems; keys unreliable

## Running ledger (through Q350)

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
| **Total** | **350** | **288** | **6** | **27** | **12** | **17** |

Next batch: Q351–385.
