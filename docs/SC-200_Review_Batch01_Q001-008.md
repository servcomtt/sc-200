# SC-200 Question Bank Review — Batch 1 (Case Study 1, Q1–Q8)

## Review notes (working ledger)

| Item | Value |
|---|---|
| Source file | `SC-200_Q&A_16NOV2026.pdf` (PDF title metadata: "SC-200_ExamsDownload_Classic.pdf"; created 16 Nov 2026 from a browser print) |
| Pages / questions | 481 pages / 538 questions, numbered 1–538 sequentially, no duplicates or gaps in numbering |
| Structure | Case Study 1–4 headers precede groups of questions. Each question has a "Correct Answer" line and an "Explanation/Reference" paragraph. |
| Answer key quirk | 213 questions (172 HOTSPOT + 41 DRAG DROP) show only "Correct Answer:" with the answer in an **image**. These need visual review and I will read each image. |
| Provenance | No Microsoft branding or official claim in the document. It is third-party material, not official exam content. The explanations appear generic and were likely added later. |
| Review date | 29 Nov 2026 |
| Study guide used | Microsoft Learn SC-200 study guide, **Skills measured as of October 21, 2026** (https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-200) |
| Exam scope | Manage a security operations environment (40–45%), Respond to security incidents (35–40%), Perform threat hunting (20–25%) |
| Method note | All assessments are documentation-based. **No KQL was executed.** |
| Batch 1 | Q1–Q8 complete. **Next: Q9** (Case Study 2 begins at Q9). |

**Terminology baseline.** The bank uses retired names: Azure Sentinel, Azure Defender, Cloud App Security, Azure AD, Azure Security Center. Current names are Microsoft Sentinel, Microsoft Defender for Cloud (Defender for Servers, Defender for Key Vault), Microsoft Defender for Cloud Apps, Microsoft Entra ID. Per your prompt I do **not** mark an answer wrong for old names alone.

**Scope note.** The October 21, 2026 guide leans toward the Defender portal, Sentinel data lake, Security Copilot and agentic AI. Case Study 1 content (Defender for Endpoint, Defender for Office 365, Sentinel playbooks, Defender for Cloud) is still in scope. The bank is built on an older (2021–22-era) exam, so expect many items to test material that is now covered differently.

---

### Question 1 / p.2
- **Topic / objective:** Defender for Endpoint scope. Related to "Configure … Microsoft Defender for Endpoint" and "Respond to alerts and incidents in Microsoft Defender for Endpoint". In scope.
- **Supplied answer:** B (sales)
- **Assessment:** **Correct**
- **Verified answer:** B. sales
- **Instructor explanation:** The sales team uses only iOS devices and has had attacks on those devices. Defender for Endpoint on iOS is a mobile threat defense solution, so it addresses the sales team's problem. The supplied explanation reaches the right conclusion but is generic. It never mentions iOS, which is the clue that makes B correct.
- **Option analysis:** A (executive): the executive issue is activity reporting on files in cloud apps, which is a Defender for Cloud Apps task. C (marketing): malicious files in SharePoint Online are a Defender for Office 365 task (see Q2).
- **Microsoft Learn evidence:**
  - "Microsoft Defender for Endpoint on other platforms" — https://learn.microsoft.com/defender-endpoint/non-windows#microsoft-defender-for-endpoint-on-ios — it says Defender for Endpoint on iOS is a mobile threat defense solution offering web protection, anti-phishing and jailbreak detection.
- **Suggested correction:** Revise the explanation to cite the iOS clue.

