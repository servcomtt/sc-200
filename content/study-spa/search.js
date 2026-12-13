/* Global content search for the SC-200 LMS.
   Indexes lessons (TOPICS), key terms (flashcards), in-chapter quizzes (quizzes),
   practice questions (QUIZ_BANK + EXPLANATIONS), glossary (termGroups), acronyms
   (acronymsList), scenarios (DOM), and Microsoft Learn lab exercises (DOM).
   All of those are top-level globals declared by index.html / quiz_data.js /
   explanations.js, accessible here because this script runs after them.
   Injected by scripts/content-generator/build.js (idempotent). */
(function () {
  'use strict';

  var _index = null;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function stripTags(s) { return String(s == null ? '' : s).replace(/<[^>]+>/g, ' '); }
  function chLabel(ch) {
    try { if (typeof chapterTitles !== 'undefined' && chapterTitles[ch]) return chapterTitles[ch]; } catch (e) {}
    return ch || '';
  }
  function go(fn) { try { fn(); } catch (e) {} }

  function buildIndex() {
    var items = [];
    function add(o) { o.hay = (o.title + ' ' + (o.body || '')).toLowerCase(); items.push(o); }

    // Lessons
    try {
      if (typeof TOPICS !== 'undefined') {
        Object.keys(TOPICS).forEach(function (ch) {
          TOPICS[ch].forEach(function (t, i) {
            add({
              type: 'Lesson', loc: chLabel(ch), title: t.title,
              body: stripTags((t.paragraphs || []).join(' ') + ' ' + (t.keypoint || '')),
              go: function () { showPage(ch, null); if (typeof navChTab === 'function') navChTab(ch, 0); if (typeof showTopic === 'function') showTopic(ch, i); }
            });
          });
        });
      }
    } catch (e) {}

    // Key terms (flashcards)
    try {
      if (typeof flashcards !== 'undefined') {
        Object.keys(flashcards).forEach(function (ch) {
          flashcards[ch].forEach(function (c) {
            add({
              type: 'Key term', loc: chLabel(ch), title: c.term,
              body: stripTags((c.def || '') + ' ' + (c.knowledge || '') + ' ' + (c.lesson || '')),
              go: function () { showPage(ch, null); if (typeof navChTab === 'function') navChTab(ch, 3); }
            });
          });
        });
      }
    } catch (e) {}

    // In-chapter quizzes
    try {
      if (typeof quizzes !== 'undefined') {
        Object.keys(quizzes).forEach(function (ch) {
          quizzes[ch].forEach(function (q) {
            add({
              type: 'Chapter quiz', loc: chLabel(ch), title: q.q,
              body: stripTags((q.opts || []).join(' ') + ' ' + (q.exp || '')),
              go: function () { showPage(ch, null); if (typeof navChTab === 'function') navChTab(ch, 4); }
            });
          });
        });
      }
    } catch (e) {}

    // Practice questions
    try {
      if (typeof QUIZ_BANK !== 'undefined') {
        QUIZ_BANK.forEach(function (q) {
          var ex = '';
          try { if (typeof EXPLANATIONS !== 'undefined' && EXPLANATIONS[q.num]) ex = stripTags(EXPLANATIONS[q.num].correct || ''); } catch (e) {}
          add({
            type: 'Practice question', loc: q.topic || 'Practice', title: q.q,
            body: q.opts.map(function (o) { return o[1]; }).join(' ') + ' ' + ex,
            go: function () { showPage('practiceQuiz', null); }
          });
        });
      }
    } catch (e) {}

    // Glossary
    try {
      if (typeof termGroups !== 'undefined') {
        termGroups.forEach(function (g) {
          (g.terms || []).forEach(function (t) {
            add({ type: 'Glossary', loc: 'Glossary', title: t.name, body: stripTags(t.def), go: function () { showPage('terminology', null); } });
            (t.subtypes || []).forEach(function (s) {
              add({ type: 'Glossary', loc: 'Glossary · ' + t.name, title: s.name, body: stripTags(s.def), go: function () { showPage('terminology', null); } });
            });
          });
        });
      }
    } catch (e) {}

    // Acronyms
    try {
      if (typeof acronymsList !== 'undefined') {
        acronymsList.forEach(function (a) {
          add({ type: 'Acronym', loc: 'Acronyms', title: a.a, body: a.d, go: function () { showPage('acronyms', null); } });
        });
      }
    } catch (e) {}

    // Scenarios (rendered in chapter pages)
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.scenario-item'), function (el) {
        var pg = el.closest('.page');
        var ch = pg ? pg.id.replace('page-', '') : null;
        var qt = el.querySelector('.sq-text');
        var at = el.querySelector('.scenario-a-body, .scenario-a');
        add({
          type: 'Scenario', loc: chLabel(ch), title: qt ? qt.textContent.trim() : 'Scenario',
          body: at ? at.textContent : '',
          go: function () { if (ch) { showPage(ch, null); if (typeof navChTab === 'function') navChTab(ch, 1); } }
        });
      });
    } catch (e) {}

    // Microsoft Learn lab exercises (rendered links)
    try {
      Array.prototype.forEach.call(document.querySelectorAll('.learn-lab-list a'), function (a) {
        var url = a.href;
        var pg = a.closest('.page');
        var ch = pg ? pg.id.replace('page-', '') : null;
        add({
          type: 'Lab exercise', loc: chLabel(ch) || 'Microsoft Learn',
          title: a.textContent.replace(/↗/g, '').trim(), body: 'official microsoft learn hands-on exercise',
          go: function () { window.open(url, '_blank', 'noopener'); }
        });
      });
    } catch (e) {}

    return items;
  }

  function snippet(text, tokens) {
    var t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    var low = t.toLowerCase(), pos = -1;
    for (var i = 0; i < tokens.length; i++) { var p = low.indexOf(tokens[i]); if (p >= 0) { pos = p; break; } }
    if (pos < 0) pos = 0;
    var start = Math.max(0, pos - 50);
    return (start > 0 ? '… ' : '') + t.slice(start, start + 170) + (t.length > start + 170 ? ' …' : '');
  }

  function highlight(html, tokens) {
    var out = html;
    tokens.forEach(function (tok) {
      if (!tok) return;
      var re = new RegExp('(' + tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }

  var GROUP_ORDER = ['Lesson', 'Key term', 'Scenario', 'Chapter quiz', 'Practice question', 'Glossary', 'Acronym', 'Lab exercise'];

  function search(q) {
    if (!_index) _index = buildIndex();

    var i1 = document.getElementById('lms-search-input');
    var i2 = document.getElementById('lms-search-input2');
    if (i1 && document.activeElement !== i1 && i1.value !== q) i1.value = q;
    if (i2 && document.activeElement !== i2 && i2.value !== q) i2.value = q;

    var resEl = document.getElementById('lms-search-results');
    var metaEl = document.getElementById('lms-search-meta');
    if (!resEl) return;

    var tokens = String(q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!tokens.length) {
      resEl.innerHTML = '';
      if (metaEl) metaEl.textContent = 'Type a word or two to search lessons, key terms, scenarios, practice questions, the glossary, acronyms, and labs.';
      return;
    }

    var scored = [];
    _index.forEach(function (it) {
      if (!tokens.every(function (t) { return it.hay.indexOf(t) >= 0; })) return;
      var s = 0, tl = it.title.toLowerCase();
      tokens.forEach(function (t) {
        if (tl.indexOf(t) >= 0) s += 3;
        s += it.hay.split(t).length - 1;
      });
      scored.push({ it: it, s: s });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    var total = scored.length;
    scored = scored.slice(0, 80);

    var groups = {};
    scored.forEach(function (r) { (groups[r.it.type] = groups[r.it.type] || []).push(r.it); });

    var html = '';
    GROUP_ORDER.forEach(function (type) {
      var arr = groups[type];
      if (!arr || !arr.length) return;
      html += '<div class="lms-res-group"><div class="lms-res-grouphead">' + esc(type) + ' <span>(' + arr.length + ')</span></div>';
      arr.forEach(function (it) {
        var i = _index.indexOf(it);
        var title = highlight(esc(it.title), tokens);
        var snip = highlight(esc(snippet(it.body || '', tokens)), tokens);
        html += '<button type="button" class="lms-res" data-i="' + i + '">' +
          '<span class="lms-res-loc">' + esc(it.loc || '') + '</span>' +
          '<span class="lms-res-title">' + title + '</span>' +
          (snip ? '<span class="lms-res-snip">' + snip + '</span>' : '') +
          '</button>';
      });
      html += '</div>';
    });

    resEl.innerHTML = html;
    if (metaEl) metaEl.textContent = total + ' result' + (total === 1 ? '' : 's') + ' for “' + String(q).trim() + '”' + (total > 80 ? ' (showing first 80)' : '');

    Array.prototype.forEach.call(resEl.querySelectorAll('.lms-res'), function (b) {
      b.addEventListener('click', function () {
        var it = _index[+b.getAttribute('data-i')];
        if (it && it.go) go(it.go);
      });
    });
  }

  // Sidebar input: open the Search page (if not already on it) and run the search.
  function navSearch(v) {
    var p = document.getElementById('page-search');
    if (p && p.classList.contains('active') === false) { try { showPage('search', null); } catch (e) {} }
    search(v);
  }

  // expose for inline handlers
  window.lmsSearch = search;
  window.lmsNavSearch = navSearch;

  // "/" focuses the sidebar search box
  document.addEventListener('keydown', function (e) {
    var tag = ((document.activeElement || {}).tagName || '').toLowerCase();
    if (e.key === '/' && tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
      var i = document.getElementById('lms-search-input');
      if (i) { e.preventDefault(); i.focus(); }
    }
  });
})();
