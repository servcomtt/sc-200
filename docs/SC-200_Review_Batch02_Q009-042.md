# SC-200 Q&A Review: Batch 2 (Q9–Q42)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, 538 questions, 481 pages). Not official Microsoft content.
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Scope:** Case Study 2 (Q9–21, Litware), Case Study 3 (Q22–34, Fabrikam), Case Study 4 (Q35–42, Adatum).
**Method:** Documentation-based. No KQL, portal change or connector was executed.

**Limits of this batch**
- HOTSPOT/DRAG DROP answers (Q15–21, 30–34, 42) exist only as images in the PDF. Assessments use those images and the key's explanation text. Image selections are not quoted again here.
- Case-study facts (workspaces, groups, requirements) come from the PDF. Role and trigger answers that depend on a requirement are marked "case-dependent".

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 9 | D | Correct (case-dependent) | D Logic App Contributor |
| 10 | C | Correct | C |
| 11 | C | Correct | C |
| 12 | D | Correct (terminology outdated) | D |
| 13 | D | Correct | D |
| 14 | A, D | Correct | A, D |
| 15 | image | Correct (legacy terminology) | same |
| 16 | image | Correct | same |
| 17 | image | **Incorrect** (conflicts with Q19) | LA1 + Common events |
| 18 | image | Correct (legacy terminology; duplicate of Q15) | same |
| 19 | image | Correct | LA1 + Common events |
| 20 | image | Correct | run query, select result, bookmark and map IP entity |
| 21 | image | **Ambiguous** | see note |
| 22 | A | Correct | A IdentityInfo |
| 23 | A | **Partially correct** (explanation wrong) | A |
| 24 | B | **Ambiguous** | see note |
| 25 | C | Correct | C |
| 26 | C | Correct | C |
| 27 | D | Correct | D |
| 28 | C | Correct | C |
| 29 | A | **Incorrect** (outdated) | D, or the CloudFormation/OIDC role method |
| 30 | image | Correct | `_Im_Dns(starttime=ago(7d), responsecodename='NXDOMAIN')` |
| 31 | image | Correct | Azure Monitor Agent |
| 32 | image | **Partially correct** (explanation wrong) | same selections |
| 33 | image | **Ambiguous** | see note |
| 34 | image | Correct | same |
| 35 | C | Correct | C |
| 36 | B | Correct | B |
| 37 | C | **Partially correct** (explanation wrong) | C |
| 38 | A | Correct (option text defective) | A |
| 39 | B | Correct (case-dependent) | B |
| 40 | A | Correct | A |
| 41 | D | Correct | D |
| 42 | image | Correct | custom endpoint + CORS |

**Counts (34 questions):** Correct 26, Partially correct 3 (Q23, 32, 37), Ambiguous 3 (Q21, 24, 33), Incorrect 2 (Q17, 29), Needs verification 0.

## Notes on non-Correct items

**Q17 (Incorrect).** Q17 and Q19 describe the same scenario (LA1, audit trail of user activity, cost). Q19 selects Common, Q17 selects All Events. Both cannot be right. The Q17 explanation claims Common omits security events. That is wrong: Common is the set intended for a user-activity audit trail, and All Events adds volume and cost. Assuming the cost requirement applies, Common is the better choice. Suggested revision: align Q17 with Q19 and correct the explanation.

**Q21 (Ambiguous).** The key's sequence is: authorize with Entra global admin credentials, create the instance, supply domain admin credentials, install the sensor on DC1. Current Defender for Identity guidance uses a Directory Services account (read access to the domain), not domain administrator credentials. It also splits sensors into v2.x (Windows Server 2016 or earlier) and v3.x (2019 or later). The regular sensor rather than the standalone sensor is correct for a domain controller. The order depends on which actions the exhibit offers. Needs a version-specific rewrite.

**Q23 (Partially correct).** A trigger is the right choice (playbooks start from an incident, alert or entity trigger). The explanation invents an "HTTP request trigger" that the case does not state. Suggested revision: say that App1 must use the Microsoft Sentinel incident trigger so an automation rule can run it.

**Q24 (Ambiguous).** Hunting queries run against the Log Analytics workspace that Sentinel already uses. An Azure Machine Learning workspace is required for Sentinel notebooks, not for hunting queries. The answer fits only if the stem means notebooks. Suggested revision: say "notebooks".

**Q29 (Incorrect, outdated).** The key says to create an AWS user first. This is the classic connector method. The current Defender for Cloud AWS connector uses a CloudFormation template and an IAM role with OIDC trust, so option D is closer to current practice. I did not re-fetch this page in this batch round, so treat the citation as consulted earlier in the session.

**Q32 (Partially correct).** Selections (Low impossible travel sensitivity plus the VPN IP ranges) are consistent with Learn. The explanation misdescribes what Low does: Low sensitivity yields fewer alerts, not alerts evaluated against each user's learned activity.

**Q33 (Ambiguous).** Learn's Defender for Cloud roles table lets both Security Admin and Owner add or assign initiatives, including regulatory compliance standards. The assign-standards article says Owner or Policy Contributor. Whether Group1 needs Owner depends on the stem's least-privilege wording. Suggested revision: state the exact permission required.

