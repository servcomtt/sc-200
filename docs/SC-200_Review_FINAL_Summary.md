# SC-200 Q&A Review – Final Reconciliation

- Source: `SC-200_Q&A_16NOV2026.pdf` – 481 pages, 538 questions, third-party bank (not official Microsoft content)
- Review date: 2026-11-29 | Study guide: Skills measured as of Oct 21, 2026
- Method: documentation-based review against Microsoft Learn. No KQL, PowerShell or portal steps were executed. HOTSPOT and DRAG DROP answers were read from page images. Per-question detail is in `SC-200_Review_Batch01…17_*.md`.

## 1. Reconciliation

| Item | Count |
|---|---|
| Questions found in document | 538 |
| Questions reviewed | 538 |
| Unresolved (Needs verification) | 25 |
| Batches | 17 (Q001–538, no gaps) |

## 2. Counts by category

| Assessment | Count |
|---|---|
| Correct | 446 |
| Partially correct | 8 |
| Ambiguous | 42 |
| Incorrect | 17 |
| Needs verification | 25 |
| **Total** | **538** |

Caveat: "Correct" includes items marked `*` (partly unverified) or `†` (outdated terminology or stem caveat); see batch files. Q516 was logged Needs verification in Batch 16 and is probably Incorrect (see below).

## 3. Corrected answer key (changes only)

| Q | Supplied → Recommended |
|---|---|
| 17 | Recommend "Common" |
| 29 | → D |
| 78 | B → A |
| 116 | D → A |
| 129 | B → D |
| 151 | D → B |
| 185 | D → E |
| 200 | B → A (stem also flawed) |
| 210 | D → A |
| 216 | C → A |
| 221 | No valid option |
| 288 | Lean A |
| 319 | CDE → ABE |
| 344 | → BC-style (Ambiguous) |
| 361, 362 | Keys unreliable |
| 368 | Lean No / No / No |
| 372 | Second selection → Reader |
| 374 | → Azure Connected Machine agent + Data connectors page |
| 388 | Third statement No → Yes |
| 390 | Lean OneDrive |
| 396 | → Microsoft Security DevOps extension |
| 459 | Resource type → Log Analytics |
| 501 | Use Q510 structure (DeviceLogonEvents; where DeviceName in; ActionType == "LogonFailed"; summarize) |
| 512 | First task: Subscription Contributor → Security Admin |
| 516 | User1: Owner → Security administrator (probable) |
| 528 | Call all → imProcessCreate; Standardize → vimProcessCreate |
| 537 | Third step should be `run` (not offered); Ambiguous |

Also review (no outright change): Q424, 430, 431, 437 (S2 likely Yes), 438/444 (conflict), 441, 443 (S3), 504/523 (legacy alert-test method), 505.

## 4. Questions needing revision

- **Stems to rewrite:** Q54, 62, 68, 80, 92, 112, 123, 134, 140, 144, 145, 152, 168, 178, 189, 195, 217, 218, 224, 241, 245, 258, 263, 317, 336, 351, 361, 362, 368, 376, 415, 419, 424, 425, 430, 431, 441, 443, 487, 490, 494, 496, 500, 501, 504, 505, 506, 523, 528, 537.
- **Keys unconfirmed:** Q111, 136, 141, 142, 146, 154, 159, 163, 175, 187, 193, 196, 205, 211, 438, 444, 504, 505, 516, 523, 533.
- **Legacy or retired tooling to replace:** Q504, 505, 506, 513, 521, 523 (Security Center test alert, GCP SCC connector, Log Analytics agent/MMA, legacy Syslog/CEF); Q526 (classic Content Search); Q534 (Search job mode toggle).
- **Date-dependent:** Q426; Q500 (Defender for Endpoint AIR changes Sep 1, 2026 per Learn).
- **Duplicate-stem conflicts:** Q438 vs Q444; Q501 vs Q510; Q512 vs Q527.

## 5. Recurring knowledge gaps and Learn study resources

| Gap | Where it shows | Learn resource |
|---|---|---|
| Retired/renamed products (Azure Sentinel, Defender for Cloud Apps, Azure AD, MMA/Log Analytics agent, Copilot for Security) | Throughout | Microsoft Sentinel in the Defender portal: https://learn.microsoft.com/azure/sentinel/move-to-defender |
| Defender for Cloud RBAC (Security Admin vs Contributor vs Owner) | Q512, 516, 522, 527 | User roles and permissions: https://learn.microsoft.com/azure/defender-for-cloud/permissions |
| Sentinel roles (Responder, Contributor, Playbook Operator, Automation Contributor) | Q508, 525 and earlier | Roles and permissions in Microsoft Sentinel: https://learn.microsoft.com/azure/sentinel/roles |
| Advanced hunting schema and KQL (join kinds, summarize, ingestion delay, UEBA behavior tables) | Q459, 487, 490, 494, 496, 501 | Advanced hunting overview: https://learn.microsoft.com/defender-xdr/advanced-hunting-overview |
| Defender for Endpoint response (contain vs isolate, live response `run`/`library`/`putfile`) | Q531, 537 and earlier | Live response: https://learn.microsoft.com/defender-endpoint/live-response |
| ASIM parser hierarchy (unifying `im*` vs source-specific `vim*`) | Q528 | ASIM parsers overview: https://learn.microsoft.com/azure/sentinel/normalization-parsers-overview |
| Data tiers, search jobs, auxiliary tables, summary rules | Q535, 534, 459 and earlier | Compare KQL jobs, summary rules, and search jobs: https://learn.microsoft.com/azure/sentinel/datalake/kql-jobs-summary-rules-search-jobs |
| Teams and eDiscovery content locations | Q495 | Finding content in Microsoft Teams in eDiscovery: https://learn.microsoft.com/purview/edisc-search-teams |
| Automated investigation states and Action center | Q500 | Details and results of an automated investigation: https://learn.microsoft.com/defender-xdr/m365d-autoir-results |

## 6. Limitations

- Review is documentation-based. Nothing was run in a tenant; KQL, PowerShell and portal flows were checked against Learn text only.
- Items marked `*` were checked for reasoning and consistency but not every step was re-fetched from Learn. Items marked `†` carry terminology or stem caveats.
- Learn is inconsistent in places (for example, private-channel message storage in Q495, UEBA enablement roles), and product behavior changes. Some pages describe preview features.
- HOTSPOT and DRAG DROP answers were read from rendered images; low-resolution items may contain misreads.
- Not found on Learn: the Defender XDR Deception/lure procedure (Q533), the `ASC_AlertTest` validation file (Q504, 523), legacy GCP SCC onboarding (Q505), and the role for enabling automatic provisioning (Q516).
- Results reflect Learn as accessed on 2026-11-29 and the Oct 21, 2026 study guide; later changes are not captured.
- The bank is third-party; its explanations were evaluated separately from its answers and are often inaccurate even where the answer is right.
