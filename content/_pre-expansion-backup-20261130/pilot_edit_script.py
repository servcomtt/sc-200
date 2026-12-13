import json, os
ROOT = os.path.expanduser('~/mnt/SC-200 Security Operations Analyst Associate')
L = lambda f: os.path.join(ROOT, 'content/source/lessons', f + '.json')
def load(p): return json.load(open(p, encoding='utf-8'))
def save(p, d):
    with open(p, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, indent=2, ensure_ascii=False); fh.write('\n')
V = '2026-11-30'
P = lambda i, t: {'id': i, 'type': 'p', 'text': t}
H = lambda i, t: {'id': i, 'type': 'h', 'text': t}
LST = lambda i, items, ordered=False: {'id': i, 'type': 'list', 'ordered': ordered, 'items': items}
NOTE = lambda i, tone, t: {'id': i, 'type': 'note', 'tone': tone, 'text': t}
IMG = lambda i, ref: {'id': i, 'type': 'image', 'ref': ref}
def insert_after(blocks, after_id, new):
    k = [b['id'] for b in blocks].index(after_id)
    blocks[k + 1:k + 1] = new

LRN = 'https://learn.microsoft.com'
def im(i, url, alt, cap, src):
    return {'id': i, 'url': LRN + url, 'file': i + '.png', 'alt': alt, 'caption': cap, 'sourceId': src}
images = [
 im('mde-allow-block-file', '/en-us/defender/media/alloworblockfile.png', 'Screenshot of the Endpoints settings page in the Microsoft Defender portal showing the Allow or block file setting.', 'Allow or block file under Settings > Endpoints > Advanced features.', 'mde-advanced-features'),
 im('mde-tamper-windows-security', '/defender-endpoint/media/tamperprotectionturnedon.png', 'Screenshot of the Tamper Protection toggle turned on in the Windows Security app.', 'Tamper protection turned on in the Windows Security app (Virus & threat protection settings).', 'mde-tamper-config'),
 im('mde-response-actions', '/en-us/defender-endpoint/media/response-actions.png', 'Screenshot of the response actions along the top of a device page in the Microsoft Defender portal.', 'Response actions across the top of a device page.', 'mde-respond-device'),
 im('mde-collect-package', '/en-us/defender-endpoint/media/collect-investigation-package.png', 'Screenshot of the Collect investigation package option on the device page.', 'Collect investigation package on the device page.', 'mde-respond-device'),
 im('mde-run-av-scan', '/en-us/defender-endpoint/media/run-antivirus.png', 'Screenshot of the notification used to select a quick or full antivirus scan and add a comment.', 'Run antivirus scan: choose quick or full and add a comment.', 'mde-respond-device'),
 im('mde-isolate-device', '/en-us/defender-endpoint/media/isolate-device.png', 'Screenshot of an isolated device details page.', 'The details page of an isolated device.', 'mde-respond-device'),
 im('mde-action-center', '/en-us/defender-endpoint/media/action-center-details.png', 'Screenshot of the Action center with action details.', 'The Action center lists collection, scan, restriction and isolation actions with their status.', 'mde-respond-device'),
 im('ta-dashboard', '/en-us/defender-xdr/media/threat-analytics/ta_dashboard_mtp.png', 'Screenshot of the threat analytics dashboard.', 'The threat analytics dashboard: latest, high-impact and highest exposure threats.', 'xdr-threat-analytics'),
 im('ta-overview', '/en-us/defender-xdr/media/threat-analytics/ta_overview_mtp.png', 'Screenshot of the Overview section of a threat analytics report.', 'The Overview section of a threat analytics report.', 'xdr-threat-analytics'),
 im('ta-endpoints-exposure', '/en-us/defender-xdr/media/threat-analytics/ta_mitigations_mtp2.png', 'Screenshot of the Endpoints exposure section of a threat analytics report.', 'The Endpoints exposure section shows exposure level and update deployment status.', 'xdr-threat-analytics'),
 im('hg-predefined-scenarios', '/en-us/defender-xdr/media/advanced-hunting-graph/hunting-graph-predefined-scenarios.png', 'Screenshot of the hunting graph page highlighting the Search with Predefined scenarios button.', 'Starting a hunting graph with Search with Predefined scenarios.', 'xdr-hunting-graph'),
 im('hg-rendered', '/en-us/defender-xdr/media/advanced-hunting-graph/hunting-graph-render.png', 'Screenshot of a rendered graph on the hunting graph page.', 'A rendered hunting graph with zoom and layer controls in the lower right corner.', 'xdr-hunting-graph'),
]
save(os.path.join(ROOT, 'content/source/images.json'), images)

