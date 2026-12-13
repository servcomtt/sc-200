// ============================================================
// DataPlus Study Buddy — Practice Labs Engine v2.2
// Interactions: ClickMatch, ClickOrder, FillBlank, IDE CodeLab
//
// Python Runtime (two modes, selected automatically):
//   DOCKER mode  — when window.SB_ORCH_URL is set, provisions an
//                  isolated Docker container via the Lab Orchestrator.
//                  Real server-side execution; supports pandas, numpy, etc.
//   SKULPT mode  — in-browser Skulpt 1.2.0 when offline or no orchestrator.
//                  Zero-config fallback; no installation required.
// ============================================================

// ---- IDE State ----
var _ideState = {};

// ---- Docker session map  actId → session_id ----
var _dockerSessions = {};

// ---- IDE Code Lab Renderer ----
function renderCodeLab(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;

  // Separate markdown instruction cells and runnable code cells
  const codeCells = act.cells.filter(c => c.type === 'code');

  if (codeCells.length === 0) { container.innerHTML = '<p style="color:var(--text-muted)">No code cells defined.</p>'; return; }

  // Build tab labels (filename style)
  const tabLabels = codeCells.map((_, i) => {
    if (codeCells.length === 1) return 'main.py';
    if (i === 0) return 'setup.py';
    return 'exercise_' + i + '.py';
  });

  // Pair each code cell with the markdown block that precedes it in `cells` order
  let pendingMd = '';
  const instructions = [];
  for (const c of act.cells) {
    if (c.type === 'markdown') pendingMd = c.content;
    if (c.type === 'code') {
      instructions.push(pendingMd);
      pendingMd = '';
    }
  }

  // Init IDE state
  _ideState[actId] = {
    activeTab: 0,
    cells: codeCells.map(c => ({ code: c.code })),  // mutable copies
    origCells: codeCells.map(c => c.code),           // originals for reset
    tabLabels: tabLabels,
    instructions: instructions
  };

  // Runtime status badge — Docker takes priority over Skulpt
  const isDocker   = typeof SbLabs !== 'undefined' && SbLabs.isDockerMode();
  const skulptReady = typeof Sk !== 'undefined';
  const statusHtml = isDocker
    ? '<span class="ide-status-dot" style="color:#1a73e8">🐳 Docker lab</span>'
    : skulptReady
      ? '<span class="ide-status-dot" style="color:#2da44e">● Python 3 ready</span>'
      : '<span class="ide-status-dot" style="color:#cf222e">⚠ Runtime loading…</span>';

  // Build tabs HTML
  const tabsHtml = tabLabels.length > 1
    ? `<div class="ide-tabs" id="ide-tabs-${actId}">${tabLabels.map((label, i) =>
        `<span class="ide-tab${i === 0 ? ' active' : ''}" onclick="ideShowTab('${actId}',${i})">${label}</span>`
      ).join('')}</div>`
    : `<div class="ide-tabs" id="ide-tabs-${actId}"><span class="ide-tab active">${tabLabels[0]}</span></div>`;

  // Build instruction box (shown above IDE, changes per tab)
  const instrLabel = '<span class="ide-instr-label">📋 Exercise Instructions</span>';
  const firstInstr = instructions[0]
    ? `<div class="cl-md" id="ide-instr-${actId}">${instrLabel}${instructions[0]}</div>`
    : `<div class="cl-md" id="ide-instr-${actId}" style="display:none">${instrLabel}</div>`;

  // Build the IDE window
  const lineCount = (codeCells[0].code.match(/\n/g) || []).length + 1;
  const lineNums  = Array.from({length: lineCount}, (_, i) => i + 1).join('\n');
  const editorRows = Math.max(8, lineCount + 2);

  container.innerHTML = firstInstr + `
    <div class="ide-lab" id="ide-${actId}">
      <div class="ide-lab-header">
        <span class="ide-lab-badge">🧪 Lab Activity</span>
        <span class="ide-lab-title">${act.title}</span>
        <span class="ide-lab-counter" id="ide-counter-${actId}">${codeCells.length > 1 ? '1 / ' + codeCells.length : 'Python'}</span>
      </div>
      <div class="ide-toolbar">
        <button class="ide-run-btn" id="ide-run-${actId}" onclick="ideRun('${actId}')">▶ Run</button>
        <button class="ide-reset-btn" onclick="ideReset('${actId}')">↺ Reset</button>
        <button class="ide-explain-btn btn-py-walkthrough" onclick="ideExplainCode('${actId}')">Line-by-line guide</button>
        <div class="ide-toolbar-right">${statusHtml}</div>
      </div>
      ${tabsHtml}
      <div class="ide-editor-wrap">
        <div class="ide-line-nums" id="ide-lnum-${actId}">${lineNums}</div>
        <textarea class="ide-editor" id="ide-code-${actId}"
          spellcheck="false" rows="${editorRows}"
          oninput="ideUpdateLines('${actId}')"
          onscroll="ideSync('${actId}')"
          onkeydown="ideKeyDown(event,'${actId}')">${codeCells[0].code}</textarea>
      </div>
      <div class="ide-console">
        <div class="ide-console-header">
          <span class="ide-console-label">Console</span>
          <span class="ide-console-meta" id="ide-meta-${actId}">Click ▶ Run to execute</span>
        </div>
        <div class="ide-console-output idle" id="ide-out-${actId}">— output will appear here —</div>
      </div>
    </div>`;
}