### Question 2 / p.2
- **Topic / objective:** Defender for Office 365 scope. In scope ("Investigate and remediate threats by using Microsoft Defender for Office 365").
- **Supplied answer:** B (marketing)
- **Assessment:** **Correct**
- **Verified answer:** B. marketing
- **Instructor explanation:** The marketing team's problem is vendors uploading malware to SharePoint Online. Safe Attachments for SharePoint, OneDrive and Microsoft Teams is a Defender for Office 365 feature that detonates and blocks malicious files in team sites and libraries. The supplied explanation says "email and collaboration" only in general terms. It omits the SharePoint protection that is the actual reason for B.
- **Option analysis:** A (executive): wrong team, see Q1. C (security): the security team's issue is alert volume, not malicious uploads. D (sales): the sales issue is endpoint attacks on iOS devices (see Q1).
- **Microsoft Learn evidence:**
  - "Safe Attachments for SharePoint, OneDrive, and Microsoft Teams" — https://learn.microsoft.com/defender-office-365/safe-attachments-for-spo-odfb-teams-about — it says the feature opens files in a virtual environment to see what happens (detonation) and helps detect and block malicious files in team sites and document libraries.
- **Version or terminology note:** Safe Attachments for SharePoint/OneDrive/Teams is on by default. This is an addition to the stem's assumptions, not a conflict.
- **Suggested correction:** Add a sentence naming Safe Attachments for SharePoint.

### Question 3 / p.3
- **Topic / objective:** Sentinel automation. Matches "Create and configure Microsoft Sentinel playbooks". In scope.
- **Supplied answer:** B (Azure Logic Apps)
- **Assessment:** **Correct**
- **Verified answer:** B. Azure Logic Apps
- **Instructor explanation:** Technical requirement 2 is to reduce organizational risk by rapidly remediating active attacks. Sentinel playbooks are workflows built on Azure Logic Apps and can run automatically from an automation rule when an incident or alert is created. The supplied explanation is accurate.
- **Option analysis:** A (Azure Automation runbooks): runbooks can be invoked from a Logic App, but Sentinel playbooks themselves are Logic Apps. C (Azure Functions): can be called as a step but are not the Sentinel response mechanism. D (Sentinel livestreams): livestream is for monitoring hunting query results in real time, not remediation.
- **Microsoft Learn evidence:**
  - "Automation in Microsoft Sentinel: SOAR" — https://learn.microsoft.com/azure/sentinel/automation/automation — it says playbooks in Sentinel are based on workflows built in Azure Logic Apps.
  - "Automate threat response with playbooks in Microsoft Sentinel" — https://learn.microsoft.com/azure/sentinel/automation/automate-responses-with-playbooks — it gives an example playbook that isolates a machine and blocks an account.