sp = os.path.join(ROOT, 'content/source/sources.json'); S = load(sp)
ids = {s['id']: s for s in S}
for i in ['mde-advanced-features', 'mde-indicator-ip', 'mde-respond-device', 'xdr-threat-analytics', 'xdr-hunting-graph']:
    ids[i]['verifiedOn'] = V
new_src = [
 ('mde-troubleshooting-mode', 'Enable and use troubleshooting mode in Microsoft Defender for Endpoint', 'https://learn.microsoft.com/defender-endpoint/troubleshooting-mode-enable'),
 ('mde-troubleshooting-scenarios', 'Troubleshooting mode scenarios in Microsoft Defender for Endpoint', 'https://learn.microsoft.com/defender-endpoint/troubleshooting-mode-scenarios'),
 ('mde-tamper-overview', 'Tamper protection overview', 'https://learn.microsoft.com/defender-endpoint/tamper-protection-overview'),
 ('mde-tamper-config', 'Configure tamper protection for Microsoft Defender Antivirus on Windows', 'https://learn.microsoft.com/defender-endpoint/tamper-protection-windows-configure'),
 ('mde-mac-troubleshooting-mode', 'Troubleshooting mode in Microsoft Defender for Endpoint on macOS', 'https://learn.microsoft.com/defender-endpoint/mac-troubleshoot-mode'),
]
for i, t, u in new_src:
    if i not in ids: S.append({'id': i, 'title': t, 'url': u, 'verifiedOn': V, 'method': 'mcp'})
save(sp, S)

# ================= Lesson 1 =================
f = L('d1-a-mde-settings'); d = load(f); T = {t['id']: t for t in d['topics']}
insert_after(T['advanced-features']['blocks'], 'l02.t1.2', [IMG('l02.t1.2i', 'mde-allow-block-file')])
insert_after(T['indicators']['blocks'], 'l02.t2.4', [
 H('l02.t2.4a', 'Limits of IP, URL and domain indicators'),
 LST('l02.t2.4b', [
  'Only **external** IP addresses can be added. Indicators cannot be created for internal IPs.',
  'Outside Microsoft Edge, enforcement uses **network protection**, which must be in **block mode**, with Microsoft Defender Antivirus in active mode, behavior monitoring and cloud-based protection on. Microsoft browsers use the browser SmartScreen setting instead.',
  'For processes other than Microsoft browsers, IP indicators must be **single addresses**. CIDR blocks and IP ranges are not supported in custom indicators.',
  'An HTTPS indicator that includes a full URL path can be blocked only in Microsoft Edge. Blocking an HTTPS fully qualified domain name (FQDN) in a non-Microsoft browser works only if QUIC and Encrypted Client Hello are disabled in that browser.',
  'If URL indicators conflict, the **longer path** is applied, so `https://support.microsoft.com/microsoft-365/` takes precedence over `https://support.microsoft.com`.',
  'Supported platforms include Windows 10 (1709 or later), Windows 11, supported Windows Server versions, macOS, Linux, iOS and Android.']),
 NOTE('l02.t2.4c', 'exam', 'A scenario that asks you to block a **range** of IP addresses is testing this limit. Read what the options actually create: single-address indicators, not a range. Also check that **Custom network indicators** is on first.')])
