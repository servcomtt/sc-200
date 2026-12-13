// Checks that every registered Microsoft Learn URL resolves.
// Run with: npm run content:links   (needs internet access; sends only the URLs themselves)
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const sources = JSON.parse(readFileSync(join(root, 'src/content/sources.json'), 'utf8'));
const ALLOWED = /^https:\/\/learn\.microsoft\.com\//;

async function check(s) {
  if (!ALLOWED.test(s.url)) return { ...s, status: 'not a learn.microsoft.com URL', ok: false };
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(s.url, { redirect: 'follow', headers: { 'user-agent': 'study-app-link-check' }, signal: AbortSignal.timeout(20000) });
      if (res.status === 429 || res.status >= 500) { await new Promise((r) => setTimeout(r, 2000 * (attempt + 1))); continue; }
      const final = res.url.split('?')[0];
      return { ...s, status: String(res.status), ok: res.ok, moved: final.replace(/\/$/, '') !== s.url.replace(/\/$/, '') ? final : '' };
    } catch (e) {
      if (attempt === 4) return { ...s, status: `error: ${e.cause?.code ?? e.name}`, ok: false };
      await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
    }
  }
  return { ...s, status: 'gave up after retries', ok: false };
}

const results = [];
const queue = [...sources];
await Promise.all(Array.from({ length: 2 }, async () => {
  while (queue.length) results.push(await check(queue.shift()));
}));
results.sort((a, b) => a.id.localeCompare(b.id));
const bad = results.filter((r) => !r.ok);
const moved = results.filter((r) => r.ok && r.moved);

const md = `# Link check\n\nRun on ${new Date().toISOString()} by \`npm run content:links\`.\n\n` +
  `${results.length} URLs checked, ${results.length - bad.length} resolved, ${bad.length} failed, ${moved.length} redirected to a different path.\n\n` +
  `## Failed\n\n${bad.length ? bad.map((r) => `- ${r.id}: ${r.status} ${r.url}`).join('\n') : 'None.'}\n\n` +
  `## Redirected\n\n${moved.length ? moved.map((r) => `- ${r.id}: ${r.url} -> ${r.moved}`).join('\n') : 'None.'}\n`;
writeFileSync(join(root, 'docs/LINK_CHECK.md'), md);
console.log(md);
process.exit(bad.length ? 1 : 0);
