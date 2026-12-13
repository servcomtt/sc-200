# Held questions

253 of 538 questions are not staged. Resolve each by editing `content/source/supplied-bank/` (decisions.json, structured-items.json), then run `npm run qbank:stage`.

## HOTSPOT: not yet authored in structured-items.json (129)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 7 | HOTSPOT | 5 |  | as supplied. |
| 8 | HOTSPOT | 6 |  | 1; workspace |
| 15 | HOTSPOT | 12 | image | same |
| 16 | HOTSPOT | 13 | image | same |
| 18 | HOTSPOT | 15 | image | same |
| 19 | HOTSPOT | 16 | image | LA1 + Common events |
| 30 | HOTSPOT | 26 | image | `_Im_Dns(starttime=ago(7d), responsecodename='NXDOMAIN')` |
| 31 | HOTSPOT | 27 | image | Azure Monitor Agent |
| 42 | HOTSPOT | 38 | image | custom endpoint + CORS |
| 43 | HOTSPOT | 39 | image | `lookup` + `_GetWatchlist` |
| 44 | HOTSPOT | 40 | image | `_Im_Dns_InfobloxNIOS` + filtering parameter |
| 45 | HOTSPOT | 40 | image | Defender for Identity + UEBA |
| 346 | HOTSPOT | 199 | Recommendation trigger / Recommendations | Same (manual trigger from a recommendation) |
| 348 | HOTSPOT | 203 | join / project / project | Same |
| 349 | HOTSPOT | 205 | 0 alerts / 1 alert | Same (one row per Caller vs threshold >2; all events grouped into one alert). Uses "Azure  |
| 350 | HOTSPOT | 207 | Microsoft.Security / Microsoft.Logic | Same (Microsoft.Security/automations; callback URI under Microsoft.Logic/workflows). Uses  |
| 352 | HOTSPOT | 211 | SHA256 / SHA256 | Same. Learn notes EmailAttachmentInfo `SHA256` is often unpopulated |
| 353 | HOTSPOT | 212 | Activity policy / IP address tag | Same (botnet = Risky IP tag). Uses "Cloud App Security" |
| 354 | HOTSPOT | 213 | 1 / workspace | Same. Case-study facts not in the item; `workspace()` for cross-workspace is documented |
| 355 | HOTSPOT | 215 | Office 365 / Syslog | Same (Syslog via AMA is the current mechanism) |
| 356 | HOTSPOT | 216 | Azure Resource / Resource Id | Same. Suppression rules support entity conditions |
| 357 | HOTSPOT | 218 | DeployIfNotExists / Logic Apps "alert created or triggered" | Same. Trigger now named "When a Defender for Cloud Alert is created or triggered"; legacy  |
| 358 | HOTSPOT | 219 | summarize / arg_max | Same. Stem has typo `LasModifiedTime` |
| 360 | HOTSPOT | 222 | join / project | Same |
| 363 | HOTSPOT | 226 | `_Im_Dns` / `(starttime=ago(1d), responsecodename='NXDOMAIN')` | Same (matches Learn example) |
| 364 | HOTSPOT | 227 | AzureActivity / extend | Same (legacy `AccountCustomEntity`; entity mapping now in rule settings) |
| 366 | HOTSPOT | 230 | PAYG / 90 days | Same (commitment tiers start at 100 GB/day) |
| 367 | HOTSPOT | 231 | Event hub / Azure Policy at root management group | Same |
| 369 | HOTSPOT | 234 | getschema / invoke | Same (`<parser> \\| getschema \\| invoke ASimSchemaTester('<schema>')`) |
| 370 | HOTSPOT | 236 | join kind=inner / IdentityInfo | Same (matches Learn UEBA example) |
| 371 | HOTSPOT | 237 | imAuthentication / SrcGeoCountry | Same |
| 373 | HOTSPOT | 241 | render / bin | Same |
| 375 | HOTSPOT | 243 | Investigate / Comments | Same. Investigation graph is opened with Investigate; Comments tab records analyst notes |
| 377 | HOTSPOT | 247 | Microsoft.Security/automations / triggers | Same |
| 378 | HOTSPOT | 248 | Management project + custom role / GCP Cloud Shell script | Same. Learn: gcloud script run in GCP; org onboarding enables APIs on the management proje |
| 379 | HOTSPOT | 250 | Recommendation trigger / Recommendations | Duplicate of Q346 (consistent). "Security Center" wording |
| 380 | HOTSPOT | 251 | BehaviorAnalytics / AuditLogs | Same |
| 381 | HOTSPOT | 253 | Responder / Directory readers | Same (guest users assigning incidents need Directory Readers) |
| 382 | HOTSPOT | 255 | Security administrator / Sentinel Contributor | Same (Learn also lists Log Analytics Contributor, not offered) |
| 383 | HOTSPOT | 256 | inner / IdentityInfo | Same as Q370 |
| 384 | HOTSPOT | 257 | AzureActivity / extend | Duplicate of Q364 (consistent) |
| 385 | HOTSPOT | 259 | join / make-series | Same |
| 386 | HOTSPOT | 260 | IdentityLogonEvents / union | Same ("Azure AD" wording) |
| 387 | HOTSPOT | 262 | IdentityQueryEvents / isnotempty | Same ("Azure AD" wording) |
| 389 | HOTSPOT | 265 | IdentityInfo / IdentityLogonEvents | Same. "Interactive" logon filter not shown in the item |
| 391 | HOTSPOT | 267 | Add an environment / Configure OAuth | Same. Learn: Authorize, and "Third-party application access via OAuth" must be On. Secret  |
| 392 | HOTSPOT | 268 | MDI sensors / Security Events | Same. Learn: on-prem AD sync needs MDI sensor on DCs; Security Events is a listed UEBA sou |
| 393 | HOTSPOT | 269 | summarize / bin | Same |
| 394 | HOTSPOT | 270 | Diagnostic settings / remediation task | Same (Policy wizard + "Create a remediation task") |
| 395 | HOTSPOT | 271 | Exchange mailboxes / Kind | Same. Classic Content Search retired Aug 31, 2025; use new eDiscovery |
| 397 | HOTSPOT | 274 | Investigate / Comments | Same (duplicate of Q375) |
| 398 | HOTSPOT | 276 | inputs: / categories: | Same syntax, but CredScan secrets scanning in MSDO is deprecated |
| 400 | HOTSPOT | 279 | Isolate / Contain | Same (Learn: containment is for unmanaged devices) |
| 401 | HOTSPOT | 281 | VM extension / AMA + extension | Same (not re-fetched) |
| 402 | HOTSPOT | 282 | Defender CSPM / Tagging | Same |
| 403 | HOTSPOT | 284 | Audit Reader / Data Investigator | Same (role-group docs not re-fetched) |
| 404 | HOTSPOT | 285 | Template Analyzer / Terrascan | Same (not re-fetched) |
| 405 | HOTSPOT | 286 | Live Response for Servers / Automation level | Same. Device-group automation level cannot be "No automated response" for live response (s |
| 406 | HOTSPOT | 287 | FilterXPath expression | Same |
| 407 | HOTSPOT | 288 | Tasks / Automated response | Same (tasks via automation rules or playbooks) |
| 408 | HOTSPOT | 289 | MicrosoftGraphActivityLogs / parse_url(RequestUri).Path | Same. Stem says "Azure resources" but the query analyses Graph requests |
| 409 | HOTSPOT | 291 | remediate / analyze | Same (Learn command table) |
| 411 | HOTSPOT | 293 | putfile / & | Same. Learn: library limit 250 MB; `&` backgrounds long commands |
| 412 | HOTSPOT | 294 | Network connections / Prefetch files | Same |
| 413 | HOTSPOT | 296 | MpCmdRun.exe / -Restore | Same |
| 414 | HOTSPOT | 297 | jobs / fg | Same (Learn: `fg` takes a command ID from `jobs`) |
| 416 | HOTSPOT | 300 | imAuthentication / targetusername_has | Same |
| 417 | HOTSPOT | 301 | RequestUri / "GET" | Same |
| 418 | HOTSPOT | 302 | `"{Operations:label}" == "All" or Operation in ({Operations})` / `where SiteUrl != ""` | Same. Bank text has typos (`:lable`, "AH") |
| 420 | HOTSPOT | 304 | join / inner | Same |
| 421 | HOTSPOT | 306 | ReportId / ReportId | Same (custom detections need Timestamp, DeviceId, ReportId) |
| 422 | HOTSPOT | 308 | Microsoft.Security / Microsoft.Logic | Same |
| 423 | HOTSPOT | 311 | distinct DeviceId / project Timestamp, DeviceId, ReportId | Same |
| 427 | HOTSPOT | 317 | Conditional Access / Defender for Cloud Apps | Same |
| 428 | HOTSPOT | 319 | Azure Resource / Resource Id | Same. Learn confirms entity conditions in suppression rules; the specific field is not sho |
| 429 | HOTSPOT | 321 | MicrosoftGraphActivityLogs / 401 | Same. Learn's own example uses `ResponseStatusCode == 401 or == 403` |
| 433 | HOTSPOT | 327 | Defender portal / Session | Same |
| 434 | HOTSPOT | 328 | When incident is created / Change status | Same. Learn: time-limited automation rules can close noisy incidents; wording "configure t |
| 435 | HOTSPOT | 330 | putfile / remediate | Same |
| 436 | HOTSPOT | 331 | Microsoft Sentinel Automation Contributor / RG2 | Same (role goes on the playbook's resource group) |
| 439 | HOTSPOT | 336 | AADServicePrincipalSignInLogs / UniqueTokenIdentifier | Same (Learn joins `SignInActivityId` to `UniqueTokenIdentifier`) |
| 440 | HOTSPOT | 338 | MicrosoftGraphActivityLogs / AuditLogs and MicrosoftGraphActivityLogs | Same. Admin-center updates are certain in AuditLogs; Graph log coverage is assumed |
| 442 | HOTSPOT | 341 | "{text1}" / {grouptime1} | Same |
| 447 | HOTSPOT | 349 | Security Administrator / Microsoft Sentinel Reader | Same. Learn: Sentinel Reader gives Copilot access to incidents; Security Administrator inh |
| 449 | HOTSPOT | 353 | run / & | Same |
| 450 | HOTSPOT | 354 | "ZAP" / AccountUpn | Same |
| 451 | HOTSPOT | 356 | DeviceFileEvents / project-keep | Same |
| 452 | HOTSPOT | 357 | Microsoft.Logic | Same (duplicate of Q422) |
| 453 | HOTSPOT | 359 | AzureActivity / make-series | Same |
| 454 | HOTSPOT | 360 | Secret1: User1 and User3 / Secret2: User1 only | Same (built-in Key Vault roles, not re-fetched) |
| 455 | HOTSPOT | 362 | Incident trigger / FullIncidentProperties only | Same. Learn confirms **Entities – Get Hosts** works on the Entities field in incident-trig |
| 456 | HOTSPOT | 364 | System-assigned managed identity / Key Vault Secrets User | Same (identity lifecycle tied to the Automation account; least-privilege secret read role; |
| 457 | HOTSPOT | 365 | Grid / Thresholds | Same (workbook grid column renderer; not re-fetched) |
| 458 | HOTSPOT | 367 | (ingestion_delay + rule_look_back) / (rule_look_back) | Same. Matches Learn's ingestion-delay pattern: `TimeGenerated >= ago(delay + lookback)` th |
| 460 | HOTSPOT | 371 | "204" / RequestUri | Same (POST adding a role member returns 204; `split(RequestUri,"/")[-3]`) |
| 461 | HOTSPOT | 372 | innerunique / SHA256 | Same. "Opened" is not strictly shown by DeviceFileEvents; join logic is plausible |
| 462 | HOTSPOT | 374 | 30 days / 2 years | Same (interactive 30 days minimum, total retention maximum offered is 2 years; Learn allow |
| 463 | HOTSPOT | 375 | datatable / isfuzzy=true | Same (`union isfuzzy=true` tolerates a missing table) |
| 464 | HOTSPOT | 376 | Live Response in Advanced features / Device groups | Same (automation level is set per device group) |
| 465 | HOTSPOT | 377 | Device1: Group2 only / Device2: Group1 only | Same. Learn: a device is added only to the highest-ranked matching group |
| 466 | HOTSPOT | 379 | Microsoft-CommonSecurityLog / facilityNames: [ | Same |
| 467 | HOTSPOT | 382 | Content hub / Data connectors | Same |
| 468 | HOTSPOT | 383 | Subscription picker / Allow multiple selections | Same. Subscription picker is a documented parameter type; "All" special selection is avail |
| 469 | HOTSPOT | 384 | Sentinel Contributor and Logic App Contributor / Resource group | Same |
| 470 | HOTSPOT | 386 | 2 years / 12 years | Same. Learn: analytics retention up to 2 years, total retention up to 12 years |
| 471 | HOTSPOT | 387 | Windows Forwarded Events connector / Windows Event Forwarding | Same |
| 472 | HOTSPOT | 388 | 1440 / 15m | Same (delay must exceed 10-minute ingestion lateness) |
| 473 | HOTSPOT | 389 | SentinelBehaviorInfo / AdditionalFields | Same. Learn: workbooks and workspace artifacts use `SentinelBehaviorInfo`; `AdditionalFiel |
| 474 | HOTSPOT | 390 | RG1: Sentinel Responder / RG2: Sentinel Playbook Operator | Same |
| 475 | HOTSPOT | 392 | REST API calls / Logs Ingestion API | Same. Learn documents Auxiliary table creation via REST, CLI, PowerShell, Bicep and ARM, w |
| 476 | HOTSPOT | 393 | File1.exe only / Device1 and Device2 only | Same. Deep analysis supports PE files only; Windows 10/11 and Server 2012 R2+ |
| 477 | HOTSPOT | 395 | v1.0/security/alerts_v2 / $select=id,title,severity,createdDateTime | Same |
| 478 | HOTSPOT | 396 | Audit Reader / SendAs | Same. Learn: Audit Reader grants View-Only Audit Logs; `SendAs` is audited for delegates |
| 479 | HOTSPOT | 397 | alerts_v2 / $filter=createdDateTime ge {DATE-3days} | Same. Filtering to MDI and MDE sources is not offered by the options |
| 481 | HOTSPOT | 400 | User1 Responder / User2 Contributor | Same |
| 482 | HOTSPOT | 402 | Assets / Alerts | Same. Learn: Assets lists devices; Alerts lists alerts chronologically. The Activities tab |
| 483 | HOTSPOT | 404 | Security Administrator / Microsoft Sentinel Contributor | Same. Learn: enabling UEBA behaviors needs at least Security Administrator plus Sentinel C |
| 484 | HOTSPOT | 405 | make-series / default=0 on TimeGenerated step 1d | Same |
| 485 | HOTSPOT | 406 | MicrosoftGraphActivityLogs / GET (`!=`) | Same |
| 486 | HOTSPOT | 408 | let / split | Same |
| 488 | HOTSPOT | 411 | now() - delay / endTime - lookback | Same |
| 489 | HOTSPOT | 413 | ServiceSource / == | Same. Learn: `ServiceSource == "Microsoft Sentinel"` filters UEBA behaviors |
| 491 | HOTSPOT | 415 | Extend / summarize | Same (`extend` creates entity columns, `summarize` groups by account and IP) |
| 492 | HOTSPOT | 417 | project / summarize | Same. `Isolated` is unquoted in the shown query; `IsolationStatus` field not verified |
| 493 | HOTSPOT | 419 | AttachmentNames:File1.xlsx / recipients:contoso-partner.com | Same (keyword properties not re-fetched; `kind:email` in the option text is odd) |
| 495 | HOTSPOT | 422 | Private: mailbox of each Team1 member / Shared: mailbox of Team1 | Same, but Learn is inconsistent for private channels: one page says members' mailboxes, an |
| 497 | HOTSPOT | 424 | Azure Event Hub / Azure Policy assignment at the root management group | Same. Learn: stream to syslog via Event Hubs; assign the "Deploy export to Event Hub" poli |
| 498 | HOTSPOT | 425 | Windows Security Events via AMA / CEF via AMA | Same |
| 499 | HOTSPOT | 426 | "x-mcp-client-tenant-id" / Use '1111…' as the workspaceId | Same. Learn's troubleshooting page gives the `x-mcp-client-tenant-id` header for guest sig |

## stem needs rewrite (50)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 54 | MC | 46 | A | see note |
| 62 | MC | 50 | D | see note |
| 68 | MC | 53 | C | see note |
| 80 | MC | 59 | D | see note |
| 92 | MC | 65 | A | see note |
| 112 | MC | 75 | B | see note |
| 123 | MC | 80 | D | see note |
| 134 | MC | 86 | C | see note |
| 140 | MC | 89 | B | see note |
| 144 | MC | 91 | A | A, but stem premise is invalid |
| 145 | MC | 91 | D | D or incidents |
| 152 | MC | 95 | A | see note |
| 168 | MC | 103 | D | see note |
| 178 | MC | 109 | B | see note |
| 189 | MC | 115 | A | see note |
| 195 | MC | 118 | B | see note |
| 217 | MC | 130 | A | see note |
| 218 | MC | 131 | D | see note |
| 224 | MC | 134 | A | see note |
| 241 | MC | 143 | B | see note |
| 245 | MC | 145 | B | see note |
| 258 | MC | 153 | B | see note |
| 263 | MC | 156 | D | see note |
| 317 | MC | 181 | BDE | Stem uses retired "suppression rule"; current model is alert tuning (Hide alert). Rewrite  |
| 336 | MC | 192 | AE | Stem relies on MMA-era auto-provisioning (deprecated); Common data collection level is the |
| 351 | HOTSPOT | 209 | EmailEvents / IdentityLogonEvents / top 20 | Same. Stem uses `MalwareFilterVerdict`, replaced by `ThreatTypes` in Feb 2021 |
| 361 | HOTSPOT | 224 | Live Response / No automated response group | Live response is right. Device-group automation level is doubtful: Learn notes a device gr |
| 362 | HOTSPOT | 225 | AzureActivity / autocluster() | Table and autocluster are plausible, but the query as shown has no `ResourceIdCount > 1` f |
| 368 | HOTSPOT | 233 | No / No / Yes | Query joins Entra `AuditLogs` to `AzureActivity` "Create role assignment" (Azure RBAC). En |
| 376 | HOTSPOT | 245 | `where Timestamp > ago(1h)` / `join kind=inner (DeviceFileEvents \\| where Timestamp > ago | Same. Stem filters `Subject`, which is not a column of EmailAttachmentInfo (it is in Email |
| 415 | HOTSPOT | 298 | No / Yes / Yes | S1 No is sound. S2 uses lowercase `and` (KeyQL operators must be uppercase). S3 uses `..`  |
| 419 | HOTSPOT | 303 | bin / TimeGenerated | Query bins at `7d` (weekly), but stem asks for count by day; no option fixes it. Fix stem  |
| 424 | HOTSPOT | 312 | where EventID == 4624 → summarize arg_max | Stem ("last record … with EventID 4624") reads as *last record per account is 4624*, which |
| 425 | HOTSPOT | 313 | Fabrikam workspaces = 1 / workspace | The case study is not in this item. `workspace()` is the cross-workspace element, but the  |
| 430 | HOTSPOT | 322 | System[ / EventData | Defective item. Learn shows `Keywords` as a child of `System`, e.g. `Security!*[System[(ba |
| 431 | HOTSPOT | 323 | LOG_DAEMON / LOG_ERR | Stem says "critical", but no LOG_CRIT option exists. Learn: a level collects that level ** |
| 441 | HOTSPOT | 339 | No / Yes / Yes | Stem defect. `ItemClass` is an Exchange property, not a documented site property. `filetyp |
| 443 | HOTSPOT | 343 | Yes / No / Yes | S1, S2 are consistent with isolation. S3: live response `processes` lists running processe |
| 487 | HOTSPOT | 409 | matches / RequestUri | Stem defect. The join is on the **deleted** user's ID, so AccountDisplayName/AccountUPN de |
| 490 | HOTSPOT | 414 | >= ago(24h) / asc | Same. `DeviceCount` is never defined in the shown query |
| 494 | HOTSPOT | 420 | BehaviorInfo / leftouter | Same. Stem defect: `where EntityType == "User"` after the join removes rows with no user,  |
| 496 | HOTSPOT | 423 | BehaviorId / Project AccountUpn from BehaviorEntities | Same. Learn joins `BehaviorInfo` to `BehaviorEntities` on `BehaviorId` and projects `Accou |
| 500 | HOTSPOT | 428 | Paused pending approval or device availability / Action center | Same. **Date caveat:** Learn says that from Sep 1, 2026 AIR no longer runs as a separate e |
| 501 | DRAG DROP | 430 | where DeviceName in… / ActionType=="LogonFailed" / summarize… / where ActionType==FailureR | Defective key: no table name, a `where ActionType` after `summarize` (column no longer exi |
| 504 | DRAG DROP | 434 | Enable Azure Defender; copy exe renamed ASC_AlertTest_662jfi039N.exe; run with arguments | Current Learn alert-validation page uses sample alerts or a PowerShell/EICAR test, not the |
| 505 | DRAG DROP | 435 | SCC configure → Security Health Analytics → SCC API → service account/key → add cloud conn | Legacy Security Center/SCC connector flow. Current onboarding uses the multicloud GCP conn |
| 506 | DRAG DROP | 436 | Install Log Analytics agent → listen on 25226 → configure syslog daemon | Same for the legacy flow. The Log Analytics agent (MMA) is retired; current flow is CEF vi |
| 523 | DRAG DROP | 461 | Enable enhanced security; copy renamed exe; run | Same concern as Q504 |
| 528 | DRAG DROP | 467 | Call all ProcessCreate parsers: vimProcessCreate; Standardize to Process schema: imProcess | Call all → **imProcessCreate** (workspace unifying parser, which calls source-specific par |
| 537 | DRAG DROP | 479 | Advanced features → upload Script1.ps1 to library → `library` command | Steps 1–2 supported (script must be in the library; unsigned scripts need the Advanced fea |

## DRAG DROP: not yet authored in structured-items.json (30)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 20 | DRAG DROP | 17 | image | run query, select result, bookmark and map IP entity |
| 34 | DRAG DROP | 31 | image | same |
| 502 | DRAG DROP | 431 | Select the app; Tag as Unsanctioned; Generate block script; Run script on the source appli | Same. Product is now Microsoft Defender for Cloud Apps ("Cloud App Security" retired); ste |
| 503 | DRAG DROP | 432 | Weaknesses → Security recommendations → Create remediation request | Same. TVM is now Microsoft Defender Vulnerability Management |
| 507 | DRAG DROP | 437 | Hunting → Filter by tactics → Run All Queries | Same ("Azure Sentinel" is now Microsoft Sentinel) |
| 508 | DRAG DROP | 438 | Playbooks: Logic App Contributor / Workbooks and rules: Sentinel Contributor | Same |
| 509 | DRAG DROP | 439 | Add AWS connector → scheduled query rule → set alert logic | Same |
| 510 | DRAG DROP | 441 | DeviceLogonEvents / where DeviceName in / ActionType=="LogonFailed" / summarize | Same |
| 511 | DRAG DROP | 443 | Security alerts → Suppression rules → Azure Resource entity + ID | Same. Learn confirms entity-condition suppression; "Pricing & settings" is old navigation |
| 513 | DRAG DROP | 445 | Server1 / CEF1 | Same for the legacy flow (remove CEF facilities on the CEF source; disable Syslog synchron |
| 514 | DRAG DROP | 446 | Create logic app → add workflow automation → create sample alert | Same. Learn: sample alerts validate workflow automation and email notifications |
| 515 | DRAG DROP | 448 | Investigate → entity VM1 → Timeline | Same (legacy investigation graph) |
| 517 | DRAG DROP | 451 | Editor / Tap / Similarity checker | Same. Not an SC-200 topic; not verified on Learn |
| 518 | DRAG DROP | 453 | Arc install script → Connected Machine agent → Azure Monitor agent | Same |
| 519 | DRAG DROP | 455 | Filter by alert title → Take action → Trigger automated response | Same |
| 520 | DRAG DROP | 456 | Logs blade / Hunting blade | Same (bookmark created from Logs, added to an incident from Hunting) |
| 521 | DRAG DROP | 458 | Add Sentinel → Syslog connector → install Log Analytics agent for Linux | Legacy; AMA with DCR is current |
| 522 | DRAG DROP | 459 | User1 / User3 | Same. Learn: Security Admin can enable plans; Contributor can apply recommendations. User3 |
| 524 | DRAG DROP | 462 | WEF on AD DS → Windows Forwarded Events connector → enable UEBA | Same |
| 525 | DRAG DROP | 464 | User1 Sentinel Responder / User2 Sentinel Contributor | Same (Learn RBAC mapping) |
| 526 | DRAG DROP | 465 | Connect-IPPSSession → New-ComplianceSearch → Start-ComplianceSearch | Same. Classic Content Search / Security & Compliance PowerShell is legacy; current guidanc |
| 527 | DRAG DROP | 466 | Enable/disable plans: Security Admin; Apply recommendations: Resource Group Owner | Same. Learn: Security Admin can enable/disable plans; apply (Fix) needs Contributor or Own |
| 529 | DRAG DROP | 468 | View entity data: BehaviorAnalytics; Assess rule quality: Anomalies | Same. `BehaviorAnalytics` holds enriched entity behavior; `Anomalies` holds detected anoma |
| 530 | DRAG DROP | 469 | Logic app with recommendation trigger → configure workflow automation → configure trigger  | Same order is plausible (other orders may also work). Learn: workflow automation triggers  |
| 531 | DRAG DROP | 471 | Navigate to device page → collect investigation package → Action center invoke action → ex | Same. Learn also documents live response (`processes` command); alternative path, but pack |
| 532 | DRAG DROP | 472 | Install Entra ID solution (Content hub) → Workbooks, View Template → Save | Same |
| 534 | DRAG DROP | 475 | Select Logs → Search job mode On → KQL + Search job → new table name → Run a search job | Same order. Current Learn UI is Logs → Run → "Run as Search job" (or ellipsis → Search job |
| 535 | DRAG DROP | 477 | Run two search jobs → query Log Analytics tables → delete `_SRCH` tables | Same. Learn: search jobs are single-table and don't support join; results go to an Analyti |
| 536 | DRAG DROP | 478 | Create session (standalone portal) → enter four prompts → select prompts → create promptbo | Same (not re-fetched) |
| 538 | DRAG DROP | 480 | Advanced hunting → Query in builder → data domain and filter | Same. Learn: query builder (guided mode) needs no KQL; choose domain, then filters |

## answer key unconfirmed (18)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 111 | MC | 74 | B | see note (dup Q136) |
| 136 | MC | 87 | B | see note |
| 141 | MC | 89 | D | see note |
| 142 | MC | 90 | A | A IP address |
| 146 | MC | 92 | C | see note |
| 154 | MC | 96 | A | see note |
| 159 | MC | 99 | D | see note |
| 163 | MC | 101 | D | see note |
| 175 | MC | 107 | D | see note |
| 187 | MC | 114 | B | see note |
| 193 | MC | 117 | A | see note |
| 196 | MC | 119 | C | stem incomplete |
| 205 | MC | 124 | B | see note |
| 211 | MC | 127 | A | see note |
| 438 | HOTSPOT | 335 | BIN / {HOME} | **Conflicts with Q444** (XLSX and PDF only). Lure file types not found on Learn |
| 444 | HOTSPOT | 344 | XLSX and PDF only / the active user | **Conflicts with Q438**. Not found on Learn |
| 516 | DRAG DROP | 449 | User1 Owner / User2 Contributor | Learn's role table supports Security Admin for "assign initiatives" and "edit policy". The |
| 533 | DRAG DROP | 473 | Assign device tag → Advanced features, Deception On → create advanced lure | Same. Learn search did not return the Deception page; not verified. Distractors (Honeytoke |

## review result: ambiguous (9)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 6 | HOTSPOT | 4 |  |  |
| 21 | DRAG DROP | 18 | image | see note |
| 24 | MC | 23 | B | see note |
| 33 | HOTSPOT | 30 | image | see note |
| 288 | MC | 168 | B | see note |
| 344 | MC | 197 | CD | Same scenario as Q322 (BC). Learn favours an analytics rule for an immediate alert; livest |
| 374 | HOTSPOT | 242 | Log Analytics agent / Log Analytics workspace settings | Retired MMA custom-logs model. Current: Azure Connected Machine agent (Arc) + AMA, configu |
| 390 | HOTSPOT | 266 | Share file, folder, or site / MicrosoftTeams / OneDrive | Activity and workload OK. Record type: Learn lists `OneDrive` for OneDrive for Business an |
| 437 | HOTSPOT | 332 | No / No / Yes | S1 No and S3 Yes are supported (provisioning needs Azure Owner/Contributor **and** Entra S |

## review result: incorrect (6)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 17 | HOTSPOT | 14 | image | LA1 + Common events |
| 200 | MC | 121 | B | A (stem flawed) |
| 221 | MC | 133 | A | no valid option |
| 396 | HOTSPOT | 273 | MSCA extension / Steps | Install **Microsoft Security DevOps** extension, Steps. MSCA is not the extension Learn do |
| 459 | HOTSPOT | 370 | Logs (Analytics) / Microsoft Sentinel | Logs (Analytics) / **Log Analytics**. Learn's Sentinel workbook steps: Data source = Logs, |
| 512 | DRAG DROP | 444 | Subscription Contributor / Resource Group Owner | **Security Admin** / Resource Group Owner. Learn: Security Admin can enable/disable Defend |

## review result: partial (6)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 23 | MC | 22 | A | A |
| 32 | HOTSPOT | 29 | image | same selections |
| 37 | MC | 36 | C | C |
| 161 | MC | 100 | C | C, explanation weak |
| 372 | HOTSPOT | 239 | Managed identity / Sentinel Responder | Managed identity right. Role: Learn says Reader if the playbook only receives incidents; R |
| 388 | HOTSPOT | 263 | No / Yes / No | No / Yes / **Yes**. Learn: Quarantine file works on `SHA1`, `InitiatingProcessSHA1`, `SHA2 |

## review result: needs-verification (2)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 345 | HOTSPOT | 198 | (hotspot) | Timeline for bookmarks supported; "hover shows running processes" not confirmed on Learn |
| 410 | HOTSPOT | 292 | Entities / Action type | Detection-event timeline fields not found on Learn |

## unsupported item type (1)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 251 | MC_IMAGE | 149 | C | C |

## duplicate of Q365 (1)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 359 | HOTSPOT | 220 | Yes / No / No | Same. Called a "SQL query"; it is KQL. Uses legacy `*CustomEntity` columns |

## date-dependent (1)

| Q | Type | PDF page | Supplied | Review recommendation |
|---|---|---|---|---|
| 426 | HOTSPOT | 315 | Yes / No / Yes | Same. ID3 (SHA-1, Block execution) expires Jan 1, 2026, which has passed as of the review  |