d['topics'].append({
 'id': 'tamper-troubleshooting-mode', 'title': 'Tamper protection and troubleshooting mode', 'bullets': ['d1.a.3'],
 'sources': ['mde-tamper-overview', 'mde-tamper-config', 'mde-troubleshooting-mode', 'mde-troubleshooting-scenarios', 'mde-mac-troubleshooting-mode'],
 'blocks': [
  P('l02.t5.1', '**Tamper protection** stops apps and other methods from changing key Microsoft Defender Antivirus settings, including real-time protection, behavior monitoring, cloud protection and exclusions, and it blocks attempts to change those settings through the registry. It keeps protecting the antivirus service even when Defender Antivirus runs in passive mode. A change pushed by a management tool such as Group Policy can look successful while tamper protection silently blocks it.'),
  IMG('l02.t5.1i', 'mde-tamper-windows-security'),
  P('l02.t5.2', 'That protection is exactly what gets in the way when an analyst needs to test whether antivirus is blocking a safe application. **Troubleshooting mode** is the supported way to relax it for one device and for a limited time. While it is active, a local administrator can change settings that policy normally locks, but cannot turn off or uninstall Microsoft Defender Antivirus.'),
  LST('l02.t5.3', [
   'Available for devices that run **Windows or macOS**. It is not available for Linux. On macOS it does not let you disable tamper protection.',
   'Can take up to **15 minutes** to start, and turns itself off after **four hours**.',
   'Limited to **eight hours per device**; the quota resets 24 hours after troubleshooting mode is first enabled.',
   'When it expires, policy-managed settings become read-only again and revert to their previous values. Tamper protection returns to its previous policy-managed state, so you do not turn it back on yourself.',
   'Policy changes delivered while it is active do not take effect until it expires, and Defender Antivirus platform updates are not applied during that time.',
   'The device must be online when you temporarily disable tamper protection.']),
  H('l02.t5.4', 'Temporarily disable tamper protection on Windows'),
  LST('l02.t5.5', [
   'Turn on troubleshooting mode for the device in the Microsoft Defender portal and wait for it to become active.',
   'Open an **elevated** PowerShell session (Run as administrator) on the device.',
   'Run the command below, then confirm with the status command.',
   'Test the problem. Prefer a narrow exclusion based on what you learn over leaving protection off.'], True),
  {'id': 'l02.t5.6', 'type': 'code', 'lang': 'powershell', 'caption': 'Temporarily disable tamper protection, then verify (from Microsoft Learn)', 'code': 'Set-MpPreference -DisableTamperProtection $true\nGet-MpComputerStatus | Select-Object IsTamperProtected'},
  P('l02.t5.7', '**Purpose:** turn tamper protection off for the troubleshooting-mode window. **Requires:** troubleshooting mode active on the device and an elevated session. **Expected result:** `IsTamperProtected` returns `False`. Outside troubleshooting mode this command is not the way to configure tamper protection; Microsoft states you cannot use PowerShell to configure it during normal operation. The Windows Security app (Virus & threat protection > Manage settings > Tamper Protection) is the alternative on a client device.'),
  P('l02.t5.8', 'For a blocked application installation or slow application performance, the Learn scenarios first use diagnostics (Process Monitor, or the Defender Antivirus performance analyzer), then enable troubleshooting mode and disable tamper protection, then test with real-time protection off, and finally restore it:'),
  {'id': 'l02.t5.9', 'type': 'code', 'lang': 'powershell', 'caption': 'Test with real-time protection off, then restore it (from Microsoft Learn)', 'code': 'Set-MpPreference -DisableRealtimeMonitoring $true\n# Retry the installation or the slow action, then restore protection immediately:\nSet-MpPreference -DisableRealtimeMonitoring $false'},
  NOTE('l02.t5.10', 'warning', 'Only test applications your organization has independently validated as safe, and restore real-time protection as soon as the test ends instead of waiting for troubleshooting mode to expire. Temporarily disabling tamper protection increases risk.'),
  NOTE('l02.t5.11', 'exam', 'Order matters: **enable troubleshooting mode first**, then disable tamper protection with `Set-MpPreference -DisableTamperProtection $true`. If a question asks what must be in place before you can temporarily disable tamper protection, the answer is troubleshooting mode for that device.')]})
d['verifiedOn'] = V
d['laterChanges'] = d.get('laterChanges', []) + ['Custom network indicators do not support CIDR blocks or IP ranges outside Microsoft browsers; a request to block a range needs single-address indicators (Learn page re-checked ' + V + ').']
save(f, d)

