# SC-200 Q&A Review: Batch 5 (Q109–Q142)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL or portal steps were executed. Q121's exhibit (a 5-line `OfficeActivity` query) was read from the page image.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 109 | D | Correct | D insider risk policy (Data theft by departing users) |
| 110 | B | Correct | B IP entity details |
| 111 | B | **Needs verification** | see note (dup Q136) |
| 112 | B | **Ambiguous** (legacy method) | see note |
| 113 | B | Correct | B Connected Machine agent |
| 114 | A | Correct | A workbook |
| 115 | B | Correct | B Action center > History > Undo |
| 116 | D | **Incorrect** | A |
| 117 | A | Correct | A Sentinel Responder |
| 118 | B | Correct | B Threat analytics |
| 119 | C | Correct | C scheduled query rule |
| 120 | B | Correct | B |
| 121 | A | Correct | A remove line 2 |
| 122 | C | Correct | C analytics rule |
| 123 | D | **Ambiguous** | see note |
| 124 | A | Correct | A Fusion |
| 125 | A | Correct | A Events tab |
| 126 | B | Correct | B Advanced hunting |
| 127 | C | Correct | C Azure Arc agent |
| 128 | B | Correct | B logic app |
| 129 | B | **Incorrect** | D (YAML) |
| 130 | C | Correct | C Medium |
| 131 | B | Correct | B Intent |
| 132 | B | Correct | B Security Admin |
| 133 | B | Correct | B risky users report |
| 134 | C | **Ambiguous** | see note |
| 135 | D | Correct | D automation rule |
| 136 | B | **Needs verification** (dup Q111) | see note |
| 137 | B | Correct | B Connected Machine agent |
| 138 | C | Correct (dup Q99) | C watchlist |
| 139 | D | Correct | D alert automation settings |
| 140 | B | **Ambiguous** | see note |
| 141 | D | **Needs verification** | see note |
| 142 | A | Correct | A IP address |

**Counts (34):** Correct 25, Partially correct 0, Ambiguous 4 (Q112, Q123, Q134, Q140), Incorrect 2 (Q116, Q129), Needs verification 3 (Q111, Q136, Q141).

## Findings

**Q116 (Incorrect).** Learn states CIDR notation for IP addresses isn't supported in indicator imports, and that custom IP indicators support only single IP addresses (no CIDR blocks or ranges). That rules out options B, C and D. Option A (import a file listing each address) is the only one that works: the range 171.23.34.32–171.23.34.63 is 32 addresses, one CSV row each. The stem's range text is garbled in the PDF (`171.23.3432- 171.2334.63`); I read it as .34.32–.34.63, matching the /27 in the options. Also note network indicators don't support the `BlockAndRemediate` action.

**Q129 (Incorrect).** Learn's ASIM parser guidance for deploying many parsers: create a YAML file from the schema's YAML template, convert it to an ARM template with the ASIM YAML-to-ARM converter, then deploy. The key's JSON file is not the documented first step; D (YAML) is. Copying parsers one by one to the Logs page is the documented manual/testing route, which is what option A describes.

**Q111 / Q136 (Needs verification, duplicates).** Learn confirms Defender for Cloud JIT lets you set per-port protocol, allowed source IPs and maximum request time, and that JIT is configured per VM from Defender for Cloud, the VM Configuration page, PowerShell or REST. PIM, Bastion and Front Door don't configure these. I found no Learn page showing Azure Policy configuring JIT with a two-hour limit and RDP-only for a resource group, so B can't be confirmed. The documented in-product answer (select the VMs in Defender for Cloud and set RDP with a 2-hour maximum) isn't among the options. Learn also lists JIT as a Defender for Servers Plan 2 feature.

**Q112 (Ambiguous).** The `ASC_AlertTest_...exe` rename trick is from the legacy Log Analytics agent era. Current Learn validation steps use the Defender for Endpoint agent (installed via Defender for Servers) and either a documented PowerShell test command or an EICAR file, or sample alerts from the portal. I didn't find the legacy filename in the retrieved excerpts. Right for the old model, outdated now.

**Q123 (Ambiguous).** "Export alert data" has two readings. Learn says continuous export needs Security Admin or Owner on the resource group (plus write access to the target). Reading it that way, Reader can't do it and Owner is the only qualifying option offered. A one-time CSV download only needs the ability to view alerts, which Reader has. The key (Reader) fits the CSV reading only. Stem needs to say which.

**Q134 (Ambiguous).** Learn describes CEF as a vendor-neutral format for network and security devices and appliances, landing in CommonSecurityLog. Syslog from ordinary Linux VMs lands in the Syslog table. Plain Linux VMs don't emit CEF unless configured to, so Syslog via AMA (D) is the natural fit; the key's "less parsing" argument assumes CEF-formatted sources. Needs rewording.

**Q140 (Ambiguous).** Learn's supported entity pages are account, host, IP address, Azure resource, and IoT device; UEBA enrichments cover browser/user agent, device and ISP as attributes. Of the six listed items, the email address (account), computer name (host) and IP address map to entities. App name and "used client app" are enrichment attributes, not entity pages, and the sign-in URL isn't a supported entity page. None of the options matches that exactly.

