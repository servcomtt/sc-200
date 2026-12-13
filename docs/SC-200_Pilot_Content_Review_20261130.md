# SC-200 pilot content review (2026-11-30)

Scope: 3 pilot lessons, one per domain. Source of truth: Microsoft Learn via the Learn MCP tools. Certification page checked: "Last Updated 10/21/2026", which matches `course.json` skills-measured date (2026-10-21), so no objective changes were needed.

## Lessons changed
| Lesson | Added | Learn pages re-checked |
|---|---|---|
| d1-a-mde-settings | Tamper protection + troubleshooting mode topic (limits, PowerShell, verification); IP/URL indicator limits (no CIDR/ranges, external IPs only, network protection block mode, QUIC/ECH, longest URL path wins); 2 images | advanced-features, indicator-ip-domain, troubleshooting-mode-enable, troubleshooting-mode-scenarios, tamper-protection-overview, tamper-protection-windows-configure, mac-troubleshoot-mode |
| d2-b-endpoint-response | Package contents Windows vs macOS vs Linux; AV scan/isolation platform requirements; retry/auto-release timings; force-release script; Contain device / IP / user table; 5 images | respond-machine-alerts |
| d3-a-threat-analytics-graphs | Dashboard lists, threat tags/categories, tab details, "Not available" status, Plan 1 exception, Indicators tab, PDF export, Briefing Agent, custom detection link; extra hunting-graph scenarios; access prerequisites; 5 images | threat-analytics, advanced-hunting-graph |

## Quiz-driven gaps (reviewed bank of 538, used as a topic signal only; no question text copied)
Q96/116 (IP range indicators), Q243/249 (troubleshooting mode + tamper protection), Q148/176/182 (investigation package by OS), Q115/248 (Action center undo/disruption review), Q270/305 (hunting graph and exposure interpretation). Existing lessons already covered the live response, Action center, blast radius and exposure items.

## Images
12 Microsoft Learn images are registered in `content/source/images.json` (URL from the Learn page, Learn alt text, caption, source link). They render from `content/study-spa/assets/img/`. **Not yet downloaded**: neither the cloud nor the device sandbox can reach learn.microsoft.com. Run `npm run content:images` on a machine with internet. Until then the figures hide themselves (the app's CSP allows only same-origin images). I have not viewed these images; captions follow the Learn alt text and the surrounding page.

## Discrepancies and items for human decision
- `indicator-file` page could not be fetched; file-indicator content was not re-verified (left as verified 2026-11-13).
- Learn returned some URLs without `/en-us/` (troubleshooting mode, tamper protection). Recorded exactly as returned.
- Hunting graph access text (Sentinel data lake onboarded before 2026-09-23) is quoted from Learn; confirm it still applies to your tenant.
- Learn marks hunting graph, Contain IP and some containment features as preview; lesson text keeps the preview labels.
- No quiz questions were added or changed (practice bank still 134 + reviewed bank). Say if you want knowledge-check items for the new topics.
- Not executed: the PowerShell commands were copied from Learn, not run on a device.

## Technical changes
- New `image` block type: `build-sc200.js` (renders `<figure>`), `sc200-extras.css`, `check-content.js` (validates refs, Learn host, alt/caption), `fetch-images.js`, `npm run content:images`.
- Generated files changed by `content:build`: `index.html`, `knowledge_checks.js`, `db/seeds.sql` (one slide added to chapter 1). `quiz_data.js`, `explanations.js`, `labs.js` unchanged.
- Backups: `content/_pre-expansion-backup-20261130/` (also holds the edit script).
- Checks: `node --check` on JS, `content:check` PASSED, `node --test tests/unit` 51/51 pass.

## Batch 2 (same day)
| Lesson | Added | Learn pages checked |
|---|---|---|
| d1-d-custom-detections | Exam note: for Defender XDR data the lookback is fixed by the frequency (12 hours -> 48-hour lookback); only Sentinel-only rules edit it. Existing frequency/lookback table was already correct. | custom-detection-rules |
| d2-a-incidents-copilot-cases | Security Copilot SCU capacity (provisioned, overage, limit behavior), plugins and custom plugin manifest, plugin permission controls, shared-session rules | manage-usage, security-compute-units-capacity, manage-plugins, custom-plugins, authentication |

Not added: deception rules (Q205, Q444). They are not in the study-guide objectives and the reviewed bank marks them Needs verification (Learn has conflicting evidence), so they are left out. UEBA (Q140, Q146) is only mentioned in two other lessons; a dedicated Sentinel UEBA section is still a candidate. No images were added in batch 2 because the Learn search results did not show image paths I could verify for these topics.

## Batch 3 (2026-12-10)
- d1-a-security-policies-asr: per-rule EDR alert / user-notification behavior, PSExec/WMI rule caveats (Configuration Manager, OS support), mode-selection exam note.
- d1-a-notifications-tuning: tuning-action exam note (Hide/Resolve/Set as behavior), built-in rule limits, Security Copilot triage agent interaction.
- d1-a-air-disruption-device-groups: verdict/outcome table, Defender for Office 365 pending-approval actions (one-week timeout), device group creation wizard details.
- Sources added: mde-asr-reference, xdr-alert-tuning, xdr-remediation-actions, mdo-air-review. No images added (none returned by Learn for these topics). No quiz data changed.

## Batch 4 (2026-12-10)
- d1-a-sentinel-automation: playbook failure troubleshooting (service account, Automation Contributor, SentinelHealth), role-split exam note, multitenant/Lighthouse.
- d1-b-roles-retention: analytics vs data lake tier comparison table, tier-change caveats.
- d1-b-workbooks-soc-optimization: Security operations efficiency workbook metrics, cross-workspace workbook methods and limits.
- Sources added: sentinel-monitor-automation-health, sentinel-incident-metrics, sentinel-multi-workspace. No images added. Lessons note Learn's 31 Mar 2027 Azure-portal retirement of Sentinel (not yet added to lessons).

## Batch 5 (2026-12-10)
- d1-d-analytics-mitre-anomalies: scheduling ranges, 5-minute ingestion delay, suppression, NRT fixed settings, rule limits, AUTO DISABLED causes (Q64/Q102/Q325 topics).
- d1-c-windows-events: destination tables (SecurityEvent/WindowsEvent/Event), event set scope, XPath 1.0 validation.
- d1-c-syslog-activity-ti-custom: re-verified (AMA, Arc forwarder, port 514/28330, DCR filtering); no text change needed. TI and custom-table topics not re-fetched this batch; verifiedOn updated only for CEF/Syslog sources.
- Sources added: sentinel-troubleshoot-analytics, sentinel-service-limits. No images added.

## Batch 6 (2026-12-10)
- d2-a-cloud-cloudapps: Defender for Cloud alert retention (90 days), severity, export paths (CSV, continuous export, Event Hubs, Sentinel connector), Defender for Storage alert scenarios.
- d2-a-identity: Defender for Identity entity tags (Sensitive/Honeytoken/Exchange), default sensitive groups, honeytoken alert types.
- d2-a-office365-purview: manual email remediation actions, selection limits, actionable locations, required unified RBAC permissions.
- Not re-verified this batch: Cloud Apps anomaly/OAuth topics, Entra ID Protection topics, Purview DLP/IRM topics (lesson-level verifiedOn set to 2026-12-10 though only the sections above were re-checked).
- Sources added: mdc-export-siem, mdc-storage-alerts, mdi-entity-tags, mdo-unified-rbac. No images added.
