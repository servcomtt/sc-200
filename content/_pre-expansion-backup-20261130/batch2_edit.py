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
def insert_after(blocks, after_id, new):
    k = [b['id'] for b in blocks].index(after_id)
    blocks[k + 1:k + 1] = new

sp = os.path.join(ROOT, 'content/source/sources.json'); S = load(sp); ids = {s['id']: s for s in S}
for i in ['xdr-custom-detection-rules']:
    ids[i]['verifiedOn'] = V
new_src = [
 ('copilot-manage-usage', 'Manage security compute unit usage in Security Copilot', 'https://learn.microsoft.com/copilot/security/manage-usage'),
 ('copilot-scu-capacity', 'Microsoft Security Copilot Security Compute Units and capacity', 'https://learn.microsoft.com/copilot/security/security-compute-units-capacity'),
 ('copilot-manage-plugins', 'Manage plugins in Microsoft Security Copilot', 'https://learn.microsoft.com/copilot/security/manage-plugins'),
 ('copilot-custom-plugins', 'Create your own custom plugins', 'https://learn.microsoft.com/copilot/security/custom-plugins'),
 ('copilot-authentication', 'Understand authentication in Microsoft Security Copilot', 'https://learn.microsoft.com/copilot/security/authentication'),
]
for i, t, u in new_src:
    if i not in ids: S.append({'id': i, 'title': t, 'url': u, 'verifiedOn': V, 'method': 'mcp'})
save(sp, S)

# ---- custom detections: lookback follows frequency for Defender data ----
f = L('d1-d-custom-detections'); d = load(f); T = {t['id']: t for t in d['topics']}
insert_after(T['frequency']['blocks'], 'l10.t2.3', [
 NOTE('l10.t2.3a', 'exam', 'For rules that use **Defender XDR data**, you do not set the lookback directly; it is fixed by the frequency. To change a lookback from 12 hours to 48 hours you change the **frequency** (every 12 hours gives a 48-hour lookback), not the query. Only rules that target Microsoft Sentinel data alone have an editable lookback. Keep time filters in the query consistent with the lookback, because results outside it are ignored.')])
d['verifiedOn'] = V
save(f, d)

# ---- Security Copilot: capacity, plugins, shared sessions ----
f = L('d2-a-incidents-copilot-cases'); d = load(f); T = {t['id']: t for t in d['topics']}
T['security-copilot']['sources'] += [s for s, _, _ in new_src if s in ('copilot-manage-usage', 'copilot-scu-capacity', 'copilot-manage-plugins', 'copilot-custom-plugins', 'copilot-authentication')]
T['security-copilot']['blocks'].extend([
 H('l15.t2.9', 'Capacity: security compute units (SCUs)'),
 P('l15.t2.10', 'Security Copilot runs on **security compute units (SCUs)**. Customers without a Microsoft 365 E5 or E7 inclusion provision capacity in advance (a minimum of one SCU; the manual onboarding page allows up to 100). Provisioned capacity is billed per hour and refreshes on each full clock hour, and unused SCUs expire at the end of the hour. **Overage** SCUs absorb spikes: they are billed only as used and can be capped or unlimited. Microsoft 365 E5 and E7 tenants are provisioned automatically with an included allocation that resets monthly.'),
 LST('l15.t2.11', [
  '**Nearing the limit:** analysts see a notification when they submit a prompt, so they can react before capacity runs out. The notification also appears in embedded experiences.',
  '**Limit exceeded:** when provisioned and overage SCUs are used up, Copilot cannot respond to requests, and more capacity becomes available in the next hour. The error appears only at 100% of capacity.',
  '**The fix** is administrative: contact the Azure capacity owner or contributor to increase the provisioned SCUs or limit prompts. A user cannot work around it by opening another session. The usage dashboard can be filtered by experience, user, plugin, type and category, and exported.']),
 H('l15.t2.12', 'Plugins and custom plugins'),
 P('l15.t2.13', 'A **plugin** is a collection of related tools (skills) that Copilot can call to get data or take action. Microsoft and non-Microsoft plugins are preinstalled; users turn them on or off under the sources icon, and some, such as Microsoft Sentinel, are set up per user. A **custom plugin** needs a YAML or JSON manifest with two required top-level keys, `Descriptor` and `SkillGroups`. Skills use formats such as **API** (an OpenAPI spec), **KQL** (a query template run against a target such as Sentinel or Kusto) and GPT. Security Copilot also accepts OpenAI-format plugins.'),
 LST('l15.t2.14', [
  'By default only **owners** can add and manage custom plugins. An owner can allow contributors to add plugins for themselves, and separately to publish plugins for everyone in the organization.',
  'A plugin added for yourself carries a private tag. One published to the organization is usable by all Copilot users, but only owners can modify it.',
  'Owners can restrict preinstalled plugins to owners only. This is immediate and also affects embedded experiences such as Copilot in Defender.']),
 H('l15.t2.15', 'Shared sessions'),
 LST('l15.t2.16', [
  'The **Copilot contributor** role is the only requirement to share or view a session link within the tenant.',
  'Shared sessions are **read-only** and include every prompt and response in the session, whether it was shared after the first prompt or the last.',
  'The recipient does **not** need access to the plugins used to generate the responses; plugin access is not evaluated when viewing. If User1 used an Entra and an Intune plugin, User2 sees all results without holding those permissions.',
  'Only the session creator controls who can open it, and forwarding a link does not grant access.']),
 NOTE('l15.t2.17', 'exam', 'Two facts that scenarios probe: running out of SCUs is fixed by changing **provisioned capacity**, not by waiting in a new session; and viewing a shared session does not require the plugins that produced the answers.')])
d['verifiedOn'] = V
save(f, d)
print('ok')
