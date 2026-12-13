/* SC-200 Study Buddy - "Numbers to Know" card on each chapter Summary tab.
 *
 * Data: NUMBERS_TO_KNOW in numbers_data.js (built from
 * scripts/content-generator/lesson-numbers.js). renderChSummary() appends markup(ch).
 * Read-only: no state, no storage.
 */
(function () {
  'use strict';

  var COLUMNS = [
    ['concept', 'Concept'],
    ['value', 'Value'],
    ['meaning', 'Meaning'],
    ['exam', 'Exam relevance'],
    ['caveat', 'Caveat'],
  ];

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function markup(ch) {
    var data = typeof NUMBERS_TO_KNOW !== 'undefined' ? NUMBERS_TO_KNOW : null;
    var rows = data && data.chapters && data.chapters[ch];
    if (!rows || !rows.length) return '';
    var pairs = (data.confused || []).filter(function (p) { return (p.ch || []).indexOf(ch) !== -1; });

    var table =
      '<div class="ntk-scroll" tabindex="0" role="region" aria-label="Numbers to know table">' +
      '<table class="ntk-table"><caption class="kc-sr-only">Numbers to know for this chapter</caption><thead><tr>' +
      COLUMNS.map(function (c) { return '<th scope="col">' + c[1] + '</th>'; }).join('') +
      '<th scope="col">Source</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' +
          COLUMNS.map(function (c, i) {
            var tag = i === 0 ? 'th scope="row"' : 'td';
            var close = i === 0 ? 'th' : 'td';
            var cls = c[0] === 'value' ? ' class="ntk-value"' : '';
            return '<' + tag + cls + ' data-label="' + c[1] + '">' + esc(r[c[0]]) + '</' + close + '>';
          }).join('') +
          '<td data-label="Source"><a href="' + esc(r.source) + '" target="_blank" rel="noopener">Microsoft Learn ↗' +
          '<span class="kc-sr-only"> (opens in a new tab)</span></a></td></tr>';
      }).join('') +
      '</tbody></table></div>';

    var confused = pairs.length
      ? '<h4 class="ntk-subtitle">Commonly confused</h4><ul class="ntk-confused">' +
        pairs.map(function (p) {
          return '<li><strong>' + esc(p.a) + '</strong> vs <strong>' + esc(p.b) + '</strong><span class="ntk-tip">' + esc(p.tip) + '</span></li>';
        }).join('') + '</ul>'
      : '';

    return (
      '<section class="card ntk-card" aria-labelledby="ntk-title-' + esc(ch) + '">' +
      '<h3 class="ntk-title" id="ntk-title-' + esc(ch) + '">Numbers to Know</h3>' +
      '<p class="ntk-lead">Limits, dates, and values from this chapter, checked against Microsoft Learn in October 2026. Limits change, so confirm them on the source page before exam day.</p>' +
      table + confused + '</section>'
    );
  }

  window.SC200Numbers = { markup: markup };
})();
