# SC-200 Q&A Review: Batch 7 (Q177–Q210)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL, PowerShell or portal steps were executed. Exhibits for Q182, Q196, Q202, Q203, Q204 and Q206 were read from page images.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 177 | A | Correct | A SeenBy() |
| 178 | B | **Ambiguous** | see note |
| 179 | B | Correct* | B |
| 180 | B | Correct | B (No) |
| 181 | B | Correct | B (No) |
| 182 | C | Correct | C |
| 183 | A | Correct | A (Yes) |
| 184 | A | Correct | A SecurityIncident |
| 185 | D | **Incorrect** | E |
| 186 | A | Correct | A Copilot owner |
| 187 | B | **Needs verification** | see note |
| 188 | D | Correct | D Conditional Access |
| 189 | A | **Ambiguous** | see note |
| 190 | A | Correct | A (terminology note) |
| 191 | F | Correct | F |
| 192 | B | Correct* | B |
| 193 | A | **Needs verification** | see note |
| 194 | A | Correct | A `<IncidentID>` |
| 195 | B | **Ambiguous** | see note |
| 196 | C | **Needs verification** | stem incomplete |
| 197 | B | Correct | B |
| 198 | A | Correct | A |
| 199 | B | Correct | B |
| 200 | B | **Incorrect** | A (stem flawed) |
| 201 | A | Correct | A |
| 202 | D | Correct | D |
| 203 | B | Correct* | B |
| 204 | A | Correct | A Every hour |
| 205 | B | **Needs verification** | see note |
| 206 | D | Correct | D |
| 207 | C | Correct | C |
| 208 | B | Correct | B (No) |
| 209 | A | Correct | A Azure Activity |
| 210 | D | **Incorrect** | A Responder |

`*` = rests partly on standard product or Kusto behaviour I did not re-fetch (see "Not re-fetched").

**Counts (34):** Correct 24, Partially correct 0, Ambiguous 3 (Q178, Q189, Q195), Incorrect 3 (Q185, Q200, Q210), Needs verification 4 (Q187, Q193, Q196, Q205).

## Findings

**Q210 (Incorrect).** Learn: the **Microsoft Sentinel Responder** role "is required to investigate incidents". Reader only views data and incidents. Key D → A.

**Q185 (Incorrect).** Learn (Understand authentication in Security Copilot, Shared sessions): plugin access "isn't evaluated when viewing the shared session". The recipient needs no Intune access to view the full results, and a shared session contains all prompts and responses. User2 can view all three prompts. Key D → E.

