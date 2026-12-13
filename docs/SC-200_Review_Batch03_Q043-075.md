# SC-200 Q&A Review: Batch 3 (Q43–Q75)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Scope:** Q43–45 finish Case Study 4 (Adatum); Q46–75 are standalone questions, including the "series" Yes/No items (Q48–51, 56, 69–71).
**Method:** Documentation-based. No KQL was executed. HOTSPOT answers (Q43–45) were read from the PDF images.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 43 | image | Correct | `lookup` + `_GetWatchlist` |
| 44 | image | Correct (version-suffix note) | `_Im_Dns_InfobloxNIOS` + filtering parameter |
| 45 | image | Correct | Defender for Identity + UEBA |
| 46 | C | Correct | C Activity from infrequent country |
| 47 | D | Correct | D RegEx pattern matching |
| 48 | A | Correct | Yes (Honeytoken tag) |
| 49 | B | Correct | No |
| 50 | B | Correct | No |
| 51 | A | Correct (UI wording not re-fetched) | Yes |
| 52 | B | Correct | B Enable Key Vault firewall |
| 53 | C | Correct | C Contributor on RG1 |
| 54 | A | **Ambiguous** (outdated model) | see note |
| 55 | C | Correct (legacy UI name) | C |
| 56 | B | Correct | No |
| 57 | B | Correct | B `bin` |
| 58 | A | Correct | A notebooks |
| 59 | C | Correct | C `count` |
| 60 | D | Correct | D modify the trigger |
| 61 | C | Correct | C notebooks |
| 62 | D | **Needs verification** | see note |
| 63 | D | Correct | D Incidents |
| 64 | D | Correct | D |
| 65 | A | Correct | A Responder |
| 66 | B | Correct | B add data connectors |
| 67 | B | Correct | B playbook |
| 68 | C | **Needs verification** | see note |
| 69 | A | Correct | Yes |
| 70 | B | Correct | No |
| 71 | A | Correct (case-dependent) | Yes |
| 72 | C | Correct | C Event Hubs |
| 73 | A | Correct | A Key Vault firewalls and virtual networks |
| 74 | A | Correct | A subscription level |
| 75 | A | Correct | A Dynamic Delivery |

**Counts (33 questions):** Correct 30, Partially correct 0, Ambiguous 1 (Q54), Incorrect 0, Needs verification 2 (Q62, Q68).

## Notes

**Q44.** The key picks the source-specific parser plus a filtering parameter. Learn names source-specific parsers `_Im_<schema>_<source>V<version>`, so the option text omits a version suffix. ASIM guidance prefers the unifying parser `_Im_Dns` unless a single source is intended. The Infoblox stem justifies the source-specific choice.

