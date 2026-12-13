'use strict';

/**
 * Proxy routes: Ollama and Microsoft Foundry AI proxies.
 */

const { Readable } = require('stream');
const { Router } = require('express');
const { securityLog, RateLimiter } = require('../middleware/security');
const config = require('../utils/config');

const router = Router();

// Rate limiter for AI proxy endpoints — prevent abuse
const proxyLimiter = new RateLimiter({ windowMs: 60000, maxRequests: 30, message: 'Too many AI requests. Please slow down.' });
router.use('/sb-ollama/', proxyLimiter.middleware());
router.use('/sb-foundry/', proxyLimiter.middleware());

/** Node fetch errors are often TypeError("fetch failed") with the real reason on err.cause. */
function ollamaProxyFailure(err) {
  const cause = err && err.cause;
  const code = cause && cause.code;
  const detail = [err && err.message, cause && cause.message].filter(Boolean).join(' — ');
  let hint =
    `The LMS could not open a TCP connection to ${config.OLLAMA_INTERNAL_BASE}. Start Ollama locally (it should listen on port 11434), or set OLLAMA_BASE_URL in .env to the correct base URL.`;
  if (code === 'ECONNREFUSED') {
    hint += ` (${code}: nothing listening — is \`ollama serve\` running, or are you in Docker? Try OLLAMA_BASE_URL=http://host.docker.internal:11434 on Windows/Mac.)`;
  } else if (code === 'ENOTFOUND') {
    hint += ` (${code}: check the hostname in OLLAMA_BASE_URL.)`;
  } else if (code === 'ETIMEDOUT' || code === 'UND_ERR_CONNECT_TIMEOUT') {
    hint += ` (${code}: firewall or Ollama not reachable on that host.)`;
  }
  return { detail: detail || String(err), code: code || null, hint };
}

// ── Ollama proxy ──────────────────────────────────────────────────────────────

router.get('/sb-ollama/api/tags', async (req, res) => {
  try {
    const response = await fetch(`${config.OLLAMA_INTERNAL_BASE}/api/tags`, {
      signal: AbortSignal.timeout(10_000),
    });
    res.status(response.status);
    const ct = response.headers.get('content-type');
    if (ct) res.setHeader('Content-Type', ct);
    res.send(Buffer.from(await response.arrayBuffer()));
  } catch (err) {
    const { detail, code, hint } = ollamaProxyFailure(err);
    securityLog('OLLAMA_PROXY', {
      path: '/sb-ollama/api/tags',
      target: config.OLLAMA_INTERNAL_BASE,
      err: detail,
      code,
    });
    res.status(502).json({
      error: 'Unable to reach Ollama',
      hint,
    });
  }
});

router.post('/sb-ollama/api/chat', async (req, res) => {
  try {
    const response = await fetch(`${config.OLLAMA_INTERNAL_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    res.status(response.status);
    const ct = response.headers.get('content-type');
    if (ct) res.setHeader('Content-Type', ct);
    if (response.body) {
      Readable.fromWeb(response.body).pipe(res);
    } else {
      res.end();
    }
  } catch (err) {
    const { detail, code, hint } = ollamaProxyFailure(err);
    securityLog('OLLAMA_PROXY', {
      path: '/sb-ollama/api/chat',
      target: config.OLLAMA_INTERNAL_BASE,
      err: detail,
      code,
    });
    if (!res.headersSent) {
      res.status(502).json({
        error: 'Unable to reach Ollama',
        hint,
      });
    } else {
      res.destroy();
    }
  }
});

// ── Microsoft Foundry proxy ───────────────────────────────────────────────────

router.get('/sb-foundry/api/tags', (req, res) => {
  if (!config.FOUNDRY_CONFIGURED) return res.status(502).json(config.FOUNDRY_NOT_CONFIGURED);
  res.json({ models: [{ name: config.FOUNDRY_DEPLOYMENT, model: config.FOUNDRY_DEPLOYMENT }] });
});

router.post('/sb-foundry/api/chat', async (req, res) => {
  if (!config.FOUNDRY_CONFIGURED) return res.status(502).json(config.FOUNDRY_NOT_CONFIGURED);
  const messages = Array.isArray(req.body && req.body.messages) ? req.body.messages : [];
  if (!messages.length) return res.status(400).json({ error: 'messages[] is required' });

  let upstream;
  try {
    upstream = await fetch(config.FOUNDRY_CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': config.FOUNDRY_API_KEY },
      body: JSON.stringify({ messages, temperature: 0.3, max_tokens: 800, stream: true }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    securityLog('FOUNDRY_PROXY', { path: '/sb-foundry/api/chat', target: config.FOUNDRY_CHAT_URL, err: String((err && err.message) || err) });
    return res.status(502).json({ error: 'Unable to reach Microsoft Foundry', hint: 'Check FOUNDRY_ENDPOINT / network. Details in server logs.' });
  }

  if (!upstream.ok || !upstream.body) {
    const text = await upstream.text().catch(() => '');
    securityLog('FOUNDRY_PROXY', { path: '/sb-foundry/api/chat', status: upstream.status, err: text.slice(0, 300) });
    return res.status(upstream.status || 502).json({ error: 'Foundry request failed (HTTP ' + upstream.status + ')', detail: text.slice(0, 500) });
  }

  // Translate Azure OpenAI SSE deltas -> Ollama-style NDJSON
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  const stream = Readable.fromWeb(upstream.body);
  let buf = '';
  stream.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      let line = buf.slice(0, nl).replace(/\r$/, '').trim();
      buf = buf.slice(nl + 1);
      if (!line || line.indexOf('data:') !== 0) continue;
      const data = line.slice(5).trim();
      if (data === '[DONE]') continue;
      try {
        const j = JSON.parse(data);
        const delta = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
        if (delta) res.write(JSON.stringify({ message: { role: 'assistant', content: delta } }) + '\n');
      } catch (_e) { /* ignore keepalive / partial */ }
    }
  });
  stream.on('end', () => { if (!res.writableEnded) { res.write(JSON.stringify({ done: true }) + '\n'); res.end(); } });
  stream.on('error', (err) => {
    securityLog('FOUNDRY_PROXY', { path: '/sb-foundry/api/chat', err: String((err && err.message) || err) });
    if (!res.writableEnded) { res.write(JSON.stringify({ done: true }) + '\n'); res.end(); }
  });
  req.on('close', () => { try { stream.destroy(); } catch (_e) {} });
});

module.exports = router;