**Q200 (Incorrect, stem flawed).** Learn's live response command table: `registry` "shows registry values" (read-only). `remediate` deletes a registry entry. `undo` restores an entity that was remediated. `scan` and `analyze` don't touch the registry. No option restores a modified value. The bank's explanation says `registry` can remove or restore the value, which Learn doesn't support. Recommended A (`remediate`) as the only option that changes the registry, but the stem needs rewriting (the `undo` command isn't offered).

**Q178 (Ambiguous).** Learn (Roles and permissions): creating or deleting workbooks needs Sentinel Contributor "or a lesser Microsoft Sentinel role" AND **Workbook Contributor**. Installing a template from Content hub needs Contributor-level rights (the role table shows "Manage content hub" for Contributor only). "Deploy and customize templates" could mean either. B holds only if the template is already installed.

**Q189 (Ambiguous).** Learn (Manage SCU usage): when nearing the limit, the analyst is only notified and told to contact the capacity owner or contributor. When the limit is exceeded, "more capacity would become available in the next hour". The stem mixes the two states. User1 is a Copilot Contributor and can't change capacity (Owner only), so A is defensible, but the stem misstates the behaviour.

**Q195 (Ambiguous).** Enabling UEBA is a valid first step (Learn: Enable UEBA). The same result is available from a `SecurityAlert` or `SecurityIncident` query with no setup. I found no Learn page that makes UEBA the required first step for "accounts with the most alerts".

**Q187, Q193, Q205 (Needs verification).** I found no Learn page showing that a device needs a critical asset rule to appear on the attack surface map (Q187). Learn's critical asset page only says criticality is shown with a crown indicator. For Q193 I found nothing on which entity types can be added to threat intelligence from the Incident page; same gap as Q141, Q142 and Q175. For Q205 I found nothing on scoping deception rules; same gap as Q163.

**Q196 (Needs verification).** The code segment shows only `SkillGroups: - Format: <target>` and `Skills:`. Learn confirms `KQL`, `GPT` and `API` are valid formats (agent manifest) and SQL is not. With no skill content shown, the stem can't distinguish them. Key C is unsupported by the visible code.

**Q204 (Correct).** Learn: Continuous (NRT) needs a single-table query with no joins or unions. The query unions two tables, so Every hour is the shortest option.

**Q201, Q206 (Correct).** Learn: custom detections need `Timestamp` and `ReportId`. For Defender for Endpoint tables, include `DeviceId` and `ReportId`. The Learn sample uses `summarize (Timestamp, ReportId)=arg_max(Timestamp, ReportId), count() by DeviceId`. For Q206, the query projects `ReportId` already, so adding `DeviceId` and `Timestamp` completes the set.

**Q182 (Correct).** Learn's advanced command table: `collect` works on macOS and Linux, not on Windows. Devices 3 (Linux) and 4 (macOS).

**Q180, Q181, Q183, Q208 (series, Correct).** Learn: EDR in block mode gives added protection when Defender Antivirus is passive and remediates artifacts the third-party product missed. AIR, Controlled folder access and Live Response don't provide that protection. The series is internally consistent.

**Q191 (Correct).** Learn: a contained identity is blocked on "network logons, RPC, SMB, RDP". Note Learn says containment is enforced at the endpoint layer and doesn't disable the account.

**Q186 (Correct).** Learn's capability table: usage dashboard and capacity are Owner only; upload files and sharing promptbooks are available to Contributors. The dashboard requirement forces Owner.

**Q197, Q198, Q194 (Correct).** Learn: promptbook inputs use angle brackets with no spaces; **Create promptbook** is enabled after selecting prompts in a session. Q197 rests on Learn's standalone-versus-embedded split (promptbook library in the standalone portal); I did not find a page that says promptbooks can't run in the embedded experience.

**Q190 (Correct, terminology).** Learn: from an incident, the Logs panel offers **Add bookmark to the current incident**. Bookmarks can only be created in the Azure portal (view-only in the Defender portal), and Sentinel in the Azure portal retires after March 31, 2027. Treat the Azure-portal wording as outdated.

**Q192 (Correct*).** The Sentinel investigation page describes Tasks and the incident Activity log. I did not confirm that "Alert timeline" is absent from the Defender incident page.

**Q184, Q177, Q199, Q202, Q207, Q209 (Correct).** Learn: `SecurityIncident` holds a `Tasks` array; `SeenBy()` lists onboarded devices that saw a discovered device; `DeviceTvmSoftwareInventory` is the installed-software table; Global Admin, Security Admin and Global Secure Access Admin manage Global Secure Access (Privileged Role Admin isn't listed); `Search-UnifiedAuditLog` runs in Exchange Online PowerShell; the Azure Activity workbook analyses user operations.

**Q188 (Correct).** Learn: you must first create a Microsoft Entra Conditional Access policy with **Use Conditional Access App Control** before Defender for Cloud Apps access or session policies can apply.

## Microsoft Learn evidence
| Questions | Page and link |
|---|---|
| 177 | SeenBy(): https://learn.microsoft.com/defender-xdr/advanced-hunting-seenby-function ; Review and assess devices: https://learn.microsoft.com/defender-endpoint/assess-devices |
| 178, 210 | Roles and permissions in the Microsoft Sentinel platform: https://learn.microsoft.com/azure/sentinel/roles ; Investigate incidents in depth: https://learn.microsoft.com/azure/sentinel/investigate-incidents |
| 180, 181, 183, 208 | Endpoint detection and response in block mode: https://learn.microsoft.com/defender-endpoint/edr-in-block-mode |
| 182, 200 | Investigate entities using live response: https://learn.microsoft.com/defender-endpoint/live-response ; Live response command examples: https://learn.microsoft.com/defender-endpoint/live-response-command-examples |
| 184 | Audit and track changes to incident tasks: https://learn.microsoft.com/azure/sentinel/audit-track-tasks |
| 185, 186 | Understand authentication in Security Copilot: https://learn.microsoft.com/copilot/security/authentication |
| 187 | Overview of critical asset management: https://learn.microsoft.com/security-exposure-management/critical-asset-management |
| 188 | Troubleshooting access and session controls: https://learn.microsoft.com/defender-cloud-apps/troubleshooting-proxy |
| 189 | Manage security compute unit usage: https://learn.microsoft.com/copilot/security/manage-usage |
| 190 | Keep track of data during hunting (bookmarks): https://learn.microsoft.com/azure/sentinel/bookmarks |
| 191 | Take response actions on a device (Contain user): https://learn.microsoft.com/defender-endpoint/respond-machine-alerts |
| 194, 198 | Build your own promptbooks: https://learn.microsoft.com/copilot/security/build-promptbooks |
| 195 | Enable UEBA: https://learn.microsoft.com/azure/sentinel/enable-entity-behavior-analytics |
| 196 | Agent Manifest: https://learn.microsoft.com/copilot/security/developer/agent-manifest |
| 199 | DeviceTvmSoftwareInventory: https://learn.microsoft.com/defender-xdr/advanced-hunting-devicetvmsoftwareinventory-table |
| 201, 204, 206 | Create custom detection rules in Defender XDR: https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| 202 | Global Secure Access built-in roles: https://learn.microsoft.com/entra/global-secure-access/reference-role-based-permissions |
| 207 | Search the audit log: https://learn.microsoft.com/purview/audit-search |
| 209 | Commonly used Microsoft Sentinel workbooks: https://learn.microsoft.com/azure/sentinel/top-workbooks |

**Not re-fetched or only partly verified this batch:** Q179 (KeyQL date-range syntax; Learn's relative-date page confirms `..` ranges are valid for fixed dates but the query grammar itself wasn't pulled), Q192, Q197, Q203 (join semantics). Each rests on standard behaviour with no known conflict.

## Corrected key changes from this batch
- Q185: D → E.
- Q200: B → A (stem flawed; rewrite to offer `undo`).
- Q210: D → A.
- Q178, Q189, Q195: key defensible only under a narrow reading; rewrite stems.
- Q187, Q193, Q196, Q205: key unconfirmed.
- All other letters stand.

## Running ledger
| Batch | Questions | Correct | Partially | Ambiguous | Incorrect | Needs verif. |
|---|---|---|---|---|---|---|
| 1 | 1–8 | 7 | 0 | 1 | 0 | 0 |
| 2 | 9–42 | 26 | 3 | 3 | 2 | 0 |
| 3 | 43–75 | 30 | 0 | 1 | 0 | 2 |
| 4 | 76–108 | 30 | 0 | 2 | 1 | 0 |
| 5 | 109–142 | 24 | 0 | 4 | 2 | 4 |
| 6 | 143–176 | 23 | 2 | 3 | 1 | 5 |
| 7 | 177–210 | 24 | 0 | 3 | 3 | 4 |
| Total | 1–210 | 164 | 5 | 17 | 9 | 15 |

Recurring Needs-verification gap: "which entity types can be added to threat intelligence from the Incident page" (Q141, Q142, Q175, Q193). Next: Batch 8 starts at Q211.