**Q141 (Needs verification).** Learn describes adding alerts to an incident from the Sentinel investigation graph (Related alerts > Add alert to incident, preview) and "Link to incident" from Defender advanced hunting. I found no page stating that the Defender portal Alerts page is the way to attach an MDCA alert. C and D are both plausible.

**Q78 consistency.** Q125's explanation and similar DLP items weren't re-verified. See the Q51/Q78 conflict logged in Batch 4.

**Q121.** Exhibit lines: 1 `OfficeActivity`, 2 `where TimeGenerated > ago(7h)`, 3 `where Operation contains "delete"`, 4 `project …`, 5 `sort by TimeGenerated desc nulls last`. Removing the fixed time filter fits the ASIM guidance that the calling query controls the time scope (parsers receive `starttime`/`endtime`). A sort in a parser is also usually avoided; the key doesn't mention it.

**Q130.** Learn confirms "Unusual user accessed a key vault" (KV_UserAnomaly) is Medium. I didn't verify severity for the other two alert names in Defender for Cloud.

**Q120.** Learn's remediation for unsecure Kerberos delegation: change the delegation settings on the affected accounts (remove unconstrained delegation or move to constrained). LAPS, legacy protocols and LDAP signing are different assessments.

## Microsoft Learn evidence
| Questions | Page and link |
|---|---|
| 109 | Insider Risk Management policy templates: https://learn.microsoft.com/purview/insider-risk-management-policy-templates (Data theft by departing users; trigger via HR connector or Entra account deletion) |
| 110, 142 | Entity pages in Microsoft Sentinel (IP page includes geolocation): https://learn.microsoft.com/azure/sentinel/entity-pages |
| 111, 136 | Enable just-in-time access: https://learn.microsoft.com/azure/defender-for-cloud/enable-just-in-time-access |
| 112 | Validate alerts in Defender for Cloud: https://learn.microsoft.com/azure/defender-for-cloud/alert-validation |
| 115 | View and manage actions in the Action center: https://learn.microsoft.com/defender-xdr/m365d-autoir-actions |
| 116 | Create indicators for IPs and URLs/domains: https://learn.microsoft.com/defender-endpoint/indicator-ip-domain ; Manage indicators: https://learn.microsoft.com/defender-endpoint/indicator-manage |
| 120 | Account security posture assessments (Unsecure Kerberos delegation): https://learn.microsoft.com/defender-for-identity/security-posture-assessments/accounts |
| 123, 132 | User roles and permissions (Defender for Cloud): https://learn.microsoft.com/azure/defender-for-cloud/permissions ; Continuous export: https://learn.microsoft.com/azure/defender-for-cloud/continuous-export |
| 129 | Develop ASIM parsers (Deploy parsers): https://learn.microsoft.com/azure/sentinel/isv/normalization-develop-parsers |
| 130 | Alerts for Azure Key Vault: https://learn.microsoft.com/azure/defender-for-cloud/alerts-azure-key-vault |
| 131 | Alerts schemas (properties.intent): https://learn.microsoft.com/azure/defender-for-cloud/alerts-schemas ; Security alerts reference (MITRE tactics): https://learn.microsoft.com/azure/defender-for-cloud/alerts-reference |
| 134 | Syslog and CEF via AMA: https://learn.microsoft.com/azure/sentinel/cef-syslog-ama-overview |
| 135, 139 | Automate threat response with automation rules: https://learn.microsoft.com/azure/sentinel/automate-incident-handling-with-automation-rules ; Scheduled analytics rules: https://learn.microsoft.com/azure/sentinel/scheduled-rules-overview ; NRT rules: https://learn.microsoft.com/azure/sentinel/near-real-time-rules |
| 138 | Manage ASIM parsers: https://learn.microsoft.com/azure/sentinel/normalization-manage-parsers |
| 140 | UEBA enrichments: https://learn.microsoft.com/azure/sentinel/ueba-reference ; Entities: https://learn.microsoft.com/azure/sentinel/entities |
| 141 | Relate alerts to incidents: https://learn.microsoft.com/azure/sentinel/relate-alerts-to-incidents |

**Not re-fetched this batch:** Q113, 114, 117–119, 122, 124–128, 133, 137. They rest on earlier-session checks or standard product behaviour and have no known conflicts, but the evidence table doesn't cover them.

## Corrected key changes from this batch
- Q116: D → A.
- Q129: B → D.
- Q111, Q136, Q141: key unconfirmed.
- Q112, Q123, Q134, Q140: key unreliable; rewrite stems.
- All other letters stand.

## Running ledger
| Batch | Questions | Correct | Partially | Ambiguous | Incorrect | Needs verif. |
|---|---|---|---|---|---|---|
| 1 | 1–8 | 7 | 0 | 1 | 0 | 0 |
| 2 | 9–42 | 26 | 3 | 3 | 2 | 0 |
| 3 | 43–75 | 30 | 0 | 1 | 0 | 2 |
| 4 | 76–108 | 30 | 0 | 2 | 1 | 0 |
| 5 | 109–142 | 25 | 0 | 4 | 2 | 3 |
| Total | 1–142 | 118 | 3 | 11 | 5 | 5 |

Next: Batch 6 starts at Q143.