// ---- IDE Helper Functions ----

function ideUpdateLines(actId) {
  const editor  = document.getElementById('ide-code-' + actId);
  const lineDiv = document.getElementById('ide-lnum-' + actId);
  if (!editor || !lineDiv) return;
  const count = (editor.value.match(/\n/g) || []).length + 1;
  lineDiv.textContent = Array.from({length: count}, (_, i) => i + 1).join('\n');
  lineDiv.scrollTop = editor.scrollTop;
}

function ideSync(actId) {
  const editor  = document.getElementById('ide-code-' + actId);
  const lineDiv = document.getElementById('ide-lnum-' + actId);
  if (editor && lineDiv) lineDiv.scrollTop = editor.scrollTop;
}

function ideKeyDown(e, actId) {
  // Tab key → insert 4 spaces instead of losing focus
  if (e.key === 'Tab') {
    e.preventDefault();
    const ta = e.target;
    const start = ta.selectionStart, end = ta.selectionEnd;
    ta.value = ta.value.substring(0, start) + '    ' + ta.value.substring(end);
    ta.selectionStart = ta.selectionEnd = start + 4;
    ideUpdateLines(actId);
  }
}

function ideExplainCode(actId) {
  const editor = document.getElementById('ide-code-' + actId);
  const act = _getActivity(actId);
  if (!editor || !act) return;
  const code = editor.value || '';
  if (!code.trim()) return;
  const title = act.title ? act.title + ' — Python' : 'Lab code';
  if (typeof openCodeWalkthrough === 'function') {
    openCodeWalkthrough(code, typeof explainPythonLines === 'function' ? explainPythonLines(code) : null, title);
  }
}

function ideShowTab(actId, tabIdx) {
  const st = _ideState[actId];
  if (!st) return;
  const editor = document.getElementById('ide-code-' + actId);
  // Save current cell's edited code
  if (editor) st.cells[st.activeTab].code = editor.value;
  st.activeTab = tabIdx;
  // Update tab highlights
  const tabsEl = document.getElementById('ide-tabs-' + actId);
  if (tabsEl) tabsEl.querySelectorAll('.ide-tab').forEach((t, i) => t.classList.toggle('active', i === tabIdx));
  // Load new cell code
  if (editor) { editor.value = st.cells[tabIdx].code; ideUpdateLines(actId); }
  // Update counter
  const counter = document.getElementById('ide-counter-' + actId);
  if (counter && st.cells.length > 1) counter.textContent = (tabIdx + 1) + ' / ' + st.cells.length;
  // Update instruction box
  const instrEl = document.getElementById('ide-instr-' + actId);
  if (instrEl) {
    const instrText = st.instructions[tabIdx] || '';
    instrEl.innerHTML = instrText
      ? '<span class="ide-instr-label">📋 Exercise Instructions</span>' + instrText
      : '';
    instrEl.style.display = instrText ? 'block' : 'none';
  }
  // Clear console
  const out  = document.getElementById('ide-out-'  + actId);
  const meta = document.getElementById('ide-meta-' + actId);
  if (out)  { out.className  = 'ide-console-output idle'; out.textContent = '— output will appear here —'; }
  if (meta) meta.textContent = 'Click ▶ Run to execute';
}

function ideRun(actId) {
  const btn    = document.getElementById('ide-run-'  + actId);
  const editor = document.getElementById('ide-code-' + actId);
  const output = document.getElementById('ide-out-'  + actId);
  const meta   = document.getElementById('ide-meta-' + actId);
  if (!editor || !output) return;

  const code = editor.value;
  btn.innerHTML = '⏳ Running…';
  btn.disabled  = true;
  output.className  = 'ide-console-output running';
  output.textContent = '';
  if (meta) meta.textContent = 'executing…';

  // ── Docker path ───────────────────────────────────────────────────────────
  // Use the Lab Orchestrator for real server-side execution when configured.

  if (typeof SbLabs !== 'undefined' && SbLabs.isDockerMode()) {
    ideRunDocker(actId, code, btn, output, meta);
    return;
  }

  // ── Skulpt path (offline / no orchestrator) ───────────────────────────────

  if (typeof Sk === 'undefined') {
    output.className  = 'ide-console-output error';
    output.textContent = '❌ Python runtime not loaded. Check your internet connection and refresh the page.';
    btn.innerHTML = '▶ Run'; btn.disabled = false;
    if (meta) meta.textContent = 'runtime error';
    return;
  }

  let outText = '';
  function outf(text) {
    outText += text;
    output.textContent = outText;
    output.className = 'ide-console-output ok';
    output.scrollTop = output.scrollHeight;
  }
  function builtinRead(x) {
    if (Sk.builtinFiles === undefined || Sk.builtinFiles['files'][x] === undefined)
      throw "File not found: '" + x + "'";
    return Sk.builtinFiles['files'][x];
  }

  Sk.configure({ output: outf, read: builtinRead, __future__: Sk.python3, execLimit: 15000 });
  Sk.misceval.asyncToPromise(() =>
    Sk.importMainWithBody('<stdin>', false, code, true)
  ).then(() => {
    if (!outText.trim()) { output.className = 'ide-console-output idle'; output.textContent = '(program ran — no output)'; }
    btn.innerHTML = '▶ Run'; btn.disabled = false;
    if (meta) meta.textContent = 'last run: ' + new Date().toLocaleTimeString();
  }).catch(err => {
    const msg = (err.toString ? err.toString() : String(err)).replace(/^.*?Error:/,'Error:');
    output.textContent = '❌ ' + msg;
    output.className   = 'ide-console-output error';
    btn.innerHTML = '▶ Run'; btn.disabled = false;
    if (meta) meta.textContent = '⚠ error — check code above';
  });
}