**Q51 / Q56.** "Take Action > Prevent future attacks" is Security Center wording from the alert pane. Defender for Cloud renamed these sections. I did not re-fetch the alert-response page in this round, so Q51 is marked Correct on the product behaviour I could confirm (Learn's Fix and recommendations pages) but its exact UI wording is unverified.

**Q54 (Ambiguous).** The key says install a solution in the workspace so Security Center processes VM events. This follows the legacy Log Analytics agent model. Learn's Defender for Servers FAQ says the legacy workspace and Log Analytics agent method is no longer supported, and the agent was retired in Aug 2024. Current Defender for Servers uses Azure Arc, Defender for Endpoint integration and Azure Monitor Agent. The stem needs rewriting for the current model.

**Q55.** "Pricing & settings" is the old name; email notifications are now configured under Environment settings in Defender for Cloud. Learn's permissions table lists Security Admin, Contributor and Owner as able to configure email notifications. Answer letter kept.

**Q62 (Needs verification).** Learn confirms that playbooks receive incident, alert or entity data through dynamic content, and that a playbook action's recipient field can use dynamic content. The key's "add a parameter and modify the action" is plausible, but Learn does not say which of the listed options is the intended one, and a dynamic-content field would also work without a parameter. I could not resolve this from documentation.

**Q64.** Learn lists "permissions to one of the data sources of the rule query were changed" as a permanent failure that causes AUTO DISABLED. Learn lists timeouts and connectivity issues as transient failures that never disable a rule. Option B (10,000 alerts in two minutes) is not a documented cause.

**Q68 (Needs verification).** The key says add Microsoft Sentinel to the LogsWest workspace. Learn documents cross-workspace queries using `workspace()` and notes access-permission handling for rules that span workspaces, but I did not find a page that states Sentinel must be enabled on every queried workspace. Needs a targeted check of "Extend Microsoft Sentinel across workspaces and tenants".

**Q71.** A Microsoft incident creation rule only applies to alerts from connected Microsoft security products, which fits an Azure VM sign-in alert from Defender for Cloud. Learn also says these rules are disabled once Sentinel is onboarded to the Defender portal. Correct for the Azure-portal model.

**Terminology:** Azure Security Center and Azure Defender are now Defender for Cloud; Azure Identity Protection is Microsoft Entra ID Protection; Microsoft 365 Defender portal is the Defender portal. Honeytoken tags are now under Settings > Identities in the Defender portal.

## Microsoft Learn evidence
| Questions | Page and link |
|---|---|
| 43 | KQL `lookup` operator and Sentinel watchlists (watchlist function). Not re-fetched this round; consulted earlier in the session. |
| 44 | Using ASIM: https://learn.microsoft.com/azure/sentinel/normalization-about-parsers ; ASIM DNS schema: https://learn.microsoft.com/azure/sentinel/normalization-schema-dns ; parser hierarchy: https://learn.microsoft.com/azure/sentinel/normalization-parsers-overview |
| 45 | UEBA reference: https://learn.microsoft.com/azure/sentinel/ueba-reference |
| 46 | How to investigate anomaly detection alerts: https://learn.microsoft.com/defender-cloud-apps/investigate-anomaly-alerts ; anomaly detection policies: https://learn.microsoft.com/defender-cloud-apps/anomaly-detection-policy |
| 48–50 | Defender for Identity entity tags: https://learn.microsoft.com/defender-for-identity/entity-tags (honeytoken tags set traps; sign-ins from them trigger alerts; sensitive tags serve other detections) |
| 52, 73 | Overview of Defender for Key Vault: https://learn.microsoft.com/azure/defender-for-cloud/defender-for-key-vault-introduction (unrecognized IP: enable the Key Vault firewall); Alerts for Azure Key Vault: https://learn.microsoft.com/azure/defender-for-cloud/alerts-azure-key-vault (KV_TORAccess) |
| 53, 55, 65 | User roles and permissions (Defender for Cloud): https://learn.microsoft.com/azure/defender-for-cloud/permissions ; Remediate recommendations: https://learn.microsoft.com/azure/defender-for-cloud/implement-security-recommendations ; Sentinel roles: https://learn.microsoft.com/azure/sentinel/roles |
| 54 | Common questions about Defender for Servers: https://learn.microsoft.com/azure/defender-for-cloud/faq-defender-for-servers |
| 60, 62, 63 | Create and manage Sentinel playbooks: https://learn.microsoft.com/azure/sentinel/automation/create-playbooks ; Azure Logic Apps for Sentinel playbooks: https://learn.microsoft.com/azure/sentinel/automation/logic-apps-playbooks ; Automate and run playbooks: https://learn.microsoft.com/azure/sentinel/automation/run-playbooks |
| 64 | Troubleshooting analytics rules: https://learn.microsoft.com/azure/sentinel/troubleshoot-analytics-rules |
| 67, 71 | Automate threat response with automation rules: https://learn.microsoft.com/azure/sentinel/automate-incident-handling-with-automation-rules ; Threat detection in Sentinel: https://learn.microsoft.com/azure/sentinel/threat-detection |
| 72 | Export alerts and recommendations with continuous export: https://learn.microsoft.com/azure/defender-for-cloud/benefits-of-continuous-export |
| 74 | Select a Defender for Servers plan: https://learn.microsoft.com/azure/defender-for-cloud/plan-defender-for-servers-select-plan |
| 75 | Safe Attachments in Defender for Office 365: https://learn.microsoft.com/defender-office-365/safe-attachments-about (Dynamic Delivery delivers the body immediately, holds the attachment until scanned, and quarantines malicious messages) |

Not re-fetched in this batch (answers rely on earlier-session checks or are standard KQL/Sentinel behaviour): Q43, Q47, Q51, Q56–59, Q61, Q66, Q69, Q70.

## Corrected key changes from this batch
- Q54: rewrite the stem for the current Defender for Servers model; the current key is outdated.
- Q62, Q68: verify before relying on the key.
- All other letters stand.

## Running ledger
| Batch | Questions | Correct | Partially | Ambiguous | Incorrect | Needs verif. |
|---|---|---|---|---|---|---|
| 1 | 1–8 | 7 | 0 | 1 | 0 | 0 |
| 2 | 9–42 | 26 | 3 | 3 | 2 | 0 |
| 3 | 43–75 | 30 | 0 | 1 | 0 | 2 |
| Total | 1–75 | 63 | 3 | 5 | 2 | 2 |

Next: Batch 4 starts at Q76.