**Q37 (Partially correct).** The tag is the mechanism Defender for Cloud uses (for example, excluding a machine from agentless scanning). The explanation instead says tags provide "governance classification" and does not describe that exclusion.

**Q38 (Correct, option defect).** "Azure Automation rule" is not a Sentinel term. The correct item is a Sentinel automation rule. The answer (create the playbook with an incident trigger first) is right because an automation rule can only run an existing playbook, and only incident-trigger playbooks appear for incident-trigger rules.

**Duplicates:** Q15 and Q18 are the same question. Q10 and Q11 share the same answer.

## Terminology and version notes
- Retired or renamed: Azure Sentinel (Microsoft Sentinel), Azure Defender (Defender for Cloud), Cloud App Security (Defender for Cloud Apps), Azure AD (Entra ID), Microsoft 365 Defender portal (Defender portal), Defender Security Center (Defender portal), Azure Information Protection classic (Purview Information Protection).
- Learn also states Sentinel in the Azure portal is retired after March 31, 2027. Bookmarks can only be created in the Azure portal.
- Defender for Cloud Apps: current wording is Settings > Cloud Apps > SIEM agents > Add SIEM agent > Sentinel, not "security extension".

## Microsoft Learn evidence
| Questions | Page and link |
|---|---|
| 9, 34, 36 | Roles and permissions in the Microsoft Sentinel platform: https://learn.microsoft.com/azure/sentinel/roles ; Automate threat response with playbooks: https://learn.microsoft.com/azure/sentinel/automation/automate-responses-with-playbooks |
| 10, 11, 40 | Create a scheduled analytics rule from scratch: https://learn.microsoft.com/azure/sentinel/create-analytics-rules |
| 12 | Configure advanced features in Defender for Endpoint: https://learn.microsoft.com/defender-endpoint/advanced-features ; sensitivity labels in Defender for Endpoint: https://learn.microsoft.com/defender-endpoint/information-protection-investigation |
| 14 | Integrate Defender for Endpoint with Defender for Cloud Apps: https://learn.microsoft.com/defender-cloud-apps/mde-integration |
| 15, 18 | Set up Microsoft Sentinel integration for Defender for Cloud Apps: https://learn.microsoft.com/defender-cloud-apps/siem-sentinel |
| 16, 23, 38 | Supported triggers and actions in Sentinel playbooks: https://learn.microsoft.com/azure/sentinel/automation/playbook-triggers-actions ; Create and use automation rules: https://learn.microsoft.com/azure/sentinel/create-manage-use-automation-rules |
| 20, 41 | Keep track of data during hunting (bookmarks): https://learn.microsoft.com/azure/sentinel/bookmarks ; Threat hunting in Microsoft Sentinel: https://learn.microsoft.com/azure/sentinel/hunting |
| 21 | Download and install a Defender for Identity sensor v2.x: https://learn.microsoft.com/defender-for-identity/deploy/install-sensor ; deployment overview: https://learn.microsoft.com/defender-for-identity/deploy/deploy-defender-identity |
| 22 | Investigate incidents with UEBA data: https://learn.microsoft.com/azure/sentinel/investigate-with-ueba ; UEBA reference: https://learn.microsoft.com/azure/sentinel/ueba-reference |
| 25, 26 | Select a Defender for Servers plan: https://learn.microsoft.com/azure/defender-for-cloud/plan-defender-for-servers-select-plan ; Connect your GitHub environment: https://learn.microsoft.com/azure/defender-for-cloud/quickstart-onboard-github |
| 28 | Use incident metrics in Sentinel (Security operations efficiency workbook): https://learn.microsoft.com/azure/sentinel/manage-soc-with-incident-metrics |
| 30 | Using ASIM: https://learn.microsoft.com/azure/sentinel/normalization-about-parsers ; ASIM DNS schema: https://learn.microsoft.com/azure/sentinel/normalization-schema-dns |
| 33, 39 | User roles and permissions (Defender for Cloud): https://learn.microsoft.com/azure/defender-for-cloud/permissions ; Assign regulatory compliance standards: https://learn.microsoft.com/azure/defender-for-cloud/assign-regulatory-compliance-standards |
| 42 | Azure Workbooks data sources (custom endpoint, CORS): https://learn.microsoft.com/azure/azure-monitor/visualize/workbooks-data-sources |

Items I did not re-verify in this batch round (answers rely on earlier-session Learn checks): Q13, Q27, Q29, Q31, Q32, Q35, Q37.

## Corrected key changes from this batch
- Q17: change to Common events.
- Q29: change to the IAM role (CloudFormation/OIDC) method.
- Q21, Q24, Q33: stem revision needed before the key can be trusted.
- Q23, Q32, Q37: keep letter or selections, rewrite explanation.

## Running ledger
| Batch | Questions | Correct | Partially | Ambiguous | Incorrect |
|---|---|---|---|---|---|
| 1 | 1–8 | 7 | 0 | 1 | 0 |
| 2 | 9–42 | 26 | 3 | 3 | 2 |
| Total | 1–42 | 33 | 3 | 4 | 2 |

Next: Batch 3 starts at Q43.