/**
 * Docker execution path for ideRun().
 * Provisions a container on first run (or reuses existing session),
 * forwards the code, and streams the result back into the console UI.
 */
async function ideRunDocker(actId, code, btn, output, meta) {
  try {
    // ── Ensure a session exists ──────────────────────────────────────────────
    let sessionId = _dockerSessions[actId];

    if (!sessionId) {
      if (meta) meta.textContent = '🐳 provisioning lab…';
      output.textContent = '⏳ Starting your isolated lab environment…';

      // Start an LMS attempt so the orchestrator can report back completion
      const attempt = typeof SbLabs !== 'undefined'
        ? await SbLabs.startAttempt(actId)
        : null;

      const provResult = await SbLabs.provision(
        actId,
        'python',
        attempt?.attempt_id || null
      );

      if (!provResult || !provResult.session_id) {
        throw new Error('Lab environment could not be started. Running in browser fallback instead.');
      }

      sessionId = provResult.session_id;
      _dockerSessions[actId] = sessionId;
      if (meta) meta.textContent = '🐳 container ready';
    }

    // ── Execute ───────────────────────────────────────────────────────────────
    if (meta) meta.textContent = 'executing…';
    const result = await SbLabs.execCode(sessionId, code, 30);

    // ── Display result ────────────────────────────────────────────────────────
    const hasOut    = result.stdout && result.stdout.trim().length > 0;
    const hasErr    = result.stderr && result.stderr.trim().length > 0;
    const succeeded = result.exit_code === 0;

    if (!hasOut && !hasErr) {
      output.className  = 'ide-console-output idle';
      output.textContent = '(program ran — no output)';
    } else {
      output.className  = succeeded ? 'ide-console-output ok' : 'ide-console-output error';
      output.textContent = (hasOut ? result.stdout : '') +
                           (hasErr ? (hasOut ? '\n' : '') + result.stderr : '');
      output.scrollTop  = output.scrollHeight;
    }

    btn.innerHTML = '▶ Run';
    btn.disabled  = false;
    if (meta) meta.textContent = 'last run: ' + new Date().toLocaleTimeString();

    // Log the run event to the LMS (best-effort)
    const attempt = typeof SbLabs !== 'undefined'
      ? null  // attempt_id stored in orchestrator session; not needed here
      : null;
    if (typeof SbLabs !== 'undefined') {
      SbLabs.logEvent(null, 'docker_code_run', {
        actId, exit_code: result.exit_code,
        stdout_len: (result.stdout || '').length
      });
    }

  } catch (err) {
    // Graceful fallback to Skulpt if Docker provisioning fails
    console.warn('[ideRunDocker] Docker exec failed, falling back to Skulpt:', err.message);
    delete _dockerSessions[actId];

    output.className  = 'ide-console-output error';
    output.textContent = '❌ Docker: ' + err.message + '\n↩ Falling back to browser runtime…';
    btn.innerHTML = '▶ Run';
    btn.disabled  = false;
    if (meta) meta.textContent = '⚠ docker error — retrying locally';

    // Re-run in Skulpt after a brief delay so user can read the message
    setTimeout(() => ideRun(actId), 1200);
  }
}

function ideReset(actId) {
  const st = _ideState[actId];
  if (!st) return;
  const tabIdx = st.activeTab;
  // Restore original code for current tab
  st.cells[tabIdx].code = st.origCells[tabIdx];
  const editor = document.getElementById('ide-code-' + actId);
  if (editor) { editor.value = st.origCells[tabIdx]; ideUpdateLines(actId); }
  // Clear console
  const out  = document.getElementById('ide-out-'  + actId);
  const meta = document.getElementById('ide-meta-' + actId);
  if (out)  { out.className = 'ide-console-output idle'; out.textContent = '— output will appear here —'; }
  if (meta) meta.textContent = 'Click ▶ Run to execute';
  // Wipe Docker workspace so files written in previous runs are removed
  const sessionId = _dockerSessions[actId];
  if (sessionId && typeof SbLabs !== 'undefined') {
    SbLabs.resetSession(sessionId);
  }
}

// Clean up Docker sessions when the user navigates away
window.addEventListener('beforeunload', function () {
  for (const actId in _dockerSessions) {
    const sid = _dockerSessions[actId];
    if (sid && typeof SbLabs !== 'undefined') SbLabs.cleanupSession(sid);
  }
});

// ---- Click-Match Engine ----
// Click an item from the bank to select it, then click a zone to place it.
// Click a placed item to return it to the bank.
let _cmState = {};

function initClickMatch(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const shuffled = [...act.items].sort(() => Math.random() - 0.5);
  _cmState[actId] = { placed: {}, selected: null, shuffled };
  _renderClickMatch(actId);
}

