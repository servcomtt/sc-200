# SC-200 Q&A Review: Batch 6 (Q143–Q176)

**Source:** `SC-200_Q&A_16NOV2026.pdf` (third-party bank, not official Microsoft content).
**Review date:** 2026-11-29. **Study guide:** Skills measured as of Oct 21, 2026.
**Method:** Documentation-based. No KQL or portal steps were executed. Exhibits for Q158 and Q159 were read from page images. Q170/171 stems were read in full from text.

## Results

| Q | Supplied | Assessment | Recommended |
|---|---|---|---|
| 143 | C | Correct (renamed) | C: Microsoft 365 app connector |
| 144 | A | **Partially correct** | A, but stem premise is invalid |
| 145 | D | **Ambiguous** | D or incidents |
| 146 | C | **Needs verification** | see note |
| 147 | A | Correct | A |
| 148 | C | Correct | C |
| 149 | D | Correct* | D |
| 150 | D | Correct* | D |
| 151 | D | **Incorrect** | B |
| 152 | A | **Ambiguous** | see note |
| 153 | B | Correct | B Common |
| 154 | A | **Needs verification** | see note |
| 155 | A | Correct* | A |
| 156 | A | Correct | A Event Hubs |
| 157 | A | Correct | A |
| 158 | E | Correct | E |
| 159 | D | **Needs verification** | see note |
| 160 | D | Correct | D |
| 161 | C | **Partially correct** | C, explanation weak |
| 162 | E | Correct | E Prefetch |
| 163 | D | **Needs verification** | see note |
| 164 | B | Correct | B (nuance below) |
| 165 | C | Correct | C |
| 166 | C | Correct | C |
| 167 | B | Correct | B every 24 hours |
| 168 | D | **Ambiguous** | see note |
| 169 | B | Correct | B |
| 170 | B | Correct | B (No) |
| 171 | A | Correct | A (Yes) |
| 172 | C | Correct* | C |
| 173 | D | Correct | D |
| 174 | D | Correct | D |
| 175 | D | **Needs verification** | see note |
| 176 | A | Correct | A |

`*` = depends on standard product or Kusto behaviour I did not re-fetch on Learn this batch (see "Not re-fetched").

**Counts (34):** Correct 23, Partially correct 2, Ambiguous 3 (Q145, Q152, Q168), Incorrect 1 (Q151), Needs verification 5 (Q146, Q154, Q159, Q163, Q175).

## Findings

**Q151 (Incorrect).** Learn's "Enrich cloud discovery data with Microsoft Entra usernames" lists the prerequisite as the **Microsoft 365 app connector** being connected. It then says to enable **Settings > Cloud Apps > Cloud Discovery > User enrichment**. The Azure connector (key D) isn't listed. Older documentation may have named the Azure connector, so treat this as a currency correction. Key D → B.

**Q143 (Correct, renamed).** Learn: Defender for Cloud Apps "integrates directly with Microsoft 365's audit logs" via the **Microsoft 365** app connector, and auditing must be on in Purview. "Office 365 connector" is the old name.

**Q144 (Partially correct).** Learn: excluding machines from agentless scanning is done with **environment tags** (Environment settings > plan Settings > Agentless scanning > Edit configuration). A is the documented method. But Learn says agentless scanning is only in **Defender for Servers Plan 2 or Defender CSPM**, so "Plan 1 with agentless enabled" is not a valid starting state. Rewrite the stem as Plan 2.

**Q145 (Ambiguous).** Learn's custom-detection actions apply Isolate device and Collect investigation package to `DeviceId` in advanced hunting results, which supports D. The Incidents page also lists affected devices, evidence and an isolate action. The stem doesn't exclude it.

**Q146 (Needs verification).** Learn has the anomaly rule **UEBA Anomalous Failed Sign-in** (Entra sign-in logs, Windows event 4625). Anomaly rules appear under Analytics > Anomalies and are on by default. I found no Learn term "UEBA activity template", so I can't map option C to a documented object.

**Q152 (Ambiguous).** Windows security event collection by Defender for Servers plan settings belongs to the retired Log Analytics agent model. Learn now says Defender for Servers no longer uses the Log Analytics agent or AMA for most features; AMA remains for the 500-MB data ingestion benefit. In the current model, security events reach Sentinel through the Windows Security Events via AMA connector. The key is right for legacy only.