# ================= Lesson 2 =================
f = L('d2-b-endpoint-response'); d = load(f); T = {t['id']: t for t in d['topics']}
insert_after(T['response-actions']['blocks'], 'l16.t2.1', [IMG('l16.t2.1i', 'mde-response-actions')])
insert_after(T['response-actions']['blocks'], 'l16.t2.5', [
 IMG('l16.t2.5i', 'mde-collect-package'),
 P('l16.t2.5a', 'The package differs by platform. On **Windows** it contains folders such as autoruns, installed programs, network connections, prefetch files, processes, scheduled tasks, the security event log, services, SMB sessions, users and groups, and a `CollectionSummaryReport.xls` that records which data points were collected and any errors. On **macOS and Linux** the contents are different: applications, shell history, kernel modules and system security information (such as System Integrity Protection status) appear only for macOS, while **Linux** adds Defender for Endpoint Client Analyzer diagnostics (installation, configuration, service health, logs and connectivity). Both include disk volumes, open files, network connections, processes, and users and groups with sudoers.'),
 NOTE('l16.t2.5b', 'info', 'Collection can fail if the target device has a low battery level or is on a metered connection. The package downloads from the **Action center** once it is ready.')])
T['response-actions']['blocks'].extend([
 H('l16.t2.13', 'Antivirus scan and isolation details'),
 IMG('l16.t2.13i', 'mde-run-av-scan'),
 LST('l16.t2.14', [
  '**Run antivirus scan** works while Microsoft Defender Antivirus is in passive mode, and is supported on macOS and Linux for client version 101.98.84 and above. A scan started this way honors `ScanAvgCPULoadFactor`; if it is not configured the default limit is 50% maximum CPU load.',
  '**Restrict app execution** applies a code integrity policy so only Microsoft-signed files run. It needs Microsoft Defender Antivirus and Windows 10 (1709 or later), Windows 11 or Windows Server 2019 or later, and you reverse it with **Remove app restrictions**.',
  '**Isolate device** keeps the device connected to the Defender service. Full isolation applies to Windows 11, Windows 10 (1703 or later) and Windows Server 2012 R2 and later; **selective isolation** (to keep chosen processes and destinations reachable) is available on those Windows versions and macOS. Isolation is supported when Defender runs in passive mode, and on macOS from client version 101.98.84; on Linux it needs `iptables`, `ip6tables` and the required kernel netfilter options.',
  'If the device is offline when you submit isolation, Defender retries for up to **three days**. Isolation is automatically lifted after **seven days**. An isolated Hyper-V server blocks network traffic to its child virtual machines, and a device behind a full-tunnel VPN may not reach the cloud service, so use split tunneling.',
  'If an isolated device becomes unresponsive, a **force-release script** can be downloaded from the device page by users with Admin or Manage security settings permission. It works only on Windows, applies to that device only, and expires in three days.']),
 IMG('l16.t2.14i', 'mde-isolate-device'),
 H('l16.t2.15', 'Containing devices, IP addresses and users'),
 P('l16.t2.16', 'Isolation protects one onboarded device. **Containment** protects the rest of the network from something you cannot isolate. All three actions are enforced by other onboarded devices, which block traffic to or from the contained entity.'),
 {'id': 'l16.t2.17', 'type': 'table', 'headers': ['Action', 'What it blocks', 'How it is started', 'Key facts'], 'rows': [
  ['Contain device', 'All onboarded devices block incoming and outgoing communication with the contained device', 'Manually from Device inventory or the device page', 'Aimed at unmanaged, possibly compromised devices. Supported on onboarded Windows 10 and Windows Server 2019 or later. Microsoft recommends containing no more than 100 devices at once. It can take up to 5 minutes to apply. Release with **Release from containment**.'],
  ['Contain IP address', 'Traffic with devices that use the contained IP address', 'Automatically by automatic attack disruption for undiscovered or non-onboarded devices (preview)', 'Visible in the Action center History; undo from the **Contain IP** action in the Action center.'],
  ['Contain user', 'Attack-related incoming traffic for the identity (network logons, RPC, SMB, RDP); ends remote sessions', 'Currently only automatically by automatic attack disruption', 'Enforced at the endpoint; it does **not** disable the account in the identity provider. Automatically removed after five days. Undoing it requires membership in the Global Administrator role. On a domain controller it triggers a GPO update and sync.']]},
 IMG('l16.t2.17i', 'mde-action-center'),
 NOTE('l16.t2.18', 'exam', 'Keep three verbs apart: **isolate** disconnects one onboarded device, **contain device** blocks an unmanaged device from the rest of the network, and **contain user** blocks an identity on devices without disabling the account.')])