function _renderClickMatch(actId) {
  const act = _getActivity(actId);
  const st = _cmState[actId];
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;

  const placed = st.placed;
  const inZone = {};
  act.categories.forEach(c => inZone[c] = []);
  const unplaced = [];
  st.shuffled.forEach((item, i) => {
    if (placed[i] !== undefined) inZone[placed[i]].push({ item, i });
    else unplaced.push({ item, i });
  });

  const selClass = (i) => st.selected === i ? ' cm-selected' : '';

  container.innerHTML = `
    <p class="lab-hint">${_escapeHtml(act.instructions || 'Click a card to select it, then click a category zone to place it. Click a placed card to return it.')}</p>
    <div class="cm-bank" id="cm-bank-${actId}">
      ${unplaced.length === 0
        ? '<em class="cm-empty">All cards placed!</em>'
        : unplaced.map(({ item, i }) => `
          <div class="cm-card${selClass(i)}" onclick="cmSelectCard('${actId}',${i})" id="cm-card-${actId}-${i}">
            ${item.text}
          </div>`).join('')}
    </div>
    <div class="cm-zones">
      ${act.categories.map(cat => `
        <div class="cm-zone ${st.selected !== null ? 'cm-zone-active' : ''}" onclick="cmPlaceCard('${actId}','${cat.replace(/'/g,"\\'")}')">
          <div class="cm-zone-label">${cat}</div>
          <div class="cm-zone-items">
            ${(inZone[cat] || []).map(({ item, i }) => `
              <div class="cm-card placed${selClass(i)}" onclick="event.stopPropagation();cmReturnCard('${actId}',${i})" id="cm-card-${actId}-${i}">
                ${item.text}
              </div>`).join('')}
          </div>
        </div>`).join('')}
    </div>
    <div class="lab-actions">
      <button class="btn btn-primary" onclick="checkClickMatch('${actId}')">✓ Check Answers</button>
      <button class="btn btn-outline" onclick="initClickMatch('${actId}')">↺ Reset</button>
    </div>
    <div class="lab-feedback" id="cm-feedback-${actId}" style="display:none"></div>`;
}

function cmSelectCard(actId, idx) {
  const st = _cmState[actId];
  st.selected = (st.selected === idx) ? null : idx;
  _renderClickMatch(actId);
}

function cmPlaceCard(actId, cat) {
  const st = _cmState[actId];
  if (st.selected === null) return;
  // Remove from any previous zone
  if (st.placed[st.selected] !== undefined) {
    delete st.placed[st.selected];
  }
  st.placed[st.selected] = cat;
  st.selected = null;
  _renderClickMatch(actId);
}

function cmReturnCard(actId, idx) {
  const st = _cmState[actId];
  delete st.placed[idx];
  st.selected = null;
  _renderClickMatch(actId);
}

function checkClickMatch(actId) {
  const act = _getActivity(actId);
  const st = _cmState[actId];
  const fb = document.getElementById('cm-feedback-' + actId);
  if (!fb) return;

  const total = st.shuffled.length;
  let unplaced = 0, correct = 0, wrong = 0;

  st.shuffled.forEach((item, i) => {
    if (st.placed[i] === undefined) { unplaced++; return; }
    if (st.placed[i] === item.category) correct++;
    else wrong++;
  });

  if (unplaced > 0) {
    fb.style.display = 'block';
    fb.className = 'lab-feedback warn';
    fb.textContent = `⚠️ ${unplaced} card(s) not placed yet. Click all cards into a category first.`;
    return;
  }

  fb.style.display = 'block';
  if (wrong === 0) {
    fb.className = 'lab-feedback success';
    fb.textContent = `✅ Perfect! All ${correct} cards correctly placed!`;
    // Show green on all placed cards
    st.shuffled.forEach((item, i) => {
      const card = document.getElementById(`cm-card-${actId}-${i}`);
      if (card) { card.classList.remove('wrong', 'right'); card.classList.add('right'); }
    });
  } else {
    fb.className = 'lab-feedback error';
    fb.innerHTML = `❌ ${correct} correct, ${wrong} incorrect. Wrong cards are highlighted — click them back and try again.`;
    st.shuffled.forEach((item, i) => {
      const card = document.getElementById(`cm-card-${actId}-${i}`);
      if (!card) return;
      card.classList.remove('wrong', 'right');
      if (st.placed[i] !== undefined) {
        card.classList.add(st.placed[i] === item.category ? 'right' : 'wrong');
      }
    });
  }
}

// ---- Click-Order Engine ----
// Each item has ↑ ↓ buttons to reorder. No drag needed.
let _coState = {};

function initClickOrder(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const shuffled = [...act.items].sort(() => Math.random() - 0.5);
  // Make sure shuffled differs from correct order
  let attempts = 0;
  while (shuffled.every((item, i) => item === act.answer[i]) && attempts < 10) {
    shuffled.sort(() => Math.random() - 0.5);
    attempts++;
  }
  _coState[actId] = { order: shuffled };
  _renderClickOrder(actId);
}

function _renderClickOrder(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const st = _coState[actId];
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;
  const n = st.order.length;

  container.innerHTML = `
    <p class="lab-hint">${_escapeHtml(act.instructions || 'Use the ↑ ↓ buttons to arrange the items in the correct sequence.')}</p>
    <div class="co-list" id="co-list-${actId}">
      ${st.order.map((item, i) => `
        <div class="co-card" id="co-card-${actId}-${i}">
          <span class="co-num">${i + 1}</span>
          <span class="co-text">${item}</span>
          <div class="co-btns">
            <button class="co-btn" ${i === 0 ? 'disabled' : ''} onclick="coMove('${actId}',${i},-1)" title="Move up">↑</button>
            <button class="co-btn" ${i === n - 1 ? 'disabled' : ''} onclick="coMove('${actId}',${i},1)" title="Move down">↓</button>
          </div>
        </div>`).join('')}
    </div>
    <div class="lab-actions">
      <button class="btn btn-primary" onclick="checkClickOrder('${actId}')">✓ Check Order</button>
      <button class="btn btn-outline" onclick="initClickOrder('${actId}')">↺ Shuffle & Reset</button>
    </div>
    <div class="lab-feedback" id="co-feedback-${actId}" style="display:none"></div>`;
}