**Q153, Q167 (Correct).** Learn: **Common** includes a full user audit trail with 4624 and 4634. **Minimal** has no sign-out events (4634). For custom detections, a 24-hour frequency gives a 30-day lookback, 12-hour gives 48 hours, 3-hour gives 12 hours, hourly gives 4 hours. Agents beaconing every 50 hours over a 14-day window need the 24-hour frequency.

**Q154 (Needs verification).** Learn: managing custom detections needs the **Manage security settings** permission or the Security Administrator or Security Operator roles. Endpoint security policies are managed in Intune, and I did not confirm that Security Administrator covers them. A is plausible but half-verified.

**Q157, Q173 (Correct).** Learn: file indicators and deep analysis support **PE files**, including .exe and .dll. PDF, DOCX and XLSX aren't supported (an MS Q&A answer says the same; I treat that as supporting, not authoritative). Learn doesn't list .sys by name; it is a PE-format file, so A fits.

**Q158 (Correct).** Learn: Graph activity logs are "an audit trail of all HTTP requests that the Microsoft Graph service receives". All three listed tactics are Graph requests, so E fits.

**Q159 (Needs verification).** The exhibit lists four Microsoft security rules (Defender for Cloud, High, Create incident). Learn says these rules create incidents from alerts. I found no page covering how the unified Defender portal correlates or merges alerts into incidents for the four-rule case, so D isn't confirmed.

**Q161 (Partially correct).** Learn: **continuous access evaluation** revokes sessions in near real time on critical events (account disabled, password reset, refresh-token revocation, high user risk). CAE is on by default and is customized under Conditional Access session controls. C is the nearest option. The explanation ("Conditional Access policy can invalidate session") overstates how revocation works.

**Q163 (Needs verification).** My searches returned no Learn page on scoping Defender XDR deception rules, so I can't confirm "assign a tag". Treat the key as unverified.

**Q164 (Correct, with nuance).** Learn: regulatory compliance is a Defender CSPM capability. A separate Learn page says to onboard any Defender plan other than Servers Plan 1 or API Plan 1 to add standards. CSPM satisfies both. "Enable CSPM" is not the only fix.

**Q165 (Correct).** Learn: anomaly rules are in **Analytics > Anomalies** tab, with a Status filter for enabled/disabled.

**Q168 (Ambiguous).** Learn: the classic alert 2018 is now "Suspected pass-the-ticket attack" (Medium) in the Defender format. It describes a ticket stolen from one computer and reused on another. The page doesn't prescribe containment. "Without affecting users and devices" is self-contradictory, since D disables a user and quarantines a device. Needs a rewrite.

**Q169 (Correct).** Learn: scripts must be uploaded to the live response library before `run`. The unsigned-script setting is only needed for unsigned scripts, and this one is signed.

**Q170 / Q171 (Correct).** Learn (Export, configure, and view audit log records): the property list comes from the first 1,000 rows of AuditData. Records after that may have properties that don't become columns. Workarounds: narrow the search so fewer records return, or filter the Operations column to reduce rows before the JSON transform. Q170 increases the records, so it fails. Q171 filters the existing columns first, so it meets the goal.

**Q174 (Correct).** Learn's IdentityLogonEvents page: Logon type 8, **LDAP Cleartext**, "User authenticated using LDAP with a clear-text password (Simple authentication)".

**Q175 (Needs verification).** I found no Learn page stating that only IP entities can be labelled as IoC from the Sentinel incident page. Same gap as Q141 and Q142 in Batch 5. Q142 was rated Correct in Batch 5 on weaker evidence than I stated; I now treat it as Needs verification.

**Q176 (Correct).** Learn lists what the macOS investigation package contains: active connections, running processes and sign-in history. One portal action covers all three.

**Q147 (Correct).** Learn: multiple workspace view is opened by selecting workspaces and **View incidents**, with a 100-workspace limit. 50 workspaces fit. Sentinel in the Azure portal retires after March 31, 2027.

