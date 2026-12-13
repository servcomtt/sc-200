(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./question-types.js'));
  else root.InteractiveQuestions = factory(root.QuestionTypes);
})(typeof self !== 'undefined' ? self : this, function (QT) {
  'use strict';

  /**
   * DOM player for hotspot and dragdrop questions. Every control is a native <select>, so the
   * question works with keyboard and screen readers; drag-and-drop is an optional enhancement
   * for dragdrop items (dropping an item onto a slot sets that slot's <select>).
   *
   * A question object: { num, kind: 'hotspot'|'dragdrop', q, data: <options object>, ans: <answer map> }
   */

  function el(doc, tag, attrs, text) {
    const n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach((k) => { if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]); });
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function parts(q) { return q.kind === 'hotspot' ? q.data.prompts : q.data.slots; }

  function render(q, container, doc) {
    doc = doc || container.ownerDocument;
    container.textContent = '';
    container.classList.add('pqi', 'pqi-' + q.kind);
    const hint = el(doc, 'p', { class: 'pqi-hint', id: 'pqi-hint-' + q.num },
      q.kind === 'hotspot'
        ? 'Select one answer for each row.'
        : 'Choose an item for each slot. You can also drag an item onto a slot.');
    container.appendChild(hint);

    if (q.kind === 'dragdrop') {
      const pool = el(doc, 'ul', { class: 'pqi-pool', 'aria-label': 'Available items' });
      q.data.items.forEach((it) => {
        const li = el(doc, 'li', { class: 'pqi-item', draggable: 'true', 'data-item': it.id }, it.text);
        li.addEventListener('dragstart', (e) => { if (e.dataTransfer) e.dataTransfer.setData('text/plain', it.id); });
        pool.appendChild(li);
      });
      container.appendChild(pool);
    }

    const list = el(doc, 'div', { class: 'pqi-rows', role: 'group', 'aria-describedby': 'pqi-hint-' + q.num });
    parts(q).forEach((p) => {
      const row = el(doc, 'div', { class: 'pqi-row', 'data-part': p.id });
      const selId = `pqi-${q.num}-${p.id}`;
      row.appendChild(el(doc, 'label', { for: selId, class: 'pqi-label' }, p.label));
      const sel = el(doc, 'select', { id: selId, class: 'pqi-select', 'data-part': p.id });
      sel.appendChild(el(doc, 'option', { value: '' }, 'Select…'));
      if (q.kind === 'hotspot') {
        p.choices.forEach((c, i) => sel.appendChild(el(doc, 'option', { value: String(i) }, c)));
      } else {
        q.data.items.forEach((it) => sel.appendChild(el(doc, 'option', { value: it.id }, it.text)));
        sel.addEventListener('dragover', (e) => e.preventDefault());
        sel.addEventListener('drop', (e) => {
          e.preventDefault();
          const id = e.dataTransfer && e.dataTransfer.getData('text/plain');
          if (id) { sel.value = id; sel.dispatchEvent(new doc.defaultView.Event('change', { bubbles: true })); }
        });
      }
      row.appendChild(sel);
      row.appendChild(el(doc, 'span', { class: 'pqi-result', 'aria-live': 'polite' }));
      list.appendChild(row);
    });
    container.appendChild(list);
  }

  function getResponse(q, container) {
    const resp = {};
    container.querySelectorAll('select.pqi-select').forEach((s) => {
      if (s.value === '') return;
      resp[s.getAttribute('data-part')] = q.kind === 'hotspot' ? Number(s.value) : s.value;
    });
    return resp;
  }

  function isComplete(q, container) {
    return parts(q).every((p) => {
      const s = container.querySelector(`select[data-part="${p.id}"]`);
      return s && s.value !== '';
    });
  }

  /** Locks the controls; when reveal is true marks each row right/wrong and shows the correct value. */
  function lock(q, container, reveal) {
    const answerText = QT.describeAnswer(q.kind, q.data, q.ans);
    const resp = getResponse(q, container);
    parts(q).forEach((p, i) => {
      const row = container.querySelector(`.pqi-row[data-part="${p.id}"]`);
      const sel = row.querySelector('select');
      sel.disabled = true;
      if (!reveal) return;
      const ok = resp[p.id] !== undefined && resp[p.id] === q.ans[p.id];
      row.classList.add(ok ? 'correct' : 'wrong');
      const out = row.querySelector('.pqi-result');
      out.textContent = ok ? '✓ Correct' : '✗ Incorrect. Correct: ' + answerText[i].slice(p.label.length + 2);
    });
    container.querySelectorAll('.pqi-item').forEach((n) => n.setAttribute('draggable', 'false'));
  }

  /** Human-readable summary of a learner response, for the results review. */
  function summarize(q, resp) {
    return parts(q).map((p) => {
      const r = resp[p.id];
      if (r === undefined) return `${p.label}: (none)`;
      const shown = q.kind === 'hotspot' ? p.choices[r] : (q.data.items.find((i) => i.id === r) || {}).text;
      return `${p.label}: ${shown}`;
    });
  }

  return { render, getResponse, isComplete, lock, summarize };
});
