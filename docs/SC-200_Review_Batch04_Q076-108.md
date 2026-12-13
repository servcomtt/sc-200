# SC-200 Q&A Review: Batch 4 (Q76–Q108)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL or portal steps were executed. All 33 questions are text-answer (no image-only items in this range).

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 76 | C | Correct | C file hash indicator, Alert and block |
| 77 | C | Correct (see note) | C Sentinel Contributor |
| 78 | B | **Incorrect** | A (Prevent future attacks) |
| 79 | C | Correct | C filter the alerts page |
| 80 | D | **Ambiguous** | see note |
| 81 | C | Correct | C named location |
| 82 | B | Correct | No (Sensitive ≠ honeytoken) |
| 83 | A | Correct (dup of Q77) | A |
| 84 | C | Correct (feature retired) | C livestream (legacy) |
| 85 | A | Correct (dup of Q46) | A |
| 86 | B | Correct | No |
| 87 | A | Correct (legacy model) | A |
| 88 | A | Correct | A severity of email notifications |
| 89 | C | Correct | C trigger the alert first |
| 90 | A | Correct | Yes (Azure Arc) |
| 91 | A | Correct (see note) | A |
| 92 | A | **Ambiguous** (agent retired) | see note |
| 93 | B | Correct | B ASR rules |
| 94 | B | Correct | B stream to Event Hubs |
| 95 | C | Correct | C MDI sensitive-group modifications report |
| 96 | B | Correct | B custom network indicators |
| 97 | A | Correct (terminology) | A (now: Azure Monitor storage resource logs) |
| 98 | C | Correct | C Azure Connected Machine agent |
| 99 | A | Correct | A watchlist |
| 100 | A | Correct | A Azure Policy assignment |
| 101 | A | Correct (dup of Q91) | A |
| 102 | D | Correct (dup of Q64) | D |
| 103 | C | Correct | C Activity explorer |
| 104 | A | Correct (dup of Q55, legacy UI) | A |
| 105 | C | Correct | C msticpy |
| 106 | C | Correct | C modify the analytics rule |
| 107 | C | Correct | C Evidence and Response |
| 108 | D | Correct | D `take` |

**Counts (33):** Correct 30, Partially correct 0, Ambiguous 2 (Q80, Q92), Incorrect 1 (Q78), Needs verification 0.

## Findings

**Q78 (Incorrect, and contradicts Q51).** Learn describes the alert Take action tab as: *Mitigate the threat* = manual remediation steps; *Prevent future attacks* = security recommendations; *Trigger automated response*; *Suppress similar alerts*. The question asks for "recommendations", which is the Prevent future attacks section (option A). The bank keys Q51 as A (Prevent future attacks) but Q78 as B (Mitigate the threat) for the same task. Only one can be right; Learn's wording supports A. Recommend fixing the key to A, or rewording the stem if "resolve" was meant to point at manual steps.

**Q77 / Q83 (Correct, with caveat).** Learn's roles table shows Sentinel Contributor can create/edit analytics rules, workbooks and other resources; Responder cannot. Learn also says creating or deleting workbooks needs Workbook Contributor in addition to a Sentinel role, and that Workbook Contributor is the narrower role for workbook editing. It isn't offered, so Contributor is the best option. The explanation's "Security Administrator" dismissal is fine.

**Q80 (Ambiguous).** Learn confirms incidents are assigned via the Owner field and contain all their alerts. No option isolates the eight alerts: assigning transfers the whole incident (127+ alerts), and Learn describes no way to hand over only a subset. "Share the incident URL" is also plausible. Stem needs rewording.

**Q84.** Livestream matches the description (a Sentinel livestream notifies in the Azure portal), but Learn's hunting page now says livestreams are no longer available; use KQL jobs, analytics rules or playbooks. Correct for the legacy feature. Flag for retirement.

**Q87.** "Enable data collection" is the legacy Log Analytics agent auto-provisioning model (agent retired Aug 2024). Right within that model; stem is outdated.