function coMove(actId, idx, dir) {
  const st = _coState[actId];
  const arr = st.order;
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= arr.length) return;
  [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
  _renderClickOrder(actId);
}

function checkClickOrder(actId) {
  const act = _getActivity(actId);
  const st = _coState[actId];
  const fb = document.getElementById('co-feedback-' + actId);
  const current = st.order;
  const correct = act.answer;
  const allCorrect = current.every((item, i) => item === correct[i]);

  fb.style.display = 'block';
  if (allCorrect) {
    fb.className = 'lab-feedback success';
    fb.textContent = '✅ Correct order! ' + (act.explanation || '');
    document.querySelectorAll(`#co-list-${actId} .co-card`).forEach(c => {
      c.classList.remove('wrong', 'right'); c.classList.add('right');
    });
  } else {
    const correctCount = current.filter((item, i) => item === correct[i]).length;
    fb.className = 'lab-feedback error';
    fb.innerHTML = `❌ ${correctCount}/${correct.length} in the right position. Keep adjusting!<br><em>Hint: ${act.explanation || ''}</em>`;
    document.querySelectorAll(`#co-list-${actId} .co-card`).forEach((card, i) => {
      card.classList.remove('right', 'wrong');
      card.classList.add(current[i] === correct[i] ? 'right' : 'wrong');
    });
  }
}

// ---- Fill-in-the-Blank Engine ----
function initFillBlank(actId) {
  const act = _getActivity(actId);
  if (!act) return;
  const container = document.getElementById('lab-body-' + actId);
  if (!container) return;
  container.innerHTML = `
    <p class="lab-hint">${_escapeHtml(act.instructions || 'Type the missing word in each blank, then check your answers.')}</p>
    <div class="fb-list">
      ${act.questions.map((q, i) => `
        <div class="fb-item" id="fb-item-${actId}-${i}">
          <div class="fb-prompt">${_formatBlankPrompt(q.prompt, actId, i)}</div>
          <div class="fb-hint" id="fb-hint-${actId}-${i}" style="display:none">💡 Hint: starts with "${q.hints ? q.hints[0] : q.answer[0] + '...'}"</div>
        </div>`).join('')}
    </div>
    <div class="lab-actions">
      <button class="btn btn-primary" onclick="checkFillBlank('${actId}')">✓ Check All</button>
      <button class="btn btn-outline" onclick="initFillBlank('${actId}')">↺ Reset</button>
      <button class="btn btn-outline" onclick="showFbHints('${actId}')">💡 Show Hints</button>
    </div>
    <div class="lab-feedback" id="fb-feedback-${actId}" style="display:none"></div>`;
}

function _formatBlankPrompt(prompt, actId, qIdx) {
  return prompt.replace('_____', `<input class="fb-input" type="text" id="fb-ans-${actId}-${qIdx}" placeholder="type answer…" autocomplete="off" spellcheck="false" onkeydown="if(event.key==='Enter')checkFillBlank('${actId}')">`);
}

function checkFillBlank(actId) {
  const act = _getActivity(actId);
  let correct = 0;
  act.questions.forEach((q, i) => {
    const input = document.getElementById(`fb-ans-${actId}-${i}`);
    const item = document.getElementById(`fb-item-${actId}-${i}`);
    if (!input) return;
    const val = input.value.trim().toLowerCase();
    const ans = q.answer.toLowerCase();
    input.classList.remove('right', 'wrong');
    item.classList.remove('fb-correct', 'fb-wrong');
    if (val === ans) {
      input.classList.add('right'); item.classList.add('fb-correct'); correct++;
    } else {
      input.classList.add('wrong'); item.classList.add('fb-wrong');
      const hint = document.getElementById(`fb-hint-${actId}-${i}`);
      if (hint) { hint.style.display = 'block'; hint.textContent = `✓ Answer: ${q.answer}`; }
    }
  });
  const fb = document.getElementById('fb-feedback-' + actId);
  fb.style.display = 'block';
  if (correct === act.questions.length) {
    fb.className = 'lab-feedback success';
    fb.textContent = `✅ All ${correct} correct! Excellent work!`;
  } else {
    fb.className = 'lab-feedback error';
    fb.textContent = `${correct}/${act.questions.length} correct. Incorrect answers shown above.`;
  }
}

function showFbHints(actId) {
  const act = _getActivity(actId);
  act.questions.forEach((q, i) => {
    const hint = document.getElementById(`fb-hint-${actId}-${i}`);
    if (hint && hint.style.display === 'none') {
      hint.style.display = 'block';
      hint.textContent = `💡 Hint: "${q.hints ? q.hints[0] : q.answer.substring(0, 2) + '...'}"`;
    }
  });
}

// ---- Helpers ----
function _slugify(str) { return str.toLowerCase().replace(/[^a-z0-9]/g, '-'); }

function _escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _getActivity(actId) {
  for (const ch in LABS) {
    const found = LABS[ch].activities.find(a => a.id === actId);
    if (found) return found;
  }
  return null;
}