d['verifiedOn'] = V
save(f, d)

# ================= Lesson 3 =================
f = L('d3-a-threat-analytics-graphs'); d = load(f); T = {t['id']: t for t in d['topics']}
T['threat-analytics']['blocks'].extend([
 H('l19.t1.11', 'Dashboard, filters and other report tabs'),
 P('l19.t1.12', 'The threat analytics dashboard highlights the reports most relevant to you in three lists: **Latest threats** (most recently published or updated), **High-impact threats** (highest number of active and resolved alerts first) and **Highest exposure threats**. Exposure level combines how severe the associated vulnerabilities are with how many of your devices they could affect.'),
 IMG('l19.t1.12i', 'ta-dashboard'),
 P('l19.t1.13', 'Filter the list with **threat tags** (Ransomware, Phishing, Activity group, Vulnerability) or by **category**, such as **Actor** for threat actor profiles and **OSINT** for curated open-source articles. Each report has the tabs **Overview**, **Analyst report**, **Related incidents**, **Impacted assets**, **Endpoints exposure**, **Recommended actions** and **Indicators** (preview).'),
 IMG('l19.t1.13i', 'ta-overview'),
 LST('l19.t1.14', [
  '**Impacted assets** are grouped as devices, users, mailboxes, apps and cloud resources, split between assets with active alerts and assets with resolved alerts.',
  '**Endpoints exposure** gives your exposure level and the deployment status of supported security updates, using data from Microsoft Defender Vulnerability Management.',
  '**Recommended actions** lists only mitigations tracked in Microsoft Secure Score. Check the analyst report for further recommendations that are not tracked.',
  '**Indicators** lists the indicators of compromise tied to the threat, including expired ones, and is available only to verified customers.',
  'On the main page, **Misconfigured devices** and **Vulnerable devices** show *Not available* when researchers have not linked recommended actions or vulnerabilities to that threat. A report can therefore list exposed devices while there are no related alerts or incidents.']),
 IMG('l19.t1.14i', 'ta-endpoints-exposure'),
 P('l19.t1.15', 'Access has two extra conditions: you need a license for at least one Microsoft Defender product, and **Defender for Endpoint Plan 1 is an exception that does not grant access**. Microsoft Sentinel SIEM customers see only certain sections or tabs.'),
 H('l19.t1.16', 'Keeping up with new threats'),
 LST('l19.t1.17', [
  'Export a report with **Download as PDF** and the browser print dialog (Save as PDF).',
  'Set up the **Threat Intelligence Briefing Agent**, which appears as a banner on the threat analytics page.',
  '**Link a custom detection rule to a threat analytics report**: when the rule raises an alert that becomes an incident, the report shows on that incident and the incident appears on the report\'s Related incidents tab.',
  'Configure email notifications for report updates.'])])
insert_after(T['hunting-graph']['blocks'], 'l19.t2.2', [IMG('l19.t2.2i', 'hg-predefined-scenarios')])
insert_after(T['hunting-graph']['blocks'], 'l19.t2.3', [
 P('l19.t2.3a', 'Beyond the scenarios above, the list also includes identity and access scenarios for hybrid environments: **Kerberoast paths to critical assets**, **AS-REP roast paths to critical assets**, **Paths to domain admins**, **Paths to domain compromise (DCSync)**, **Paths to sensitive identities**, **OAuth applications with privileged access**, **Least privilege access**, **External users with cloud resource access**, **Service accounts with RDP to critical devices**, **Exposed users with RDP to critical assets**, and **Choke points to SQL data stores**. Most take no input and run across your environment. A choke point is a node that appears in the highest number of paths, which makes it a high-value place to apply a control.')])
insert_after(T['hunting-graph']['blocks'], 'l19.t2.4', [
 IMG('l19.t2.4i', 'hg-rendered'),
 NOTE('l19.t2.4a', 'info', 'Access: you need a suitable Microsoft Entra role for advanced hunting, at least **read-only** access in Microsoft Security Exposure Management, and a Microsoft Sentinel data lake. Learn states that customers who onboarded to the data lake before **23 September 2026** are eligible for this capability. A graph is a lead, not a verdict: a shared network indicator linking nodes does not by itself define the blast radius.')])
d['verifiedOn'] = V
save(f, d)
print('ok')
