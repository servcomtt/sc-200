#!/usr/bin/env node
/**
 * Downloads the Microsoft Learn images listed in content/source/images.json into
 * content/study-spa/assets/img/. Run on a machine with internet access: npm run content:images
 * Images are Microsoft-owned; only URLs taken from Microsoft Learn pages are listed. Existing files are kept.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const https = require('https');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'content', 'study-spa', 'assets', 'img');
const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'source', 'images.json'), 'utf8'));
fs.mkdirSync(OUT, { recursive: true });

function get(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'sc200-study-image-fetch' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location && redirects > 0) {
        res.resume(); return resolve(get(new URL(res.headers.location, url).toString(), redirects - 1));
      }
      if (res.statusCode !== 200) { res.resume(); return reject(new Error('HTTP ' + res.statusCode)); }
      const type = String(res.headers['content-type'] || '');
      if (!/^image\//.test(type)) { res.resume(); return reject(new Error('not an image: ' + type)); }
      const chunks = []; res.on('data', (c) => chunks.push(c)); res.on('end', () => resolve(Buffer.concat(chunks)));
    }).on('error', reject);
  });
}

(async () => {
  let ok = 0, skipped = 0; const failed = [];
  for (const im of list) {
    const dest = path.join(OUT, im.file);
    if (fs.existsSync(dest)) { skipped++; continue; }
    try { fs.writeFileSync(dest, await get(im.url)); ok++; console.log('downloaded', im.file); }
    catch (e) { failed.push(im.id + ': ' + e.message + ' (' + im.url + ')'); }
  }
  console.log(`done: ${ok} downloaded, ${skipped} already present, ${failed.length} failed`);
  failed.forEach((f) => console.log('FAILED', f));
  process.exit(failed.length ? 1 : 0);
})();