- **Version or terminology note:** Learn now also describes "generated playbooks" in the Defender portal that are code-based and not Logic Apps (https://learn.microsoft.com/azure/sentinel/automation/run-playbooks). This does not change the answer for this 2021-era scenario. Optionally note it. "Azure Sentinel" is now Microsoft Sentinel. Learn also says Sentinel in the Azure portal will be retired after March 31, 2027 (same pages).

### Question 4 / p.3
- **Topic / objective:** Defender for Cloud VM threat detection. Matches "Investigate and remediate alerts and incidents identified by Microsoft Defender for Cloud workload protections". In scope.
- **Supplied answer:** B (Azure Defender)
- **Assessment:** **Correct** (stem is thin)
- **Verified answer:** B. Azure Defender (now Microsoft Defender for Cloud, Defender for Servers)
- **Instructor explanation:** Technical requirement 1 is to *receive alerts* if a VM is under brute force attack. Defender for Cloud generates network-layer alerts such as RDP_Incoming_BF_OneToOne and SSH_Incoming_BF_OneToOne. The supplied explanation talks about "security posture", which is imprecise. The requirement is alerting on attacks.
- **Option analysis:** A (JIT access): reduces exposure to brute force by closing management ports, but it does not alert on attacks, and Learn notes it is a Defender for Servers Plan 2 feature. C (Azure Firewall): filters traffic, with no brute force alerting in the stem. D (Application Gateway): web traffic load balancer and WAF, not relevant to RDP/SSH on VMs.
- **Microsoft Learn evidence:**
  - "Alerts for Azure network layer" — https://learn.microsoft.com/azure/defender-for-cloud/alerts-azure-network-layer — it lists the RDP and SSH incoming brute force alerts.
  - "Just-in-time machine access in Microsoft Defender for Cloud" — https://learn.microsoft.com/azure/defender-for-cloud/just-in-time-access-overview — it describes JIT as locking down inbound traffic to reduce exposure.
- **Suggested correction:** Reword the explanation around "receive alerts", not "security posture".

### Question 5 / p.3
- **Topic / objective:** UEBA / KQL schema discovery. Matches "Identify the appropriate table to use in a KQL query". In scope.
- **Supplied answer:** D (the query window of the Log Analytics workspace)
- **Assessment:** **Correct**
- **Verified answer:** D
- **Instructor explanation:** You can find table and column names in the Logs query window, which has a schema pane. For this query note that FirstTimeUserConnectedFromCountry is not a top-level column of BehaviorAnalytics. It is a property inside the dynamic ActivityInsights column, so the completed predicate is `ActivityInsights.FirstTimeUserConnectedFromCountry == True`. The stem says "column name", which is loose wording. The supplied explanation is fine but doesn't say this.
- **Option analysis:** A (Security alerts in Security Center): shows alerts, not table schemas. B (Azure Activity log): shows control-plane operations. C (Azure Advisor): shows recommendations.
- **Microsoft Learn evidence:**
  - "BehaviorAnalytics" — https://learn.microsoft.com/azure/azure-monitor/reference/tables/behavioranalytics — it lists the table's columns, including ActivityInsights (dynamic) and no top-level first-time-country column.
  - "Microsoft Sentinel UEBA data sources and schema enrichments" — https://learn.microsoft.com/azure/sentinel/ueba-reference — it defines FirstTimeUserConnectedFromCountry under ActivityInsights.
- **Suggested correction:** Say "field" not "column", and note it lives in ActivityInsights. I did not execute the query.

### Question 6 / p.4–5 (HOTSPOT)
- **Topic / objective:** Advanced hunting KQL. Matches "Create Advanced Hunting queries". In scope.
- **Supplied answer (from answer image):** table = CloudAppEvents; aggregation = count()
- **Assessment:** **Ambiguous** (the selections are the best available, but the stem's query is defective)
- **Recommended answer:** CloudAppEvents and count(). Rewrite the query (see below).
- **Instructor explanation:** The requirement is files with more than five activities in the last 48 hours across Cloud App Security (now Defender for Cloud Apps) protected apps. CloudAppEvents is the table populated by Defender for Cloud Apps connectors. count() is the only option that counts rows, and avg() or sum() would need a numeric argument. Problems found when comparing the stem to the schema:
  1. The CloudAppEvents schema has no `FolderPath` or `FileName` column. Those exist in DeviceFileEvents. The file in a CloudAppEvents row is identified via `ObjectName`, `ObjectType`, `ObjectId` or `ActivityObjects`.
  2. DeviceFileEvents (which does have FolderPath/FileName) records endpoint file activity, not Cloud App Security-protected app activity, and lacks `AccountDisplayName`. Neither table fits the stem's columns perfectly.
  3. The column is `Timestamp`, and KQL column names are case-sensitive, so `TimeStamp` would not resolve.
  4. `count()` takes no arguments, which is how the option is shown, so that part is correct.
  My answer is based on reading the schema, not on running the query.
- **Option analysis:** DeviceFileEvents: local endpoint file events, not cloud app activity. DeviceProcessEvents: process creation events. avg()/sum(): need a numeric column and don't count activities.
- **Microsoft Learn evidence:**
  - "CloudAppEvents" — https://learn.microsoft.com/defender-xdr/advanced-hunting-cloudappevents-table — populated by Defender for Cloud Apps; columns include Timestamp, ActionType, AccountDisplayName, ObjectName, ObjectType and ObjectId, and none named FolderPath or FileName.
- **Version or terminology note:** "Cloud App Security" is now Defender for Cloud Apps.
- **Suggested correction:** Replace the query with, for example: `CloudAppEvents | where Timestamp > ago(2d) | where ObjectType == "File" | summarize activityCount = count() by ObjectName, ActionType, AccountDisplayName | where activityCount > 5`. Not executed. The exact ObjectType value should be confirmed in a tenant.

### Question 7 / p.5–6 (HOTSPOT)
- **Topic / objective:** Defender for Key Vault alert response. Matches "Investigate and remediate alerts … identified by Microsoft Defender for Cloud workload protections". In scope.
- **Supplied answer (from image):** Internal threat = modify the access policy settings for the key vault; External threat = modify the Key Vault firewall settings.
- **Assessment:** **Correct** (with an RBAC caveat)
- **Verified answer:** as supplied.
- **Instructor explanation:** The Learn response procedure says to enable and configure the Key Vault firewall when traffic came from an unrecognized IP address, and to open the key vault's access policy settings and remove or restrict the security principal when an unauthorized application or user is the source. Requirement 4 is "external attackers" and "potential compromise of its own Azure AD applications", which map to these two actions. The supplied explanation is accurate.
- **Option analysis:** Internal: resource locks prevent deletion/changes, not access. RBAC settings are a defensible alternative for vaults using the Azure RBAC permission model (see note). External: Azure Firewall and NSGs don't control Key Vault's own firewall and public endpoint access in this scenario.
- **Microsoft Learn evidence:**
  - "Overview of Microsoft Defender for Key Vault" — https://learn.microsoft.com/azure/defender-for-cloud/defender-for-key-vault-introduction#respond-to-microsoft-defender-for-key-vault-alerts — Step 2 gives the firewall response and the access policy response.
- **Version or terminology note:** Learn's policy reference now recommends the Azure RBAC permission model for Key Vault ("Azure Key Vault should use RBAC permission model", https://learn.microsoft.com/azure/defender-for-cloud/policy-reference). For a vault using RBAC, role assignment changes would replace access policy edits, so the RBAC option could be correct in a modern tenant. The page I cited still says "access policy". I recommend stating the vault's permission model in the stem.
- **Suggested correction:** Add "The key vault uses the access policy permission model."

### Question 8 / p.6–9 (HOTSPOT)
- **Topic / objective:** Multi-workspace Sentinel / cross-tenant KQL. Matches "Create and monitor hunting queries" and Sentinel platform configuration. In scope.
- **Supplied answer (from image):** Minimum Log Analytics workspaces in Fabrikam's subscription = 1; query element = workspace
- **Assessment:** **Correct**
- **Verified answer:** 1; workspace
- **Instructor explanation:** Sentinel is deployed on a Log Analytics workspace, and Learn recommends at least one workspace per Entra tenant. Cross-workspace and cross-tenant (with Azure Lighthouse) correlation is done with the `workspace()` expression, usually with `union`. Zero workspaces would leave nothing to enable Sentinel on. The supplied explanation is correct but doesn't mention that Azure Lighthouse is needed to query across tenants.
- **Option analysis:** Workspaces 0: impossible. 2 or 3: more than the minimum. extend / project: add or select columns within one query and cannot reference another workspace.
- **Microsoft Learn evidence:**
  - "Extend Microsoft Sentinel across workspaces and tenants" — https://learn.microsoft.com/azure/sentinel/extend-sentinel-across-workspaces-tenants — it says to use `workspace()` with `union`, that Sentinel must be deployed on every workspace in the query, and that Azure Lighthouse extends this across tenants.
  - "Prepare for multiple workspaces and tenants in Microsoft Sentinel" — https://learn.microsoft.com/azure/sentinel/prepare-multiple-workspaces — it recommends at least one workspace per Entra tenant.
- **Suggested correction:** Add a note about Azure Lighthouse in the explanation.

---

## Batch 1 results

| # | Assessment |
|---|---|
| 1 | Correct |
| 2 | Correct |
| 3 | Correct |
| 4 | Correct |
| 5 | Correct |
| 6 | Ambiguous (stem query defective) |
| 7 | Correct (RBAC caveat) |
| 8 | Correct |

**Counts so far (8 of 538 reviewed):** Correct 7, Ambiguous 1, others 0. **Remaining: Q9–Q538 (530 questions).**

**Early patterns:**
- Supplied explanations are short and generic and often omit the clue that decides the answer.
- Old product names throughout.
- Image-based answers need care: Q6's stem has a schema error the answer key hides.
