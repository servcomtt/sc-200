/* SC-200 Study Buddy - per-lesson knowledge check.
 *
 * Data: KNOWLEDGE_CHECKS in knowledge_checks.js (built from
 * scripts/content-generator/lesson-knowledge-checks.js). renderTopics() calls
 * markup(ch, index) at the end of each Key Topic slide. This module handles its own
 * change/submit/retry events and keeps answers in memory only, so practice scores,
 * chapter progress and saved state are never touched. A retry or reload starts fresh.
 */
(function () {
  'use strict';

  // "ch1-0" -> { selected: { questionIndex: letter }, submitted: bool, missing: number }
  var sessions = {};

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function questionsFor(key) {
    var parts = String(key).split('-');
    var data = typeof KNOWLEDGE_CHECKS !== 'undefined' ? KNOWLEDGE_CHECKS : null;
    var chapter = data && data[parts[0]];
    return (chapter && chapter[Number(parts[1])]) || [];
  }

  function session(key) {
    if (!sessions[key]) sessions[key] = { selected: {}, submitted: false, missing: 0 };
    return sessions[key];
  }

  function optionMarkup(key, qi, question, option) {
    var s = session(key);
    var letter = option[0];
    var picked = s.selected[qi] === letter;
    var isAnswer = question.ans === letter;
    var cls = 'kc-option';
    var note = '';
    if (s.submitted) {
      if (isAnswer) {
        cls += ' is-answer';
        note = '<span class="kc-option-note">' + (picked ? 'Your answer — correct' : 'Correct answer') + '</span>';
      } else if (picked) {
        cls += ' is-wrong';
        note = '<span class="kc-option-note">Your answer — incorrect</span>';
      }
    } else if (picked) {
      cls += ' is-picked';
    }
    var inputId = 'kc-' + key + '-' + qi + '-' + letter;
    return (
      '<label class="' + cls + '" for="' + esc(inputId) + '">' +
      '<input id="' + esc(inputId) + '" type="radio" name="kc-' + esc(key) + '-' + qi + '" value="' + esc(letter) + '"' +
      (picked ? ' checked' : '') + (s.submitted ? ' disabled' : '') +
      ' data-kc-key="' + esc(key) + '" data-kc-q="' + qi + '" />' +
      '<span class="kc-letter" aria-hidden="true">' + esc(letter) + '</span>' +
      '<span class="kc-option-text">' + esc(option[1]) + note + '</span></label>'
    );
  }

  function feedbackMarkup(key, qi, question) {
    var s = session(key);
    if (!s.submitted) return '';
    var correct = s.selected[qi] === question.ans;
    var title = correct ? 'Correct.' : 'Incorrect. Correct answer: ' + question.ans + '.';
    return (
      '<div class="kc-feedback ' + (correct ? 'ok' : 'no') + '">' +
      '<div class="kc-feedback-title">' + esc(title) + '</div>' +
      '<p class="kc-feedback-body">' + esc(question.explain) + '</p>' +
      (question.ref && question.ref.url
        ? '<a class="kc-ref" href="' + esc(question.ref.url) + '" target="_blank" rel="noopener">Microsoft Learn: ' +
          esc(question.ref.label) + ' ↗<span class="kc-sr-only"> (opens in a new tab)</span></a>'
        : '') +
      '</div>'
    );
  }

  function inner(key) {
    var questions = questionsFor(key);
    var s = session(key);
    var total = questions.length;
    var points = 0;
    questions.forEach(function (q, qi) { if (s.selected[qi] === q.ans) points++; });

    var actions = s.submitted
      ? '<p class="kc-score" role="status" tabindex="-1">You answered ' + points + ' of ' + total + ' correctly.' +
        (points === total ? ' Well done.' : ' Review the explanations, then retry.') + '</p>' +
        '<button class="btn btn-outline" type="button" data-kc-retry="' + esc(key) + '">Retry knowledge check</button>'
      : (s.missing ? '<p class="kc-error" role="alert">Answer all questions before submitting (' + s.missing + ' remaining).</p>' : '') +
        '<button class="btn btn-primary" type="submit">Submit answers</button>';

    return (
      '<div class="kc-head"><h3 class="kc-title" id="kc-title-' + esc(key) + '">Knowledge check</h3>' +
      '<span class="kc-pill">' + total + ' questions · not graded</span></div>' +
      '<p class="kc-lead">Check what this lesson taught. Answers appear after you submit; nothing here changes your quiz scores or progress.</p>' +
      '<form class="kc-form" data-kc-form="' + esc(key) + '" novalidate>' +
      questions.map(function (q, qi) {
        return (
          '<fieldset class="kc-question" data-kc-question="' + qi + '">' +
          '<legend><span class="kc-number">Question ' + (qi + 1) + ' of ' + total + '</span>' + esc(q.q) + '</legend>' +
          '<div class="kc-options">' + q.opts.map(function (o) { return optionMarkup(key, qi, q, o); }).join('') + '</div>' +
          feedbackMarkup(key, qi, q) +
          '</fieldset>'
        );
      }).join('') +
      '<div class="kc-actions">' + actions + '</div></form>'
    );
  }

  function markup(ch, index) {
    var key = ch + '-' + index;
    if (!questionsFor(key).length) return '';
    return (
      '<section class="knowledge-check" aria-labelledby="kc-title-' + esc(key) + '" data-kc-section="' + esc(key) + '">' +
      inner(key) + '</section>'
    );
  }

  function rerender(key, focusSelector) {
    var section = document.querySelector('[data-kc-section="' + key + '"]');
    if (!section) return;
    section.innerHTML = inner(key);
    var target = focusSelector && section.querySelector(focusSelector);
    if (target) target.focus();
  }

  document.addEventListener('change', function (event) {
    var input = event.target;
    if (!input.getAttribute || !input.getAttribute('data-kc-key')) return;
    var key = input.getAttribute('data-kc-key');
    var s = session(key);
    if (s.submitted) return;
    s.selected[input.getAttribute('data-kc-q')] = input.value;
    // Mirror the selection on the labels without a re-render, so focus stays put.
    var group = input.form.querySelectorAll('input[name="' + input.name + '"]');
    Array.prototype.forEach.call(group, function (el) {
      el.parentNode.classList.toggle('is-picked', el.checked);
    });
  });

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form.getAttribute || !form.getAttribute('data-kc-form')) return;
    event.preventDefault();
    var key = form.getAttribute('data-kc-form');
    var s = session(key);
    var unanswered = [];
    questionsFor(key).forEach(function (q, qi) { if (!s.selected[qi]) unanswered.push(qi); });
    if (unanswered.length) {
      s.missing = unanswered.length;
      rerender(key, '[data-kc-question="' + unanswered[0] + '"] input');
      return;
    }
    s.missing = 0;
    s.submitted = true;
    rerender(key, '.kc-score');
  });

  document.addEventListener('click', function (event) {
    var retry = event.target.closest && event.target.closest('[data-kc-retry]');
    if (!retry) return;
    var key = retry.getAttribute('data-kc-retry');
    sessions[key] = { selected: {}, submitted: false, missing: 0 };
    rerender(key, 'input');
  });

  window.SC200KnowledgeCheck = { markup: markup };
})();
