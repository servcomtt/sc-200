(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.QuestionTypes = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /**
   * Question type model shared by the server (validation) and the study SPA (scoring).
   *
   *  single | multi | true_false  options: [{key,text}]   answer: ["A", ...]
   *  hotspot   options: { prompts: [{id,label,choices:[string,...]}] }
   *            answer:  { <promptId>: <choiceIndex> }
   *            One drop-down per prompt (Yes/No statements, "select the table", ...).
   *  dragdrop  options: { items: [{id,text}], slots: [{id,label}], reuse?: boolean }
   *            answer:  { <slotId>: <itemId> }
   *            Ordered "build the sequence" items are slots in order (label = "Step 1").
   */
  const CLASSIC = ['single', 'multi', 'true_false'];
  const INTERACTIVE = ['hotspot', 'dragdrop'];
  const ALL = CLASSIC.concat(INTERACTIVE);

  const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

  function parse(v) {
    if (typeof v !== 'string') return v;
    try { return JSON.parse(v); } catch (e) { return undefined; }
  }

  /** Returns an array of problem strings; empty array means valid. */
  function validate(type, optionsIn, answerIn) {
    const options = parse(optionsIn);
    const answer = parse(answerIn);
    const errs = [];
    if (!ALL.includes(type)) return [`Unknown question type "${type}".`];

    if (CLASSIC.includes(type)) {
      if (!Array.isArray(options) || options.length < 2) return ['options must be an array of at least 2 items.'];
      const keys = options.map((o) => o && o.key);
      if (keys.some((k) => !nonEmpty(k))) errs.push('every option needs a key.');
      if (new Set(keys).size !== keys.length) errs.push('option keys must be unique.');
      if (options.some((o) => !o || !nonEmpty(o.text))) errs.push('every option needs text.');
      if (!Array.isArray(answer) || !answer.length) errs.push('answer must be a non-empty array of option keys.');
      else {
        if (answer.some((a) => !keys.includes(a))) errs.push('answer contains a key that is not an option.');
        if (new Set(answer).size !== answer.length) errs.push('answer keys must be unique.');
        if (type === 'single' && answer.length !== 1) errs.push('single questions need exactly one answer.');
        if (type === 'multi' && answer.length < 2) errs.push('multi questions need at least two answers.');
        if (type === 'true_false' && (options.length !== 2 || answer.length !== 1)) errs.push('true_false needs 2 options and 1 answer.');
      }
      return errs;
    }

    if (type === 'hotspot') {
      if (!isObj(options) || !Array.isArray(options.prompts) || !options.prompts.length) return ['hotspot options need a prompts array.'];
      const ids = options.prompts.map((p) => p && p.id);
      if (ids.some((i) => !nonEmpty(i)) || new Set(ids).size !== ids.length) errs.push('prompt ids must be unique, non-empty strings.');
      options.prompts.forEach((p) => {
        if (!p || !nonEmpty(p.label)) errs.push(`prompt ${p && p.id}: label required.`);
        if (!p || !Array.isArray(p.choices) || p.choices.length < 2 || p.choices.some((c) => !nonEmpty(c))) errs.push(`prompt ${p && p.id}: at least 2 non-empty choices required.`);
      });
      if (!isObj(answer)) return errs.concat('hotspot answer must be an object of promptId -> choice index.');
      options.prompts.forEach((p) => {
        const a = answer[p && p.id];
        if (!Number.isInteger(a) || !p.choices || a < 0 || a >= p.choices.length) errs.push(`prompt ${p && p.id}: answer must be a valid choice index.`);
      });
      Object.keys(answer).forEach((k) => { if (!ids.includes(k)) errs.push(`answer references unknown prompt "${k}".`); });
      return errs;
    }

    // dragdrop
    if (!isObj(options) || !Array.isArray(options.items) || !Array.isArray(options.slots) || !options.slots.length) return ['dragdrop options need items and slots arrays.'];
    const itemIds = options.items.map((i) => i && i.id);
    const slotIds = options.slots.map((s) => s && s.id);
    if (itemIds.some((i) => !nonEmpty(i)) || new Set(itemIds).size !== itemIds.length) errs.push('item ids must be unique, non-empty strings.');
    if (slotIds.some((i) => !nonEmpty(i)) || new Set(slotIds).size !== slotIds.length) errs.push('slot ids must be unique, non-empty strings.');
    if (options.items.some((i) => !i || !nonEmpty(i.text))) errs.push('every item needs text.');
    if (options.slots.some((s) => !s || !nonEmpty(s.label))) errs.push('every slot needs a label.');
    if (!isObj(answer)) return errs.concat('dragdrop answer must be an object of slotId -> itemId.');
    slotIds.forEach((s) => { if (!itemIds.includes(answer[s])) errs.push(`slot ${s}: answer must be an item id.`); });
    Object.keys(answer).forEach((k) => { if (!slotIds.includes(k)) errs.push(`answer references unknown slot "${k}".`); });
    if (!options.reuse) {
      const used = slotIds.map((s) => answer[s]).filter(Boolean);
      if (new Set(used).size !== used.length) errs.push('an item is used twice but reuse is not enabled.');
    }
    return errs;
  }

  /**
   * Score a learner response.
   *  classic: response = ["A","C"]; hotspot: {promptId: idx}; dragdrop: {slotId: itemId}
   * Returns { correct, earned, possible } (partial credit for hotspot/dragdrop parts).
   */
  function score(type, optionsIn, answerIn, response) {
    const options = parse(optionsIn);
    const answer = parse(answerIn);
    if (CLASSIC.includes(type)) {
      const r = Array.isArray(response) ? response : [];
      const ok = r.length === answer.length && answer.every((a) => r.includes(a));
      return { correct: ok, earned: ok ? 1 : 0, possible: 1 };
    }
    const resp = isObj(response) ? response : {};
    const parts = type === 'hotspot' ? options.prompts : options.slots;
    let earned = 0;
    parts.forEach((p) => { if (resp[p.id] !== undefined && resp[p.id] === answer[p.id]) earned += 1; });
    return { correct: earned === parts.length, earned, possible: parts.length };
  }

  /** Display text for the correct answer (used in feedback and review). */
  function describeAnswer(type, optionsIn, answerIn) {
    const options = parse(optionsIn);
    const answer = parse(answerIn);
    if (type === 'hotspot') return options.prompts.map((p) => `${p.label}: ${p.choices[answer[p.id]]}`);
    if (type === 'dragdrop') {
      const text = Object.fromEntries(options.items.map((i) => [i.id, i.text]));
      return options.slots.map((s) => `${s.label}: ${text[answer[s.id]]}`);
    }
    return answer.map((k) => { const o = options.find((x) => x.key === k); return `${k}. ${o ? o.text : ''}`; });
  }

  return { CLASSIC, INTERACTIVE, ALL, validate, score, describeAnswer };
});
