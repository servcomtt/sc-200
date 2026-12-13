'use strict';

/** Escape plain text for safe HTML insertion. */
function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Split a comma / "and" list while preserving inline HTML. */
function splitHtmlList(tail) {
  return String(tail)
    .replace(/\.\s*$/, '')
    .split(/\s*,\s*|\s+and\s+/)
    .map(s => s.trim())
    .filter(Boolean);
}

function formatLessonBody(html) {
  const s = String(html).trim();
  if (!s) return '';

  // Em-dash intro + comma-separated items (optionally followed by another sentence).
  const dash = s.match(/^([\s\S]+?) — ([\s\S]+)$/);
  if (dash) {
    const intro = dash[1].trim();
    let tail = dash[2].trim();
    let continuation = '';
    const cont = tail.match(/^([\s\S]+?)([.!?])\s+([A-Z<][\s\S]+)$/);
    if (cont) {
      const listPart = cont[1].trim();
      const items = splitHtmlList(listPart);
      if (items.length >= 3 && items.every(it => it.length < 140)) {
        continuation = cont[3].trim();
        tail = listPart;
      }
    }
    const items = splitHtmlList(tail);
    if (items.length >= 3 && items.every(it => it.length < 140)) {
      return [
        `<p class="topic-text">${intro}</p>`,
        `<ul class="topic-bullets">${items.map(i => `<li>${i}</li>`).join('')}</ul>`,
        continuation ? `<p class="topic-text">${continuation}</p>` : '',
      ].join('');
    }
  }

  // Semicolon-separated clauses → bullet list.
  if (s.includes('; ')) {
    const clauses = s.split('; ').map(c => c.trim()).filter(Boolean);
    if (clauses.length >= 3 && clauses.every(c => c.length < 220)) {
      return `<ul class="topic-bullets">${clauses.map(c => `<li>${c}</li>`).join('')}</ul>`;
    }
  }

  // Lifecycle / numbered strong terms (plan → map → measure …).
  const stageMatch = s.match(/:\s*((?:<strong>[^<]+<\/strong>\s*(?:,|and|→)\s*)+<strong>[^<]+<\/strong>)/i);
  if (stageMatch) {
    const items = [...stageMatch[1].matchAll(/<strong>([^<]+)<\/strong>/g)].map(m => m[1].trim());
    if (items.length >= 4) {
      const before = s.slice(0, stageMatch.index + 1).trim();
      const after = s.slice(stageMatch.index + stageMatch[0].length).trim();
      return [
        `<p class="topic-text">${before}</p>`,
        `<ol class="topic-steps">${items.map(i => `<li><strong>${i}</strong></li>`).join('')}</ol>`,
        after ? `<p class="topic-text">${after}</p>` : '',
      ].join('');
    }
  }

  // Multiple inline strong labels in one sentence → compact bullet list.
  const strongCount = (s.match(/<strong>/g) || []).length;
  if (strongCount >= 4 && s.includes(',') && s.length > 120) {
    const leadEnd = s.indexOf(':');
    if (leadEnd > 0 && leadEnd < 80) {
      const lead = s.slice(0, leadEnd + 1).trim();
      const tail = s.slice(leadEnd + 1).trim();
      const items = splitHtmlList(tail.replace(/\.\s*$/, ''));
      if (items.length >= 3) {
        return [
          `<p class="topic-text">${lead}</p>`,
          `<ul class="topic-bullets">${items.map(i => `<li>${i}</li>`).join('')}</ul>`,
        ].join('');
      }
    }
  }

  return `<p class="topic-text">${s}</p>`;
}

/** Turn a lesson paragraph (may include HTML) into structured blocks. */
function formatLessonParagraph(html) {
  const s = String(html || '').trim();
  if (!s) return '';
  if (/class="topic-/.test(s) || /^<(ul|ol|div)\b/i.test(s)) return s;

  const exMatch = s.match(/^([\s\S]+?)\bExample:\s*([\s\S]+)$/i);
  if (exMatch && exMatch[1].length > 20) {
    return formatLessonParagraph(exMatch[1].trim())
      + `<div class="topic-example"><div class="topic-example-label">Example</div><p class="topic-text">${exMatch[2].trim()}</p></div>`;
  }

  return formatLessonBody(s);
}

/** Format plain-text scenario answers with bullets when helpful. */
function formatPlainAnswer(text) {
  const s = String(text || '').trim();
  if (!s) return '';

  if (s.includes(' — ')) {
    const idx = s.indexOf(' — ');
    const lead = s.slice(0, idx).trim();
    const tail = s.slice(idx + 3).trim();
    if (tail.includes('; ')) {
      const parts = tail.split('; ').map(p => p.trim()).filter(Boolean);
      if (parts.length >= 2 && parts.every(p => p.length >= 12 && p.length < 200)) {
        return `<p class="readable-lead">${escHtml(lead)}</p><ul class="readable-list">${parts.map(p => `<li>${escHtml(p)}</li>`).join('')}</ul>`;
      }
    }
    return `<p class="readable-text"><strong>${escHtml(lead)}</strong> — ${escHtml(tail)}</p>`;
  }

  if (s.includes('; ')) {
    const parts = s.split('; ').map(p => p.trim()).filter(Boolean);
    if (parts.length >= 2 && parts.length <= 5 && parts.every(p => p.length >= 20 && p.length < 180)) {
      return `<ul class="readable-list">${parts.map(p => `<li>${escHtml(p)}</li>`).join('')}</ul>`;
    }
  }

  return `<p class="readable-text">${escHtml(s)}</p>`;
}

/** Format flashcard knowledge notes as bullets when multiple sentences. */
function formatFlashcardKnowledge(text) {
  const s = String(text || '').trim();
  if (!s) return '';
  const sentences = s.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(x => x.trim()).filter(Boolean) || [s];
  if (sentences.length >= 3 && sentences.every(x => x.length < 180)) {
    return `<ul class="fc-know-list">${sentences.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>`;
  }
  if (sentences.length === 2) {
    return `<ul class="fc-know-list">${sentences.map(x => `<li>${escHtml(x)}</li>`).join('')}</ul>`;
  }
  return `<p class="fc-know-text">${escHtml(s)}</p>`;
}

function enrichTopics(topics) {
  const out = {};
  for (const [ch, slides] of Object.entries(topics)) {
    out[ch] = slides.map(slide => ({
      ...slide,
      paragraphs: (slide.paragraphs || []).map(formatLessonParagraph),
    }));
  }
  return out;
}

module.exports = {
  escHtml,
  formatLessonParagraph,
  formatPlainAnswer,
  formatFlashcardKnowledge,
  enrichTopics,
};