**Q90 vs Q92.** Both are keyed "Yes" for the same AWS Linux VM scenario. Azure Arc onboarding (Q90) matches Learn's guidance for non-Azure machines. Q92 relies on manually installing the Log Analytics agent, which Learn lists as retired, so it should not be keyed Yes today. Ambiguous until the stem is updated.

**Q91 / Q101.** Learn says Threat protection status counts messages affected by ZAP. The purpose-built views are the Post-delivery activities report and Threat Explorer (Additional action = ZAP), and Learn states ZAP is not logged in Exchange mailbox audit logs. Option A is the best of the choices given; the explanation should mention Post-delivery activities.

**Q97.** Individual blob deletions appear in storage data-plane logs, not the activity log. Storage Analytics is the classic log; Learn now directs you to diagnostic settings (StorageDelete) into Log Analytics. Letter stands.

**Q100.** Learn states suppression rules for a management group are created with Azure Policy ("Deploy - Configure suppression rules for Azure Security Center alerts"), while subscriptions use the portal or REST API.

**Q79 / Q89.** Learn: matching alerts are set to Dismissed and can be viewed by filtering status; a suppression rule applies only to alert types triggered at least once, so triggering the alert first (Q89) is correct.

**Q104** repeats Q55; "Pricing & settings" is now Environment settings.

## Microsoft Learn evidence
| Questions | Page and link |
|---|---|
| 77, 83 | Roles and permissions in Microsoft Sentinel: https://learn.microsoft.com/azure/sentinel/roles ; Workbooks: https://learn.microsoft.com/azure/sentinel/monitor-your-data |
| 78, 51, 56 | Manage and respond to security alerts (Defender for Cloud): https://learn.microsoft.com/azure/defender-for-cloud/manage-respond-alerts |
| 79, 89, 100 | Suppress alerts from Defender for Cloud: https://learn.microsoft.com/azure/defender-for-cloud/alerts-suppression-rules ; policy reference: https://learn.microsoft.com/azure/defender-for-cloud/policy-reference |
| 80 | Navigate, triage and manage Sentinel incidents: https://learn.microsoft.com/azure/sentinel/incident-navigate-triage |
| 84, 86 | Threat hunting in Microsoft Sentinel (livestream retirement note): https://learn.microsoft.com/azure/sentinel/hunting |
| 91, 101 | ZAP in Defender for Office 365: https://learn.microsoft.com/defender-office-365/zero-hour-auto-purge ; Post-delivery activities report: https://learn.microsoft.com/defender-office-365/reports-defender-for-office-365 ; Threat protection status: https://learn.microsoft.com/defender-office-365/reports-email-security |
| 97 | Alerts for Azure Storage: https://learn.microsoft.com/azure/defender-for-cloud/alerts-azure-storage ; Secure your Azure Storage account: https://learn.microsoft.com/azure/storage/common/secure-storage |
| 99 | Manage ASIM parsers (ASim Disabled Parsers watchlist): https://learn.microsoft.com/azure/sentinel/normalization-manage-parsers |
| 102 | Troubleshooting analytics rules: https://learn.microsoft.com/azure/sentinel/troubleshoot-analytics-rules |
| 82 | Defender for Identity entity tags: https://learn.microsoft.com/defender-for-identity/entity-tags |

**Not re-fetched this batch (answers rest on earlier-session checks or standard product behaviour):** Q76, 81, 85, 87, 88, 90, 92–96, 98, 103–108. They carry no known conflicts, but the evidence column above doesn't cover them.

## Corrected key changes from this batch
- Q78: B → A.
- Q80, Q92: key unreliable; rewrite stems.
- All other letters stand.

## Running ledger
| Batch | Questions | Correct | Partially | Ambiguous | Incorrect | Needs verif. |
|---|---|---|---|---|---|---|
| 1 | 1–8 | 7 | 0 | 1 | 0 | 0 |
| 2 | 9–42 | 26 | 3 | 3 | 2 | 0 |
| 3 | 43–75 | 30 | 0 | 1 | 0 | 2 |
| 4 | 76–108 | 30 | 0 | 2 | 1 | 0 |
| Total | 1–108 | 93 | 3 | 7 | 3 | 2 |

Next: Batch 5 starts at Q109.