// ---- Lab Section Renderer ----
function renderLabSection(ch) {
  const chData = LABS[ch];
  if (!chData) return;
  const container = document.getElementById('lab-section-' + ch);
  if (!container) return;

  chData.activities.forEach(act => {
    const card = document.getElementById('lab-card-' + act.id);
    if (!card) return;

    // ── Upgrade card to immersive workspace layout (runs once) ─────────────
    if (!card.dataset.wsInit) {
      card.dataset.wsInit = '1';
      _upgradeLabCard(act, card);
    }

    // ── Render exercise body ───────────────────────────────────────────────
    if (act.type === 'click-match')  initClickMatch(act.id);
    else if (act.type === 'click-order') initClickOrder(act.id);
    else if (act.type === 'fill-blank')  initFillBlank(act.id);
    else if (act.type === 'code-lab')    renderCodeLab(act.id);
  });
}

/**
 * Rebuild a lab card's inner HTML to use the immersive workspace layout:
 *   header bar (title + badges)
 *   zones row  (objectives | attempt history)
 *   body       (existing lab-body-* div)
 */
function _upgradeLabCard(act, card) {
  const isGraded   = act.graded === true;
  const typeLbl    = { 'click-match':'Click & Match','click-order':'Click & Order',
                       'fill-blank':'Fill in Blanks','code-lab':'Code Lab' }[act.type] || act.type;
  const typeCss    = { 'click-match':'badge-drag','click-order':'badge-drag',
                       'fill-blank':'badge-fill','code-lab':'badge-code' }[act.type] || 'badge-drag';
  const gradedCss  = isGraded ? 'graded' : 'practice';
  const gradedLbl  = isGraded ? '🏆 Graded' : '🟣 Practice';
  const gradedBadgeCss = isGraded ? 'badge-graded' : 'badge-practice';

  card.classList.add(gradedCss);

  // Objectives (optional field on activity)
  const objs = act.objectives || [];
  const objHtml = objs.length
    ? '<ul class="lab-objective-list">' +
        objs.map((o) => `<li>${_escapeHtml(o)}</li>`).join('') + '</ul>'
    : '<span style="font-size:12px;color:var(--text-muted)">Complete the exercise below.</span>';

  const instr = typeof act.instructions === 'string' ? act.instructions.trim() : '';
  const codeRunHint =
    act.type === 'code-lab'
      ? `<p class="lab-code-runtime-note">Use <strong>▶ Run</strong> to execute the active tab (in-browser Python, or Docker if your environment uses the lab orchestrator). Switch tabs to move between exercises. <strong>↺ Reset</strong> restores starter code. When a notebook is listed for this chapter, download it from the chapter header to do the same work in Jupyter.</p>`
      : '';

  // Attempt history placeholder (populated async by SbLabs if signed in)
  const histHtml = `<div class="lab-attempt-history" id="lab-history-${act.id}">
    <div class="attempt-row" style="font-style:italic">No attempts yet</div>
  </div>`;

  // Grab the existing lab-body div before overwriting innerHTML
  const bodyDiv = card.querySelector('#lab-body-' + act.id) || (() => {
    const d = document.createElement('div');
    d.id = 'lab-body-' + act.id;
    return d;
  })();
  bodyDiv.remove(); // detach before innerHTML wipe

  const instructionsBlock =
    instr || codeRunHint
      ? `<div class="lab-workspace-instructions">
          <div class="lab-zone-label">How to complete this lab</div>
          ${instr ? `<p class="lab-instructions">${_escapeHtml(instr)}</p>` : ''}
          ${codeRunHint}
        </div>`
      : '';

  card.innerHTML = `
    <div class="lab-workspace-header">
      <h3>${act.title || act.id}</h3>
      <div class="lab-workspace-badges">
        <span class="lab-type-badge ${typeCss}">${typeLbl}</span>
        <span class="lab-type-badge ${gradedBadgeCss}">${gradedLbl}</span>
      </div>
    </div>
    ${instructionsBlock}
    <div class="lab-zones">
      <div class="lab-zone">
        <div class="lab-zone-label">🎯 Objectives</div>
        ${objHtml}
      </div>
      <div class="lab-zone">
        <div class="lab-zone-label">📋 Attempt History</div>
        ${histHtml}
      </div>
    </div>
    <div class="lab-workspace-body" id="lab-workspace-body-${act.id}"></div>`;

  // Re-attach body div
  const ws = card.querySelector('#lab-workspace-body-' + act.id);
  if (ws) ws.appendChild(bodyDiv);

  // Async: populate attempt history from SbLabs if the user is signed in
  if (typeof SbLabs !== 'undefined') {
    _loadLabAttemptHistory(act.id);
  }
}

async function _loadLabAttemptHistory(actId) {
  try {
    const histEl = document.getElementById('lab-history-' + actId);
    if (!histEl) return;
    // SbLabs.getAttempts is a lightweight helper we add in db-client.js
    if (typeof SbLabs.getAttempts !== 'function') return;
    const attempts = await SbLabs.getAttempts(actId);
    if (!attempts || !attempts.length) return;
    histEl.innerHTML = attempts.slice(0, 4).map((a, i) => {
      const passed = a.passed ? '<span class="attempt-pass">✓ Pass</span>' : '<span class="attempt-fail">✗ Fail</span>';
      const score  = a.score != null ? ` ${Math.round(a.score)}%` : '';
      const when   = a.submitted_at ? new Date(a.submitted_at).toLocaleDateString() : '';
      return `<div class="attempt-row">#${i+1} ${passed}${score} <span style="margin-left:auto">${when}</span></div>`;
    }).join('');
  } catch {}
}