## Microsoft Learn evidence
| Questions | Page and link |
|---|---|
| 143 | How Defender for Cloud Apps helps protect your Microsoft 365 environment: https://learn.microsoft.com/defender-cloud-apps/protect-office-365 |
| 144 | Exclude machines from agentless scanning: https://learn.microsoft.com/azure/defender-for-cloud/exclude-machines-agentless-scanning ; Agentless machine scanning: https://learn.microsoft.com/azure/defender-for-cloud/concept-agentless-data-collection |
| 145, 163 | Create custom detection rules in Microsoft Defender XDR: https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| 146 | Anomalies detected by the Sentinel machine learning engine: https://learn.microsoft.com/azure/sentinel/anomalies-reference ; Enable UEBA: https://learn.microsoft.com/azure/sentinel/enable-entity-behavior-analytics |
| 147 | Work with incidents in many workspaces at once: https://learn.microsoft.com/azure/sentinel/multiple-workspace-view |
| 148, 162, 176 | Take response actions on a device (investigation package): https://learn.microsoft.com/defender-endpoint/respond-machine-alerts |
| 149 | Advanced hunting query best practices (join flavors): https://learn.microsoft.com/defender-xdr/advanced-hunting-best-practices |
| 151 | Enrich cloud discovery data with Microsoft Entra usernames: https://learn.microsoft.com/defender-cloud-apps/cloud-discovery-aad-enrichment |
| 152 | Defender for Servers: https://learn.microsoft.com/azure/defender-for-cloud/defender-for-servers-overview |
| 153 | Windows security event sets sent to Sentinel: https://learn.microsoft.com/azure/sentinel/windows-security-event-id-reference |
| 154, 160 | Configure alert notifications in Defender XDR: https://learn.microsoft.com/defender-xdr/configure-email-notifications ; Defender XDR unified RBAC permissions: https://learn.microsoft.com/defender-xdr/custom-permissions-details |
| 156, 158 | Access Microsoft Graph activity logs: https://learn.microsoft.com/graph/microsoft-graph-activity-logs-overview |
| 157 | Create file indicators: https://learn.microsoft.com/defender-endpoint/indicator-file |
| 161 | Continuous access evaluation: https://learn.microsoft.com/entra/identity/conditional-access/concept-continuous-access-evaluation |
| 164 | Assign regulatory compliance standards: https://learn.microsoft.com/azure/defender-for-cloud/assign-regulatory-compliance-standards ; What is CSPM: https://learn.microsoft.com/azure/defender-for-cloud/concept-cloud-security-posture-management |
| 165 | Work with anomaly detection analytics rules: https://learn.microsoft.com/azure/sentinel/work-with-anomaly-rules |
| 166 | Threat detection in Microsoft Sentinel: https://learn.microsoft.com/azure/sentinel/threat-detection |
| 167 | Create custom detection rules (Lookback): https://learn.microsoft.com/defender-xdr/custom-detection-rules |
| 168 | Defender for Identity classic alerts: https://learn.microsoft.com/defender-for-identity/alerts-mdi-classic ; Alerts in Defender format: https://learn.microsoft.com/defender-for-identity/alerts-xdr |
| 169 | Investigate entities using live response: https://learn.microsoft.com/defender-endpoint/live-response |
| 170, 171 | Export, configure, and view audit log records: https://learn.microsoft.com/purview/audit-log-export-records |
| 173 | Take response actions on a file (Deep analysis): https://learn.microsoft.com/defender-endpoint/respond-file-alerts |
| 174 | IdentityLogonEvents: https://learn.microsoft.com/defender-xdr/advanced-hunting-identitylogonevents-table |

**Not re-fetched this batch:** Q149 (Kusto union semantics), Q150 (Purview content search), Q155 (workbook query visual), Q172 (AIR vs manual isolation). Each rests on standard product behaviour with no known conflict.

## Corrected key changes from this batch
- Q151: D → B.
- Q144, Q145, Q152, Q168: key unreliable; rewrite stems.
- Q146, Q154, Q159, Q163, Q175: key unconfirmed.
- Q142 (Batch 5): reclassified from Correct to Needs verification.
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
| Total | 1–176 | 140 | 5 | 14 | 6 | 11 |

Next: Batch 7 starts at Q177.