// ---- Download Notebook ----
function downloadNotebook(ch) {
  const nb = LABS[ch] && LABS[ch].notebook;
  if (!nb) { alert('No notebook available for this chapter yet.'); return; }
  const a = document.createElement('a');
  a.href = nb.filename;
  a.download = nb.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// ============================================================
// ACTIVITY DEFINITIONS
// ============================================================
var LABS = {
  "ch1": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch1-lab-match",
        "title": "Match Foundry Building Blocks",
        "instructions": "Click a card to select it, then click the correct category zone.",
        "categories": [
          "Model",
          "Instructions",
          "Tool"
        ],
        "items": [
          {
            "text": "GPT-4.1 chosen for reasoning",
            "category": "Model"
          },
          {
            "text": "Phi-4 small language model",
            "category": "Model"
          },
          {
            "text": "System prompt defining goals and constraints",
            "category": "Instructions"
          },
          {
            "text": "Rules the agent must not violate",
            "category": "Instructions"
          },
          {
            "text": "File search over a knowledge base",
            "category": "Tool"
          },
          {
            "text": "Custom function that calls your API",
            "category": "Tool"
          }
        ]
      },
      {
        "type": "click-order",
        "id": "ch3-lab-order",
        "title": "Order the CI/CD Deployment Flow",
        "instructions": "Arrange the deployment pipeline steps in order.",
        "items": [
          "Promote to production",
          "Commit change to source control",
          "Deploy to staging",
          "Run automated evaluations & tests"
        ],
        "answer": [
          "Commit change to source control",
          "Run automated evaluations & tests",
          "Deploy to staging",
          "Promote to production"
        ],
        "explanation": "Commit → run evaluations/tests → deploy to staging → promote to production after gates pass."
      },
      {
        "type": "fill-blank",
        "id": "ch4-lab-fill",
        "title": "Responsible AI Terms",
        "instructions": "Type the correct term for each definition.",
        "questions": [
          {
            "prompt": "Content Safety scores severity on a scale of 0, 2, 4, and _____.",
            "answer": "6"
          },
          {
            "prompt": "Detection of jailbreak and indirect injection attacks is called Prompt _____.",
            "answer": "Shields"
          },
          {
            "prompt": "Checking that an answer is supported by the sources is _____ detection.",
            "answer": "groundedness"
          },
          {
            "prompt": "Recording where outputs and grounding came from is _____ metadata.",
            "answer": "provenance"
          },
          {
            "prompt": "Requiring human authorization before a sensitive action is an _____ workflow.",
            "answer": "approval"
          }
        ]
      }
    ]
  },
  "ch2": {
    "notebook": null,
    "activities": [
      {
        "type": "click-order",
        "id": "ch5-lab-order",
        "title": "Order the RAG Pipeline",
        "instructions": "Arrange the retrieval-augmented generation steps in order.",
        "items": [
          "Generate a grounded, cited answer",
          "Chunk & vectorize source content",
          "Retrieve relevant chunks for the query",
          "Index the embeddings",
          "Pass retrieved context to the model"
        ],
        "answer": [
          "Chunk & vectorize source content",
          "Index the embeddings",
          "Retrieve relevant chunks for the query",
          "Pass retrieved context to the model",
          "Generate a grounded, cited answer"
        ],
        "explanation": "Chunk & vectorize → index → retrieve → pass context → generate the grounded answer."
      },
      {
        "type": "code-lab",
        "id": "ch5-lab-code",
        "title": "Python: Call a Foundry Model",
        "instructions": "Run each cell to build a grounded chat request (simulated, no SDK needed).",
        "objectives": [
          "See how grounding context is assembled into messages.",
          "Understand how temperature controls determinism.",
          "Inspect the request payload sent to a Foundry model."
        ],
        "cells": [
          {
            "type": "markdown",
            "content": "<strong>Exercise 1:</strong> Assemble messages with grounding context (RAG)."
          },
          {
            "type": "code",
            "code": "# Simulated Foundry chat request (no network)\nretrieved_chunks = [\n    \"Foundry bills at the deployment level, per product.\",\n    \"Managed identity enables keyless authentication.\"\n]\nsystem = \"Answer ONLY from the provided context. Cite sources.\"\ncontext = \"\\n\".join(f\"[{i+1}] {c}\" for i, c in enumerate(retrieved_chunks))\nuser = \"How does Foundry billing work and how do apps authenticate?\"\n\nmessages = [\n    {\"role\": \"system\", \"content\": system + \"\\n\\nContext:\\n\" + context},\n    {\"role\": \"user\", \"content\": user},\n]\nfor m in messages:\n    print(m[\"role\"].upper(), \"->\", m[\"content\"][:80], \"...\")"
          },
          {
            "type": "markdown",
            "content": "<strong>Exercise 2:</strong> Lower temperature for deterministic, grounded answers."
          },
          {
            "type": "code",
            "code": "request = {\n    \"model\": \"gpt-4.1\",\n    \"messages\": messages,\n    \"temperature\": 0.2,   # low = focused/deterministic\n    \"max_tokens\": 300,\n}\nimport json\nprint(json.dumps(request, indent=2)[:400])\nprint(\"\\nTip: raise temperature only when you want more creative variety.\")"
          }
        ]
      },
      {
        "type": "click-match",
        "id": "ch6-lab-match",
        "title": "Match Agent Tools & Concepts",
        "instructions": "Click a capability, then click the matching tool/concept.",
        "categories": [
          "Function calling",
          "A2A tool",
          "Multi-agent workflow"
        ],
        "items": [
          {
            "text": "Model requests your code with typed args",
            "category": "Function calling"
          },
          {
            "text": "Agent A calls Agent B and keeps control",
            "category": "A2A tool"
          },
          {
            "text": "Control transfers; the called agent takes over",
            "category": "Multi-agent workflow"
          },
          {
            "text": "Define a tool schema (name, parameters, purpose)",
            "category": "Function calling"
          },
          {
            "text": "Share context with an external A2A endpoint",
            "category": "A2A tool"
          },
          {
            "text": "Replaces classic Connected Agents for handoff",
            "category": "Multi-agent workflow"
          }
        ]
      }
    ]
  },
  "ch3": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch7-lab-match",
        "title": "Match Vision Tasks to Capabilities",
        "instructions": "Click a scenario, then click the capability that handles it.",
        "categories": [
          "Inpainting",
          "Captioning / alt-text",
          "Content Understanding"
        ],
        "items": [
          {
            "text": "Replace one object, keep the rest of the image",
            "category": "Inpainting"
          },
          {
            "text": "Mask-based, prompt-driven edit of a region",
            "category": "Inpainting"
          },
          {
            "text": "Generate accessibility alt-text for an image",
            "category": "Captioning / alt-text"
          },
          {
            "text": "Answer a question grounded in an image",
            "category": "Captioning / alt-text"
          },
          {
            "text": "Summarize video segments with frames + audio",
            "category": "Content Understanding"
          },
          {
            "text": "One-paragraph description via prebuilt-imageSearch",
            "category": "Content Understanding"
          }
        ]
      },
      {
        "type": "fill-blank",
        "id": "ch7-lab-fill",
        "title": "Image Generation & Editing Terms",
        "instructions": "Type the correct term for each clue.",
        "questions": [
          {
            "prompt": "Editing only a masked region of an image from a prompt is called _____.",
            "answer": "inpainting"
          },
          {
            "prompt": "The analyzer that returns a one-paragraph image description is prebuilt-_____.",
            "answer": "imageSearch"
          },
          {
            "prompt": "Hidden instructions in image text are an indirect prompt _____ attack.",
            "answer": "injection"
          },
          {
            "prompt": "Marking generated images for provenance uses content _____.",
            "answer": "credentials"
          },
          {
            "prompt": "Short alternative text describing an image for accessibility is _____ text.",
            "answer": "alt"
          }
        ]
      }
    ]
  },
  "ch4": {
    "notebook": null,
    "activities": [
      {
        "type": "click-match",
        "id": "ch8-lab-match",
        "title": "Match Search & Extraction Services",
        "instructions": "Click a task, then click the service that fits.",
        "categories": [
          "Azure AI Speech",
          "Azure Translator",
          "Content Understanding"
        ],
        "items": [
          {
            "text": "Convert spoken audio to text for an agent",
            "category": "Azure AI Speech"
          },
          {
            "text": "Text-to-speech response in a voice agent",
            "category": "Azure AI Speech"
          },
          {
            "text": "High-volume, consistent text translation",
            "category": "Azure Translator"
          },
          {
            "text": "Translate product descriptions to 10 languages",
            "category": "Azure Translator"
          },
          {
            "text": "Extract typed invoice fields with confidence",
            "category": "Content Understanding"
          },
          {
            "text": "Produce RAG-ready Markdown from a PDF",
            "category": "Content Understanding"
          }
        ]
      }
    ]
  },
  "ch5": {
    "notebook": null,
    "activities": [
      {
        "type": "code-lab",
        "id": "ch8-lab-code",
        "title": "Python: Parse Extracted Fields",
        "instructions": "Parse structured fields from a Content Understanding-style result.",
        "objectives": [
          "Read fields, confidence scores, and spans from a JSON result.",
          "Filter by a confidence threshold.",
          "Produce a clean record for a downstream agent."
        ],
        "cells": [
          {
            "type": "markdown",
            "content": "<strong>Exercise 1:</strong> Inspect a field-extraction result."
          },
          {
            "type": "code",
            "code": "# Simulated Content Understanding field-extraction output\nresult = {\n    \"markdown\": \"# Invoice\\n| Item | Qty |\\n|---|---|\\n| Widget | 3 |\",\n    \"fields\": {\n        \"VendorName\": {\"value\": \"Contoso\", \"confidence\": 0.97},\n        \"Total\":      {\"value\": \"142.50\", \"confidence\": 0.61},\n        \"InvoiceId\":  {\"value\": \"INV-2031\", \"confidence\": 0.93}\n    }\n}\nfor name, f in result[\"fields\"].items():\n    print(f\"{name:12} = {f['value']:10} (conf {f['confidence']})\")"
          },
          {
            "type": "markdown",
            "content": "<strong>Exercise 2:</strong> Keep only high-confidence fields for the agent."
          },
          {
            "type": "code",
            "code": "THRESHOLD = 0.8\ntrusted = {n: f[\"value\"] for n, f in result[\"fields\"].items() if f[\"confidence\"] >= THRESHOLD}\nprint(\"Trusted fields (>= 0.8):\", trusted)\nprint(\"Low-confidence fields need review.\")"
          }
        ]
      }
    ]
  }
};
