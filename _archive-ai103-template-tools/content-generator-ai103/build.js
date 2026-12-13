/* AI-103 content generator.
   Transforms the cloned DataPlus SPA into the AI-103 course by:
     - replacing inline data objects (TOPICS, flashcards, quizzes, termGroups,
       ACRONYMS, PQ_TOPICS/colors) via brace-matched replacement
     - regenerating the 8 chapter <section>s, the sidebar nav, the dashboard
       chapter cards, the Exam Domains page, and all branding strings
     - writing external files: quiz_data.js, explanations.js, ../question-bank/questions.json,
       and the LABS object inside labs.js
*/
'use strict';
const fs = require('fs');
const path = require('path');
const C = require('./content.js');
const Format = require('./format-readable');
const PyExplain = require('./python-explain');

const TOPICS = PyExplain.enrichTopicsWithCodeExplain(Format.enrichTopics(C.TOPICS));
const FLASHCARDS = Object.fromEntries(
  Object.entries(C.FLASHCARDS).map(([ch, cards]) => [
    ch,
    PyExplain.attachCodeExplanations(cards.map(c => ({
      ...c,
      knowledgeFormatted: Format.formatFlashcardKnowledge(c.knowledge),
    }))),
  ])
);

// scripts/content-generator/ -> project root is two levels up.
const PROJECT = process.env.AI103_PROJECT || path.resolve(__dirname, '..', '..');
const SPA = path.join(PROJECT, 'content', 'study-spa');
const QBANK = path.join(PROJECT, 'content', 'question-bank');
const idxPath = path.join(SPA, 'index.html');
const labsPath = path.join(SPA, 'labs.js');
let html = fs.readFileSync(idxPath, 'utf8').replace(/\r\n/g, '\n');
let labs = fs.readFileSync(labsPath, 'utf8').replace(/\r\n/g, '\n');

const esc = s => String(s);
const j = o => JSON.stringify(o);

const LMS = {
  courseCode: 'AI-103',
  courseTitle: 'Developing AI Apps and Agents on Azure',
  siteTitle: 'AI-103 — Developing AI Apps and Agents on Azure',
  assistantName: 'Study Buddy',        // short label (response bubble, persona, launcher)
  assistantAsk: 'Ask Your Study Buddy', // call-to-action title (FAB tooltip + dialog heading)
};

// ---- brace-matched object-literal replacement ----------------------------
// Replaces `<decl> = { ... }` (the object literal) with newLiteral.
function replaceObjectLiteral(src, declRegex, newLiteral) {
  const m = src.match(declRegex);
  if (!m) throw new Error('decl not found: ' + declRegex);
  const start = m.index + m[0].length; // index of the opening '{' or '['
  const open = src[start];
  if (open !== '{' && open !== '[') throw new Error('expected { or [ after ' + m[0]);
  let depth = 0, i = start, inStr = null, esc2 = false;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (esc2) { esc2 = false; }
      else if (ch === '\\') { esc2 = true; }
      else if (ch === inStr) { inStr = null; }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { inStr = ch; continue; }
    if (ch === '{' || ch === '[') depth++;
    else if (ch === '}' || ch === ']') { depth--; if (depth === 0) { i++; break; } }
  }
  return src.slice(0, start) + newLiteral + src.slice(i);
}

// ---- marker-based region replacement (inclusive of start marker line) ----
function replaceRegion(src, startMarker, endMarker, newText) {
  const s = src.indexOf(startMarker);
  if (s < 0) throw new Error('start marker not found: ' + startMarker);
  const e = src.indexOf(endMarker, s);
  if (e < 0) throw new Error('end marker not found: ' + endMarker);
  return src.slice(0, s) + newText + src.slice(e + endMarker.length);
}

function replaceAll(src, find, repl) { return src.split(find).join(repl); }

/** Align generated copy with current Microsoft Learn terminology (idempotent). */
function applyLearnTerminology(src) {
  let h = src;
  const pairs = [
    ['Azure AD authentication', 'Microsoft Entra ID keyless authentication'],
    ['Azure AD auth', 'Microsoft Entra ID keyless auth'],
    ['authenticate with Azure AD', 'authenticate with Microsoft Entra ID (keyless)'],
    ['https://cognitiveservices.azure.com/.default', 'https://ai.azure.com/.default'],
    ['keyless/keyless', 'keyless'],
  ];
  for (const [from, to] of pairs) h = replaceAll(h, from, to);
  return h;
}

/** Strip decorative emoji from shell UI copy (idempotent). */
function sanitizeUiCopy(src) {
  let h = src;
  h = h.replace(/<span class="icon">[^<]*<\/span>\s*/g, '');
  h = h.replace(/<span class="cog-icon">[^<]*<\/span>\s*/g, '');
  h = h.replace(/<span class="stat-icon">[^<]*<\/span>\s*/g, '');
  h = h.replace(/<div class="stat-icon">[^<]*<\/div>\s*/g, '');
  h = h.replace(/<div class="qt-icon">[^<]*<\/div>\s*/g, '');
  h = h.replace(/<span class="term-search-icon">[^<]*<\/span>\s*/g, '');
  h = h.replace(/<span class="bn-icon"[^>]*>[^<]*<\/span>\s*/g, '');
  const pairs = [
    ['📋 Topics', 'Topics'], ['🏋️ Scenarios', 'Scenarios'], ['🧪 Labs', 'Labs'],
    ['🃏 Flashcards', 'Flashcards'], ['❓ Quiz', 'Quiz'], ['📊 Summary', 'Summary'],
    ['📝 Notes', 'Notes'], ['💾 Save Notes', 'Save notes'], ['◀ Prev', 'Previous'],
    ['▶ Prev', 'Previous'], ['Next ▶', 'Next'], ['Next Topic ▶', 'Next topic'],
    ['Mark Complete &amp; Next Chapter ▶', 'Mark complete and next chapter'],
    ['Mark Complete ✓', 'Mark complete'], ['Start Studying ▶', 'Start studying'],
    ['Start with Chapter 1 ▶', 'Start with Chapter 1'], ['Start Training ▶', 'Start training'],
    ['New Quiz (Same Settings) ▶', 'New quiz (same settings)'], ['Next Question ▶', 'Next question'],
    ['Start Exam ⏱️', 'Start exam'], ['✓ All Topics Done', 'All topics complete'],
    ["'✓ Saved'", "'Saved'"], ['📘 ', ''], ['✅ Answer', 'Answer'],
    ['✅ Why this is correct', 'Why this is correct'], ['📚 Training', 'Training'],
    ['📋 In Order', 'In order'], ['▶ Show explanation', 'Show explanation'],
    ['▼ Hide explanation', 'Hide explanation'], ["btn.textContent = '💾 Save'", "btn.textContent = 'Save'"],
    ['🧪 Practice Labs', 'Practice Labs'], ['Flashcards — Click to Flip', 'Flashcards'],
    ['<h3 id="settings-modal-title">⚙️ Settings', '<h3 id="settings-modal-title">Settings'],
    ["const tabLabels = ['📋 Topics','🏋️ Scenarios','🧪 Labs','🃏 Flashcards','❓ Quiz','📊 Summary']",
      "const tabLabels = ['Topics','Scenarios','Labs','Flashcards','Quiz','Summary']"],
    ["'<span style=\"font-size:18px\">📝</span>' +", "'' +"],
    ["'💾 Save Notes'", "'Save notes'"],
    ['title="Ask Your Study Buddy" aria-label="Ask Your Study Buddy">💬',
      'title="Ask study buddy" aria-label="Ask study buddy">Ask'],
    ['.lab-objective-list li.done::before { content: \'✓\';', ".lab-objective-list li.done::before { content: '';"],
    ['✅ Publish Approved', 'Publish approved'],
    ['📝 Draft Queue', 'Draft Queue'],
    ['✅ Approve', 'Approve'],
    ['✅ Published', 'Published'],
    ['✅ Correct!', 'Correct!'],
    ['❌ Incorrect.', 'Incorrect.'],
    ['✅ Correct! ', 'Correct! '],
    ['✅ Correct', 'Correct'],
    ['❌ Wrong', 'Wrong'],
    ['✅ Why correct', 'Why correct'],
    ['📖 Open Topics', 'Open topics'],
    ['<div class="next-step-icon">📖</div>', ''],
    ['<span class="rem-icon">📖</span>', ''],
    ["(c.done ? '✅' : '⬜')", "(c.done ? 'Done' : '—')"],
    ["(chComplete ? '✅' : '🎯')", "(chComplete ? 'Done' : '—')"],
    ['<span class="tg-arrow">▶</span>', '<span class="tg-arrow" aria-hidden="true">›</span>'],
    ["pill.textContent = isExam ? '⏱️ Exam' : 'Training'", "pill.textContent = isExam ? 'Exam' : 'Training'"],
    ['💾 Save</button>', 'Save</button>'],
  ];
  for (const [from, to] of pairs) h = replaceAll(h, from, to);
  h = h.replace(
    '<span class="scenario-toggle-icon">▶</span>',
    '<span class="scenario-toggle-icon" aria-hidden="true"></span>'
  );
  h = replaceAll(h, '<span class="ch-num">🃏</span>', '<span class="ch-num">A</span>');
  h = replaceAll(h, '<span class="ch-num">📝</span>', '<span class="ch-num">Q</span>');
  h = replaceAll(h, '🔀 Randomize Questions', 'Random order');
  h = replaceAll(h, 'title="Toggle navigation">☰</button>', 'title="Toggle navigation">Menu</button>');
  h = replaceAll(h, '<span class="ch-num">⌂</span>', '<span class="ch-num">H</span>');
  h = replaceAll(h, '<span class="ch-num">◎</span>', '<span class="ch-num">S</span>');
  return h;
}

/** Professional LMS copy, labels, and visual theme (idempotent). */
function applyLmsProfessionalism(src) {
  let h = src;
  const copy = [
    ['Ask Your Study Buddy', 'Ask the course assistant'],
    ['Open Ask Your Study Buddy', 'Open course assistant'],
    ['Ask Your Course assistant', 'Ask the course assistant'],
    ['Open Ask Your Course assistant', 'Open course assistant'],
    ['Ask study buddy', 'Ask the course assistant'],
    ['Send to Study Buddy', 'Send'],
    ['Send to Course assistant', 'Send'],
    ['Start studying', 'Open course'],
    ['Start Studying', 'Open course'],
    ['Start with Chapter 1', 'Start with Module 1'],
    ['Begin with Chapter 1', 'Begin with Module 1'],
    ['All Chapters', 'Course modules'],
    ['Total Chapters', 'Modules'],
    ['Chapters Studied', 'Modules completed'],
    ['<span class="ch-num">H</span> Dashboard', '<span class="ch-num">H</span> Course home'],
    ['<div class="nav-section">Chapters</div>', '<div class="nav-section">Modules</div>'],
    ['<span class="ch-num">S</span> Certification overview', '<span class="ch-num">S</span> Skills measured'],
    ['<span class="ch-num">S</span> Exam Domains', '<span class="ch-num">S</span> Skills measured'],
    ['Acronym Flashcards', 'Acronym reference'],
    ['Practice Quiz', 'Practice assessment'],
    ['Continue<br>learning', 'Resume<br>course'],
    ['Your all-in-one study companion for Exam AI-103: Developing AI Apps and Agents on Azure. Work through all',
      'Structured learning path aligned to Microsoft Learn for Exam AI-103. Work through all'],
    [' with topics, flashcards, quizzes, and personal notes.',
      ' modules with lessons, labs, knowledge checks, and notes.'],
    ['Exam Objectives Covered', 'Learning objectives'],
    ['Key Topics', 'Lessons'],
    ['Training Scenarios', 'Scenario exercises'],
    ['Practice Labs', 'Hands-on labs'],
    ['Quick Quiz', 'Knowledge check'],
    ['My Study Notes', 'Notes'],
    ['Flashcards', 'Key terms'],
    ['Topic 1 of', 'Lesson 1 of'],
    [' topics covered', ' lessons completed'],
    ['Next topic', 'Next lesson'],
    ['All topics complete', 'All lessons complete'],
    ["const tabLabels = ['Topics','Scenarios','Labs','Flashcards','Quiz','Summary']",
      "const tabLabels = ['Lessons','Scenarios','Labs','Key terms','Assessment','Overview']"],
    ["'Topic ' + (idx + 1) + ' of '", "'Lesson ' + (idx + 1) + ' of '"],
    ['Mark complete and next chapter', 'Complete module and continue'],
    ['Chapter ${ch.num}', 'Module ${ch.num}'],
    ['Type your notes for Chapter', 'Notes for module'],
    ['One slide per Microsoft Learn lesson — official terminology, worked examples, and Python patterns.',
      'Each lesson aligns to a Microsoft Learn module and includes official terminology, worked examples, and Python samples.'],
    ['One card per Microsoft Learn lesson — flip for definition, exam knowledge, and Python patterns.',
      'Review key terms from each Learn module. Select a card to view the definition, implementation notes, and code sample.'],
    ['Click any scenario to reveal the answer.', 'Select a scenario to view the recommended approach.'],
    ['Lesson focus', 'Learn module'],
    ['Definition · Knowledge · Code', 'Definition, notes, and code'],
    ["content: 'Exam knowledge: '", "content: 'Implementation notes: '"],
    ['Ch 1:', 'Module 1:'], ['Ch 2:', 'Module 2:'], ['Ch 3:', 'Module 3:'],
    ['Ch 4:', 'Module 4:'], ['Ch 5:', 'Module 5:'],
    ['<div class="ch-num-big">Chapter ', '<div class="ch-num-big">Module '],
    ["who.textContent = 'Study Buddy AI'", "who.textContent = 'Course assistant'"],
    ['Learn as you go.', 'Immediate feedback after each question.'],
    ['Start quizzing.', 'Begin the assessment.'],
    ['Retake quiz', 'Retake assessment'],
    ['before exam day.', 'for this course.'],
    ['Shuffle 🔀', 'Shuffle'],
    ['Search any term — e.g. Database, ETL, p-value...', 'Search terms — e.g. RAG, Foundry, MCP…'],
    ['Ask about AI-103 topics — Foundry, agents, RAG, vision, or how to approach a question…',
      'Ask about course content — Foundry, agents, RAG, vision, or study strategy…'],
    ['Back to Dashboard', 'Back to course home'],
    ['Loading topics…', 'Loading lessons…'],
    ['<h2 id="topbar-title">Dashboard</h2>', '<h2 id="topbar-title">Course home</h2>'],
    ['review highlighted topics', 'review recommended lessons'],
    ['Study Buddy', LMS.assistantName],
  ];
  for (const [from, to] of copy) h = replaceAll(h, from, to);
  // Set the in-app assistant's display name deterministically from LMS config,
  // anchored on the stable sb-ask-* DOM ids so it NEVER touches course content
  // (which legitimately mentions "Microsoft Foundry", the actual subject). Idempotent.
  const _ask = LMS.assistantAsk, _name = LMS.assistantName;
  h = h.replace(/(id="sb-ask-fab"[^>]*?\stitle=")[^"]*("\s+aria-label=")[^"]*(")/, '$1' + _ask + '$2' + _ask + '$3');
  h = h.replace(/(<h2 id="sb-ask-title">)[\s\S]*?(<\/h2>)/, '$1' + _ask + '$2');
  h = h.replace(/(onclick="sbAskOpenStudyBuddy\(\)"\s+title=")[^"]*(">)[^<]*(<\/button>)/, '$1Open ' + _name + '$2' + _name + '$3');
  h = h.replace(/who\.textContent = '(?!You)[^']*';/, "who.textContent = '" + _name + "';");
  h = h.replace(/You are [^,]+, a Microsoft AI-103/g, 'You are ' + _name + ', a Microsoft AI-103');
  h = h.replace(
    /<title>[^<]*Study Buddy[^<]*<\/title>/,
    `<title>${LMS.siteTitle}</title>`
  );
  h = h.replace(
    /<h1>AI-103 — Developing AI Apps and Agents on Azure<\/h1>/,
    `<h1>${LMS.courseTitle}</h1>`
  );
  h = h.replace(
    /<h1>AI-103 Study Buddy<\/h1>/,
    `<h1>${LMS.courseTitle}</h1>`
  );
  h = h.replace(
    /<h2>AI-103 — Developing AI Apps and Agents on Azure<\/h2>/,
    `<h2>${LMS.courseTitle}</h2>`
  );
  h = h.replace(
    /<h2>AI-103 Study Buddy<\/h2>/,
    `<h2>${LMS.courseTitle}</h2>`
  );
  h = replaceAll(h, '<p>Developing AI Apps &amp; Agents on Azure</p>',
    '<p>Microsoft Learn aligned · Exam AI-103</p>');
  const LMS_THEME = `  /* LMS PROFESSIONAL THEME */
  /* LMS ROOT (consolidated) */
  :root {
    --primary: #0078d4;
    --primary-dark: #005a9e;
    --accent: #107c10;
    --warning: #ffb900;
    --danger: #d13438;
    --bg: #f3f2f1;
    --sidebar-bg: #201f1e;
    --sidebar-text: #c8c6c4;
    --sidebar-active: #0078d4;
    --card-bg: #ffffff;
    --card: #ffffff;
    --text: #323130;
    --text-muted: #605e5c;
    --border: #edebe9;
    --radius: 4px;
    --shadow: 0 1px 3px rgba(0,0,0,0.08);
    --toolbar-nav-h: 60px;
    --py-bg: #1e1e1e;
    --py-fg: #d4d4d4;
    --py-keyword: #569cd6;
    --py-string: #ce9178;
    --py-comment: #6a9955;
    --py-number: #b5cea8;
    --py-function: #dcdcaa;
    --py-builtin: #4ec9b0;
    --py-decorator: #dcdcaa;
  }
  body { font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, system-ui, sans-serif; }
  #sidebar-header .book-badge { border-radius: 2px; letter-spacing: 0.08em; text-transform: uppercase; font-size: 10px; }
  .dashboard-hero {
    background: linear-gradient(180deg, #0078d4 0%, #106ebe 100%);
    border-radius: var(--radius);
    padding: 28px 32px;
  }
  .dashboard-hero::before { display: none; }
  .dashboard-hero h2 { font-size: 22px; font-weight: 600; }
  .chapter-hero {
    background: linear-gradient(180deg, #0078d4 0%, #106ebe 100%);
    border-left: 4px solid rgba(255, 255, 255, 0.45);
    border-radius: var(--radius);
    padding: 28px 32px;
    margin-bottom: 20px;
    color: #ffffff;
  }
  .chapter-hero h2 { color: #ffffff; font-size: 22px; font-weight: 700; margin-bottom: 8px; }
  .chapter-hero p { color: rgba(255, 255, 255, 0.92); font-size: 14px; line-height: 1.65; max-width: 720px; opacity: 1; }
  .chapter-hero .ch-num-big {
    color: rgba(255, 255, 255, 0.85);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    opacity: 1;
    margin-bottom: 6px;
  }
  .card {
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    border: 1px solid var(--border);
  }
  .card h3 {
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.01em;
    border-bottom: 1px solid var(--border);
    padding-bottom: 10px;
    margin-bottom: 14px;
  }
  .section-title {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--text-muted);
  }
  .ch-badge, .btn { border-radius: 4px; }
  .stat-card { border: 1px solid var(--border); box-shadow: none; }
  .topic-keybox { border-left-width: 3px; border-radius: 0 4px 4px 0; }
  .topic-title { font-size: 17px; font-weight: 600; border-bottom-color: var(--border); }
  .flashcard-front {
    background: #fff;
    color: var(--text);
    border: 2px solid var(--primary);
    box-shadow: var(--shadow);
  }
  .flashcard-front .term { color: var(--text); font-size: 18px; font-weight: 600; }
  .flashcard-front .hint, .fc-lesson-front { color: var(--text-muted); opacity: 1; }
  .ch-tab-bar { border-bottom-color: var(--border); }
  .ch-tab { font-size: 13px; font-weight: 600; }
  .sb-ask-fab {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.02em;
    border-radius: 4px;
    min-width: 56px;
    height: 40px;
  }`;
  if (h.includes('/* LMS PROFESSIONAL THEME */')) {
    h = h.replace(/  \/\* LMS PROFESSIONAL THEME \*\/[\s\S]*?(?=  \/\* SIDEBAR \*\/|  \/\* MAIN)/, LMS_THEME + '\n\n');
  } else {
    h = h.replace('  /* SIDEBAR */', LMS_THEME + '\n\n  /* SIDEBAR */');
  }
  return h;
}

/** Consolidate conflicting rules and align legacy rgba() with Fluent primary. */
function fixLmsCss(src) {
  let h = src;
  if (h.includes('/* LMS ROOT (consolidated) */')) {
    h = h.replace(
      /  :root \{\n    --primary: #1a73e8;[\s\S]*?--toolbar-nav-h: 60px;\n  \}\n/,
      ''
    );
  }
  h = replaceAll(h, 'rgba(26,115,232,', 'rgba(0,120,212,');
  h = replaceAll(h, 'rgba(52,168,83,', 'rgba(16,124,16,');
  h = replaceAll(h, 'rgba(234,67,53,', 'rgba(209,52,56,');
  // Repair corrupted QUIZ section comment from repeated build injections.
  h = h.replace(/  \/\* QUIZ(?:  \/\* QUIZ)+[^\n]*\n/g, '  /* QUIZ */\n');
  h = replaceAll(h, '  /* QUIZ  /* QUIZ', '  /* QUIZ */');
  h = h.replace(/  \/\* QUIZ \*\/\s+\/\* QUIZ \*\/\n/g, '  /* QUIZ */\n');
  // Drop legacy flashcard gradient that fights the LMS light card front.
  h = h.replace(
    /  \.flashcard-front \{ background: linear-gradient\(135deg, var\(--primary\)[^}]+\}\n/g,
    ''
  );
  if (h.includes('.topic-viewer { margin-bottom: 20px; min-height: 200px; }')) {
    h = h.replace(
      /  \.topic-viewer \{ margin-bottom: 20px; \}\n(?=  \.topic-viewer-header)/,
      ''
    );
  }
  if (h.includes('.topic-slide.active { display: block; max-height:')) {
    h = h.replace(
      /  \.topic-slide\.active \{ display: block; \}\n(?=  @keyframes fadeIn)/,
      ''
    );
  }
  h = h.replace(
    /  \.scenario-item\.open \.scenario-toggle-icon \{ transform: rotate\(90deg\); color: var\(--accent\); \}\n/,
    ''
  );
  h = h.replace(
    /  \.sb-ask-fab \{ font-size: 12px; font-weight: 700; letter-spacing: 0\.02em; padding: 0 14px; width: auto; min-width: 48px; border-radius: 24px; \}\n/,
    ''
  );
  // Remove legacy chapter-hero block — LMS theme owns hero colors (Fluent blue + white text).
  h = h.replace(
    /  \/\* CHAPTER PAGES \*\/\n  \.chapter-hero \{[\s\S]*?  \.chapter-hero p \{[^}]+\}\n\n/,
    '  /* CHAPTER PAGES */\n\n'
  );
  return h;
}

// =========================================================================
// 1. CHAPTER <section>s
// =========================================================================
function chapterSection(ch) {
  const objectives = ch.objectives.map(o =>
    o.trim().startsWith('<li') ? `          ${o}` : `          <li>${o}</li>`).join('\n');
  const scenarios = ch.scenarios.map(s =>
    `          <div class="scenario-item"><div class="scenario-q" onclick="toggleScenario(this)"><span class="scenario-toggle-icon" aria-hidden="true"></span><span class="sq-text">${esc(s.q)}</span></div><div class="scenario-a"><span class="sa-label">Answer</span><div class="scenario-a-body">${Format.formatPlainAnswer(s.a)}</div></div></div>`
  ).join('\n');
  const labCards = ch.labs.map(l =>
    `        <div class="lab-card" id="lab-card-${l.id}">
          <div class="lab-card-header"><h3>${esc(l.title)}</h3><span class="lab-type-badge ${l.badgeClass}">${esc(l.badge)}</span></div>
          <p class="lab-instructions">${esc(l.instructions)}</p>
          <div id="lab-body-${l.id}"></div>
        </div>`
  ).join('\n');
  const learnLabs = (C.LEARN_LABS && C.LEARN_LABS[ch.id]) || [];
  const learnLabsCard = learnLabs.length ? `        <div class="lab-card" id="learn-labs-${ch.id}">
          <div class="lab-card-header"><h3>Official Microsoft Learn hands-on exercises</h3><span class="lab-type-badge badge-code">Azure labs</span></div>
          <p class="lab-instructions">Do these on the official Microsoft Learn lab site (opens in a new tab). They use a real Azure subscription and the Microsoft Foundry portal.</p>
          <ul class="topic-list learn-lab-list">
${learnLabs.map(l => `            <li><a href="${l.url}" target="_blank" rel="noopener">${esc(l.title)} ↗</a></li>`).join('\n')}
          </ul>
        </div>` : '';
  const lastNum = C.CHAPTERS.length;
  const nextCh = ch.num < lastNum ? `markComplete('${ch.id}');showPage('ch${ch.num + 1}',null)` : `markComplete('${ch.id}')`;
  const nextLabel = ch.num < lastNum ? 'Complete module and continue' : 'Mark module complete';
  const topicCount = TOPICS[ch.id].length;
  const fcCount = FLASHCARDS[ch.id].length;
  return `    <!-- ===== CHAPTER ${ch.num} ===== -->
    <div id="page-${ch.id}" class="page">
      <div class="chapter-hero">
        <div class="ch-num-big">Module ${ch.num}</div>
        <h2>${esc(ch.title)}</h2>
        <p>${esc(ch.hero)}</p>
      </div>
      <div class="card">
        <h3>Learning objectives</h3>
        <ul class="topic-list">
${objectives}
        </ul>
      </div>
      <div class="card">
        <div class="topic-viewer-header">
          <h3>Lessons</h3>
          <span class="topic-counter" id="tc-${ch.id}">Lesson 1 of ${topicCount}</span>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin:-6px 0 12px">Each lesson aligns to a Microsoft Learn module and includes official terminology, worked examples, and Python samples.</p>
        <div class="topic-dots" id="tdots-${ch.id}"></div>
        <div class="topic-viewer" id="topic-viewer-${ch.id}"><div style="text-align:center;padding:30px;color:var(--text-muted)">Loading topics…</div></div>
        <div class="topic-progress-row" style="display:flex;align-items:center;gap:10px;margin:12px 0 6px">
          <span style="font-size:12px;color:var(--text-muted)" id="tp-label-${ch.id}">0 of ${topicCount} lessons completed</span>
          <div style="flex:1;height:6px;background:var(--border);border-radius:3px;overflow:hidden">
            <div id="tp-bar-${ch.id}" style="height:100%;background:var(--accent);border-radius:3px;width:0%;transition:width 0.4s"></div>
          </div>
        </div>
        <div class="topic-nav-bar">
          <button class="btn btn-outline" id="tp-prev-${ch.id}" onclick="prevTopic('${ch.id}')" disabled>← Previous</button>
          <button class="btn btn-primary" id="tp-next-${ch.id}" onclick="nextTopic('${ch.id}')">Next lesson</button>
        </div>
      </div>
      <div class="card">
        <h3>Scenario exercises</h3>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">Select a scenario to view the recommended approach.</p>
        <div class="scenarios-list">
${scenarios}
        </div>
      </div>
      <!-- PRACTICE LABS -->
      <div id="lab-section-${ch.id}" class="lab-section">
        <h3 style="font-size:16px;font-weight:600;margin-bottom:14px">Hands-on labs</h3>
${learnLabsCard}
${labCards}
      </div>
      <div class="card flashcard-section">
        <h3>Key terms</h3>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">Review key terms from each Learn module. Select a card to view the definition, implementation notes, and code sample.</p>
        <div class="flashcard-controls">
          <button class="btn btn-outline" onclick="prevCard('${ch.id}')">Previous</button>
          <span class="flashcard-counter" id="fc-${ch.id}-counter">1 / ${fcCount}</span>
          <button class="btn btn-outline" onclick="nextCard('${ch.id}')">Next</button>
        </div>
        <div class="flashcard-wrap" id="fc-wrap-${ch.id}" onclick="flipCard('${ch.id}')">
          <div class="flashcard" id="fc-${ch.id}">
            <div class="flashcard-front">
              <div class="hint">Learn module</div>
              <div class="fc-lesson-front" id="fc-${ch.id}-lesson-front">${esc(C.FLASHCARDS[ch.id][0].lesson || '')}</div>
              <div class="term" id="fc-${ch.id}-term">${esc(C.FLASHCARDS[ch.id][0].term)}</div>
            </div>
            <div class="flashcard-back">
              <div class="hint">Definition, notes, and code</div>
              <div class="fc-lesson-back" id="fc-${ch.id}-lesson"></div>
              <div class="definition" id="fc-${ch.id}-def">${esc(C.FLASHCARDS[ch.id][0].def)}</div>
              <div class="fc-knowledge" id="fc-${ch.id}-know"></div>
              <div class="fc-code-toolbar" id="fc-${ch.id}-code-toolbar" style="display:none">
                <button type="button" class="btn-py-walkthrough" onclick="event.stopPropagation(); openFlashcardCodeWalkthrough('${ch.id}')">Line-by-line guide</button>
              </div>
              <pre class="fc-code" id="fc-${ch.id}-code"></pre>
            </div>
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:20px">
        <h3>Knowledge check</h3>
        <p class="quiz-inchapter-hint">After each attempt you can review recommended lessons below your score and retake the assessment.</p>
        <div id="quiz-${ch.id}"></div>
        <div id="quiz-remediation-${ch.id}"></div>
      </div>
      <div class="card">
        <h3>Notes</h3>
        <textarea class="notes-area" id="notes-${ch.id}" placeholder="Notes for module ${ch.num}…"></textarea>
        <div class="notes-save"><button class="btn btn-primary" onclick="saveNotes('${ch.id}')">Save Notes</button> <span id="notes-${ch.id}-status" style="font-size:13px;color:var(--accent);margin-left:8px"></span></div>
      </div>
      <div style="margin-top:20px;text-align:right">
        <button class="btn btn-primary" onclick="${nextCh}">${nextLabel}</button>
      </div>
    </div>

`;
}
const chaptersHtml = C.CHAPTERS.map(chapterSection).join('');
const chapterStartMarker = html.includes('    <!-- ===== CHAPTER 1 ===== -->')
  ? '    <!-- ===== CHAPTER 1 ===== -->'
  : '    <div id="page-ch1" class="page">';
html = replaceRegion(html, chapterStartMarker, '  <div id="page-admin-qbank-dashboard"', chaptersHtml + '  <div id="page-admin-qbank-dashboard"');

// =========================================================================
// 2. Sidebar nav chapter groups
// =========================================================================
function navGroup(ch) {
  const tabs = ['Lessons', 'Scenarios', 'Labs', 'Key terms', 'Assessment', 'Overview']
    .map((t, i) => `        <a href="#" class="nav-sub-item" onclick="navChTab('${ch.id}',${i}); return false;">${t}</a>`).join('\n');
  return `    <div class="nav-ch-group" id="nav-group-${ch.id}">
      <a href="#" id="nav-${ch.id}" onclick="showPage('${ch.id}', this); return false;">
        <span class="ch-num">${ch.num}</span> ${esc(ch.title)}
        <span class="ch-progress" id="prog-${ch.id}">0%</span>
        <span class="nav-ch-arrow">›</span>
      </a>
      <div class="nav-ch-sub" id="nav-sub-${ch.id}">
${tabs}
      </div>
    </div>

`;
}
const navHtml = C.CHAPTERS.map(navGroup).join('');
const navEndMarker = '    <a href="#" onclick="showPage(\'acronyms\', this)">';
html = replaceRegion(html,
  '    <div class="nav-ch-group" id="nav-group-ch1">',
  navEndMarker,
  navHtml + navEndMarker);

// =========================================================================
// 3. Dashboard chapter cards
// =========================================================================
function chapterCard(ch) {
  const tags = ch.tags.map((t, i) => `<span class="tag${i === 0 ? ' primary' : ''}">${esc(t)}</span>`).join('');
  const notesTitle = `Module ${ch.num} — ${ch.title}`.replace(/'/g, "\\'");
  return `        <div class="chapter-card" onclick="showPage('${ch.id}', null)">
          <div class="ch-header"><span class="ch-badge">Ch ${ch.num}</span><span class="ch-title">${esc(ch.title)}</span></div>
          <div class="ch-desc">${esc(ch.cardDesc)}</div>
          <div class="ch-topics">
            ${tags}
          </div>
          <div class="ch-footer"><div class="progress-bar-wrap"><div class="progress-bar" id="bar-${ch.id}" style="width:0%"></div></div><span class="progress-label" id="lbl-${ch.id}">0%</span></div>
          <div class="ch-actions" onclick="event.stopPropagation()">
            <button id="dash-btn-${ch.id}" class="btn btn-primary" onclick="dashChAction('${ch.id}')">Continue</button>
            <button class="btn btn-notes" onclick="openChNotes('${ch.id}','${notesTitle}')">Notes</button>
          </div>
        </div>
`;
}
const cardsHtml = C.CHAPTERS.map(chapterCard).join('');
html = replaceRegion(html,
  `        <div class="chapter-card" onclick="showPage('ch1', null)">`,
  `      </div>\n    </div>\n\n    <!-- ===== EXAM DOMAINS ===== -->`,
  cardsHtml + '      </div>\n    </div>\n\n    <!-- ===== EXAM DOMAINS ===== -->');

// =========================================================================
// 4. Inline data objects
// =========================================================================
html = replaceObjectLiteral(html, /const TOPICS\s*=\s*/, j(TOPICS));
html = replaceObjectLiteral(html, /const flashcards\s*=\s*/, j(FLASHCARDS));
html = replaceObjectLiteral(html, /const quizzes\s*=\s*/, j(C.QUIZZES));
// glossary derived from flashcards (one group per chapter)
const palette = Object.values(C.PQ_TOPIC_COLORS);
const termGroups = C.CHAPTERS.map((c, i) => ({
  id: 'tg' + c.num,
  label: c.num + '.0 ' + c.title,
  badge: 'Ch' + c.num,
  color: palette[i % palette.length],
  bg: 'rgba(26,115,232,0.08)',
  terms: FLASHCARDS[c.id].map(f => ({ name: f.term, def: f.def, subtypes: [] }))
}));
html = replaceObjectLiteral(html, /const termGroups\s*=\s*/, j(termGroups));
html = replaceObjectLiteral(html, /const acronymsList\s*=\s*/, j(C.acronymsList));
html = replaceObjectLiteral(html, /const PQ_TOPICS\s*=\s*/, j(C.PQ_TOPICS));
html = replaceObjectLiteral(html, /const PQ_TOPIC_COLORS\s*=\s*/, j(C.PQ_TOPIC_COLORS));
html = replaceObjectLiteral(html, /const CH_TOPIC_COUNTS\s*=\s*/,
  j(Object.fromEntries(C.CHAPTERS.map(c => [c.id, C.TOPICS[c.id].length]))));

// =========================================================================
// 4b. Engine chapter-count assumptions (chapter-id arrays + page-title map)
// =========================================================================
const idArr = '[' + C.CHAPTERS.map(c => `'${c.id}'`).join(',') + ']';
html = replaceAll(html, "['ch1','ch2','ch3','ch4','ch5','ch6','ch7','ch8']", idArr);

const titleMap = { dashboard: 'Course home', domains: 'Skills measured', acronyms: 'Acronym reference', terminology: 'Glossary' };
C.CHAPTERS.forEach(c => { titleMap[c.id] = 'Module ' + c.num + ': ' + c.title; });
Object.assign(titleMap, {
  'admin-qbank-dashboard': 'Question Bank', 'admin-qbank-import': 'Import Questions',
  'admin-qbank-review': 'Review Studio', 'admin-qbank-drafts': 'Draft Queue',
  'admin-qbank-browse': 'Browse Question Bank'
});
html = replaceObjectLiteral(html, /const chapterTitles\s*=\s*/, j(titleMap));

// =========================================================================
// 5. Branding strings
// =========================================================================
html = replaceAll(html, '<title>CompTIA Data+ Study Buddy</title>',
  `<title>${LMS.siteTitle}</title>`);
html = replaceAll(html, '<h1>Data+ Study Buddy</h1>', `<h1>${LMS.courseTitle}</h1>`);
html = replaceAll(html, '<p>CompTIA Data+ Exam Prep</p>', `<p>${LMS.courseCode} · Microsoft Learn aligned</p>`);
html = replaceAll(html, '<h2>CompTIA Data+ Study Buddy</h2>', `<h2>${LMS.courseTitle}</h2>`);
html = replaceAll(html, 'Ask about Data+ topics, definitions, or how to approach a question…',
  'Ask about course content — Foundry, agents, RAG, vision, or study strategy…');

// chapter / question / topic counts that were hardcoded in the SPA
const nCh = C.CHAPTERS.length, nQ = C.QUIZ_BANK.length, nPQ = C.PQ_TOPICS.length;
const nMulti = C.QUIZ_BANK.filter(q => String(q.ans || '').length > 1).length;
const nExamQ = Math.min(90, nQ);
const nLessons = C.CHAPTERS.reduce((n, c) => n + C.TOPICS[c.id].length, 0);
html = replaceAll(html, 'Work through all 8 chapters', 'Work through all ' + nCh + ' modules');
html = replaceAll(html,
  /Structured learning path aligned to Microsoft Learn for Exam AI-103\. Work through all \d+ (?:chapters )?modules with lessons[^<]*/g,
  `Structured learning path aligned to Microsoft Learn for Exam AI-103 (skills measured April 2026). Complete all ${nLessons} lessons across ${nCh} modules — mapped one-to-one to the five exam skill domains — plus labs, knowledge checks, and practice assessments.`);
html = replaceAll(html, '<div class="stat-val">8</div><div class="stat-label">Total Chapters</div>',
  '<div class="stat-val">' + nCh + '</div><div class="stat-label">Modules</div>');
html = replaceAll(html, '<div class="stat-label">Chapters Studied</div>', '<div class="stat-label">Modules completed</div>');
html = replaceAll(html, '<div class="stat-label">Flashcards</div>', '<div class="stat-label">Key terms</div>');
html = replaceAll(html, '<div class="stat-label">Quiz Score</div>', '<div class="stat-label">Assessment score</div>');
html = replaceAll(html, '258 real exam-style questions from the official question bank.',
  nQ + ' exam-style practice questions across the five AI-103 exam domains.');
html = html.replace(/\d+ exam-style practice questions across the five AI-103 exam domains\./g,
  nQ + ' exam-style practice questions across the five AI-103 exam domains.');
html = replaceAll(html, '<div class="label">Questions</div><div class="value">258</div>',
  '<div class="label">Questions</div><div class="value">' + nQ + '</div>');
html = html.replace(/<div class="label">Questions<\/div><div class="value">\d+<\/div>/g,
  '<div class="label">Questions</div><div class="value">' + nQ + '</div>');
html = replaceAll(html, '<div class="label">Topics</div><div class="value">8</div>',
  '<div class="label">Topics</div><div class="value">' + nPQ + '</div>');
html = replaceAll(html, '<div class="label">Multi-Answer</div><div class="value">14</div>',
  '<div class="label">Multi-Answer</div><div class="value">' + nMulti + '</div>');
html = replaceAll(html, '<div class="label">Multi-Answer</div><div class="value">0</div>',
  '<div class="label">Multi-Answer</div><div class="value">' + nMulti + '</div>');
html = html.replace(/<div class="label">Multi-Answer<\/div><div class="value">\d+<\/div>/g,
  '<div class="label">Multi-Answer</div><div class="value">' + nMulti + '</div>');
html = replaceAll(html, 'max="258"', 'max="' + nQ + '"');
html = html.replace(/max="\d+"/g, 'max="' + nQ + '"');
html = replaceAll(html, 'id="pq-max-label">258', 'id="pq-max-label">' + nQ);
html = html.replace(/id="pq-max-label">\d+/g, 'id="pq-max-label">' + nQ);
html = replaceAll(html, 'Math.min(parseInt(inp.value)||90, 258)',
  'Math.min(parseInt(inp.value)||90, ' + nQ + ')');
html = html.replace(/Math\.min\(parseInt\(inp\.value\)\|\|90, \d+\)/g,
  'Math.min(parseInt(inp.value)||90, ' + nQ + ')');
html = replaceAll(html, 'deck.slice(0, 90)', 'deck.slice(0, ' + nExamQ + ')');
html = replaceAll(html, '90 questions · 90-minute countdown',
  nExamQ + ' questions · 90-minute countdown');
html = replaceAll(html, 'randomly selected from all 8 topic areas',
  'randomly selected from all ' + nPQ + ' exam domains');

// =========================================================================
// 6. Exam Domains page
// =========================================================================
if (C.DOMAINS_PAGE) {
  html = replaceRegion(html,
    '    <!-- ===== EXAM DOMAINS ===== -->',
    '    <!-- ===== CHAPTER 1 ===== -->',
    '    <!-- ===== EXAM DOMAINS ===== -->\n' + C.DOMAINS_PAGE + '\n    <!-- ===== CHAPTER 1 ===== -->');
}

// =========================================================================
// 7. External files
// =========================================================================
const quizJs = 'const QUIZ_BANK = ' + JSON.stringify(C.QUIZ_BANK) + ';\n\n' +
  "if (typeof module !== 'undefined') module.exports = { QUIZ_BANK };\n";
fs.writeFileSync(path.join(SPA, 'quiz_data.js'), quizJs);
fs.writeFileSync(path.join(QBANK, 'questions.json'), JSON.stringify(C.QUIZ_BANK, null, 2));

const explJs = '// Auto-generated practice question explanations (AI-102 Socrative import)\n' +
  'const EXPLANATIONS = ' + JSON.stringify(C.PRACTICE_EXPLANATIONS, null, 2) + ';\n';
fs.writeFileSync(path.join(SPA, 'explanations.js'), explJs);

// Question images (generated by scripts/extract-pdf-question-images.py)
const imgGenPath = path.join(__dirname, 'practice-question-images.js');
let questionImages = {};
if (fs.existsSync(imgGenPath)) {
  delete require.cache[require.resolve(imgGenPath)];
  questionImages = require(imgGenPath).QUESTION_IMAGES || {};
}
fs.writeFileSync(path.join(SPA, 'question_images.js'),
  'const QUESTION_IMAGES = ' + JSON.stringify(questionImages, null, 2) + ';\n\n' +
  'if (typeof module !== "undefined") module.exports = { QUESTION_IMAGES };\n');

// Per-lesson knowledge checks and chapter Numbers to Know (study aids; never scored)
const KNOWLEDGE_CHECKS = require('./lesson-knowledge-checks.js');
fs.writeFileSync(path.join(SPA, 'knowledge_checks.js'),
  '// Auto-generated from scripts/content-generator/lesson-knowledge-checks.js\n' +
  'const KNOWLEDGE_CHECKS = ' + JSON.stringify(KNOWLEDGE_CHECKS, null, 2) + ';\n\n' +
  'if (typeof module !== "undefined") module.exports = { KNOWLEDGE_CHECKS };\n');
const NUMBERS_TO_KNOW = require('./lesson-numbers.js');
fs.writeFileSync(path.join(SPA, 'numbers_data.js'),
  '// Auto-generated from scripts/content-generator/lesson-numbers.js\n' +
  'const NUMBERS_TO_KNOW = ' + JSON.stringify(NUMBERS_TO_KNOW, null, 2) + ';\n\n' +
  'if (typeof module !== "undefined") module.exports = { NUMBERS_TO_KNOW };\n');

// LABS object inside labs.js
labs = replaceObjectLiteral(labs, /var LABS\s*=\s*/, JSON.stringify(C.LABS, null, 2));
fs.writeFileSync(labsPath, labs);

// =========================================================================
// 8. Lesson flashcard CSS + updateCard renderer (idempotent patches)
// =========================================================================
const FC_CSS = `  .flashcard-section { margin-bottom: 24px; }
  .flashcard-controls { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
  .flashcard-counter { font-size: 13px; color: var(--text-muted); }
  .flashcard-wrap { perspective: 1000px; height: 240px; cursor: pointer; transition: height 0.25s; }
  .flashcard-wrap.fc-tall { height: 420px; }
  .flashcard {
    width: 100%; height: 100%; position: relative; transform-style: preserve-3d;
    transition: transform 0.5s; border-radius: var(--radius);
  }
  .flashcard.flipped { transform: rotateY(180deg); }
  .flashcard-front, .flashcard-back {
    position: absolute; width: 100%; height: 100%; backface-visibility: hidden;
    border-radius: var(--radius); display: flex; flex-direction: column;
    align-items: center; justify-content: center; padding: 20px; box-sizing: border-box;
  }
  .flashcard-front { background: #fff; color: var(--text); border: 2px solid var(--primary); box-shadow: var(--shadow); }
  .flashcard-back { background: var(--card-bg); color: var(--text); transform: rotateY(180deg); box-shadow: var(--shadow); border: 2px solid var(--border); overflow-y: auto; align-items: stretch; justify-content: flex-start; }
  .flashcard-front .hint { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; opacity: 1; }
  .flashcard-front .term { font-size: 20px; font-weight: 700; text-align: center; color: var(--text); }
  .fc-lesson-front { font-size: 11px; opacity: 0.85; text-align: center; line-height: 1.35; margin-bottom: 10px; max-height: 3.2em; overflow: hidden; }
  .flashcard-back .hint { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px; flex-shrink: 0; }
  .fc-lesson-back { font-size: 11px; color: var(--primary); font-weight: 700; margin-bottom: 6px; line-height: 1.35; flex-shrink: 0; }
  .flashcard-back .definition { font-size: 14px; line-height: 1.55; color: var(--text); flex-shrink: 0; }
  .fc-knowledge { font-size: 12px; line-height: 1.5; color: var(--text-muted); margin-top: 10px; flex-shrink: 0; }
  .fc-knowledge:empty { display: none; }
  .fc-knowledge::before { content: 'Implementation notes: '; font-weight: 700; color: var(--text); display: block; margin-bottom: 4px; }
  .fc-code { font-family: Consolas, 'Courier New', monospace; font-size: 12px; line-height: 1.55; background: var(--py-bg); color: var(--py-fg); padding: 12px; border-radius: 4px; border: 1px solid #3c3c3c; margin: 6px 0 0; max-height: 180px; overflow: auto; white-space: pre-wrap; text-align: left; width: 100%; box-sizing: border-box; flex-shrink: 0; }
  .fc-code:empty { display: none; }
  .fc-code-toolbar { display: flex; justify-content: flex-end; margin-top: 8px; flex-shrink: 0; }`;

html = replaceRegion(html, '  /* FLASHCARDS */', '  /* QUIZ */', '  /* FLASHCARDS */\n' + FC_CSS + '\n\n  /* QUIZ */');

const UPDATE_CARD_FN = `function updateCard(ch) {
  const cards = flashcards[ch];
  const idx = state.fcIndex[ch] || 0;
  const c = cards[idx];
  const card = document.getElementById('fc-' + ch);
  card.classList.remove('flipped');
  document.getElementById('fc-' + ch + '-term').textContent = c.term;
  const lf = document.getElementById('fc-' + ch + '-lesson-front');
  if (lf) lf.textContent = c.lesson || '';
  const lb = document.getElementById('fc-' + ch + '-lesson');
  if (lb) lb.textContent = c.lesson || '';
  document.getElementById('fc-' + ch + '-def').textContent = c.def || '';
  const know = document.getElementById('fc-' + ch + '-know');
  if (know) know.innerHTML = c.knowledgeFormatted || '';
  const code = document.getElementById('fc-' + ch + '-code');
  if (code) code.innerHTML = highlightPython(c.code || '');
  const codeTb = document.getElementById('fc-' + ch + '-code-toolbar');
  if (codeTb) codeTb.style.display = c.code ? 'flex' : 'none';
  const wrap = document.getElementById('fc-wrap-' + ch);
  if (wrap) wrap.classList.toggle('fc-tall', !!(c.knowledge && c.code));
  document.getElementById('fc-' + ch + '-counter').textContent = (idx + 1) + ' / ' + cards.length;
  saveState();
}`;

html = html.replace(/function updateCard\(ch\) \{[\s\S]*?\n\}/, UPDATE_CARD_FN);

const PY_SYNTAX_CSS = `  /* PYTHON SYNTAX (VS Code Dark+ token colors) */
  .topic-code, .fc-code, .py-walk-line code { background: transparent; color: var(--py-fg); }
  .topic-code, .fc-code { background: var(--py-bg); border: 1px solid #3c3c3c; border-radius: 4px; }
  .topic-code .py-k, .fc-code .py-k, .py-walk-line code .py-k { color: var(--py-keyword); }
  .topic-code .py-s, .fc-code .py-s, .py-walk-line code .py-s { color: var(--py-string); }
  .topic-code .py-c, .fc-code .py-c, .py-walk-line code .py-c { color: var(--py-comment); font-style: italic; }
  .topic-code .py-n, .fc-code .py-n, .py-walk-line code .py-n { color: var(--py-number); }
  .topic-code .py-f, .fc-code .py-f, .py-walk-line code .py-f { color: var(--py-function); }
  .topic-code .py-b, .fc-code .py-b, .py-walk-line code .py-b { color: var(--py-builtin); }
  .topic-code .py-d, .fc-code .py-d, .py-walk-line code .py-d { color: var(--py-decorator); }`;

const TOPIC_CSS = PY_SYNTAX_CSS + `
  /* TOPIC LESSON UI */
  .topic-lesson {
    margin: 0 0 16px;
    padding: 12px 14px;
    background: rgba(0,120,212,0.06);
    border: 1px solid rgba(0,120,212,0.2);
    border-left: 4px solid var(--primary);
    border-radius: 4px;
  }
  .topic-lesson-label {
    display: block;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text-muted);
    margin-bottom: 6px;
  }
  .topic-lesson-title {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: var(--text);
    line-height: 1.45;
    margin: 0;
  }
  .topic-docx-objectives { margin: 0 0 14px; padding: 12px 14px; background: var(--bg); border: 1px solid var(--border); border-radius: 4px; }
  .topic-docx-objectives-label { font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px; }
  .topic-docx-list { margin: 0; padding-left: 18px; font-size: 12px; line-height: 1.55; color: var(--text); }
  .topic-docx-list li { margin-bottom: 4px; }
  .topic-block { margin: 0 0 14px; padding-left: 12px; border-left: 3px solid rgba(0,120,212,0.25); }
  .topic-subhead { font-size: 13px; font-weight: 700; color: var(--text); margin: 0 0 8px; line-height: 1.45; }
  .topic-text { font-size: 14px; line-height: 1.7; color: var(--text); margin: 0 0 12px; }
  .topic-text:last-child { margin-bottom: 0; }
  .topic-bullets, .topic-steps { margin: 8px 0 12px; padding-left: 24px; font-size: 14px; line-height: 1.65; color: var(--text); }
  .topic-bullets li, .topic-steps li { margin-bottom: 6px; }
  .topic-bullets li:last-child, .topic-steps li:last-child { margin-bottom: 0; }
  .topic-example { margin: 10px 0 14px; padding: 10px 12px; background: rgba(0,120,212,0.06); border: 1px solid rgba(0,120,212,0.18); border-radius: 4px; }
  .topic-example-label { font-size: 10px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--primary); margin-bottom: 6px; }
  .topic-slide p code, .topic-text code { font-family: Consolas, 'Courier New', monospace; font-size: 12px; background: var(--bg); padding: 2px 6px; border-radius: 4px; }
  .topic-code-label { font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
  .topic-code-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 16px 0 6px; }
  .btn-py-walkthrough { font-size: 11px; font-weight: 600; padding: 5px 10px; border-radius: 4px; border: 1px solid var(--primary); background: rgba(0,120,212,0.08); color: var(--primary); cursor: pointer; }
  .btn-py-walkthrough:hover { background: rgba(0,120,212,0.16); }
  .topic-code { font-family: Consolas, 'Courier New', monospace; font-size: 13px; line-height: 1.6; padding: 14px 16px; margin: 0 0 14px; overflow-x: auto; white-space: pre-wrap; max-height: 240px; overflow-y: auto; }
  .py-walkthrough { display: none; position: fixed; inset: 0; z-index: 10000; }
  .py-walkthrough.open { display: flex; align-items: center; justify-content: center; padding: 16px; }
  .py-walkthrough-backdrop { position: absolute; inset: 0; background: rgba(0,0,0,0.6); }
  .py-walkthrough-panel { position: relative; width: min(980px, 96vw); height: min(680px, 92vh); background: var(--card-bg); border: 1px solid var(--border); border-radius: 8px; box-shadow: 0 16px 48px rgba(0,0,0,0.35); display: flex; flex-direction: column; overflow: hidden; color: var(--text); }
  .py-walkthrough-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 18px; border-bottom: 1px solid var(--border); flex-shrink: 0; background: #fff; }
  .py-walkthrough-header h3 { margin: 0; font-size: 17px; font-weight: 600; color: var(--text); }
  .py-walk-close { border: none; background: transparent; font-size: 24px; line-height: 1; cursor: pointer; color: var(--text-muted); padding: 4px 8px; border-radius: 4px; }
  .py-walk-close:hover { background: var(--bg); color: var(--text); }
  .py-walkthrough-body { display: grid; grid-template-columns: 1fr 1fr; gap: 0; flex: 1; min-height: 0; border-bottom: 1px solid var(--border); }
  @media (max-width: 720px) { .py-walkthrough-body { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; } }
  .py-walk-code-col, .py-walk-explain-col { display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
  .py-walk-code-col { border-right: 1px solid #3c3c3c; background: var(--py-bg); color: var(--py-fg); }
  .py-walk-explain-col { background: #fff; }
  .py-walk-code-label { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #b0b0b0; padding: 10px 14px 6px; flex-shrink: 0; }
  .py-walk-explain-label { font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--text-muted); padding: 10px 14px 6px; flex-shrink: 0; border-bottom: 1px solid var(--border); background: #faf9f8; }
  .py-walk-code-scroll { flex: 1; overflow: auto; padding: 4px 0 12px; font-family: Consolas, 'Courier New', monospace; font-size: 13px; line-height: 1.65; }
  .py-walk-line { display: flex; gap: 10px; padding: 4px 12px; cursor: pointer; border-left: 3px solid transparent; align-items: flex-start; }
  .py-walk-line:hover { background: rgba(255,255,255,0.06); }
  .py-walk-line.active { background: rgba(0,120,212,0.28); border-left-color: #3794ff; }
  .py-walk-lnum { width: 32px; flex-shrink: 0; text-align: right; color: #858585; user-select: none; font-size: 12px; padding-top: 1px; }
  .py-walk-line code { flex: 1; white-space: pre-wrap; color: var(--py-fg); font-size: 13px; line-height: 1.65; }
  .py-walk-explain-text { flex: 1; overflow: auto; padding: 14px 18px 18px; font-size: 15px; line-height: 1.75; color: #201f1e; background: #fff; }
  .py-walkthrough-footer { display: flex; align-items: center; justify-content: center; gap: 16px; padding: 12px 18px; flex-shrink: 0; background: #faf9f8; border-top: 1px solid var(--border); }
  .py-walkthrough-footer span { font-size: 13px; color: var(--text); font-weight: 600; min-width: 72px; text-align: center; }
  .py-walkthrough-footer .btn { min-width: 120px; }
  .topic-viewer { margin-bottom: 20px; min-height: 200px; }
  .topic-slide.active { display: block; max-height: min(72vh, 720px); overflow-y: auto; padding-right: 4px; }
  .scenario-a-body { margin-top: 4px; }
  .readable-lead { font-size: 13px; font-weight: 600; color: var(--text); margin: 0 0 6px; line-height: 1.5; }
  .readable-text { font-size: 13px; line-height: 1.6; color: var(--text); margin: 0; }
  .readable-list { margin: 0; padding-left: 20px; font-size: 13px; line-height: 1.6; color: var(--text); }
  .readable-list li { margin-bottom: 6px; }
  .readable-list li:last-child { margin-bottom: 0; }
  .fc-know-list { margin: 6px 0 0; padding-left: 18px; font-size: 12px; line-height: 1.55; color: var(--text-muted); }
  .fc-know-list li { margin-bottom: 5px; }
  .fc-know-text { margin: 6px 0 0; font-size: 12px; line-height: 1.55; color: var(--text-muted); }`;

// Repair CSS/HTML glitches from earlier builds, then refresh topic styles.
html = replaceAll(html, '.topic-table { width:  .topic-table { width: 100%;', '.topic-table { width: 100%;');
html = replaceAll(html, '    <!-- ===== CHAPTER 1 ===== -->    <!-- ===== CHAPTER 1 ===== -->', '    <!-- ===== CHAPTER 1 ===== -->');
html = replaceAll(html, '        <!-- ===== CHAPTER 1 ===== -->', '    <!-- ===== CHAPTER 1 ===== -->');
if (html.includes('  /* PYTHON SYNTAX')) {
  html = html.replace(/  \/\* PYTHON SYNTAX[\s\S]*?(?=  \.topic-table \{)/, TOPIC_CSS + '\n');
} else if (html.includes('  /* TOPIC LESSON UI */')) {
  html = html.replace(/  \/\* TOPIC LESSON UI \*\/[\s\S]*?(?=  \.topic-table \{)/, TOPIC_CSS + '\n');
} else {
  html = html.replace(
    /  \.topic-lesson \{[\s\S]*?  \.topic-code-label \{[\s\S]*?\}\n/,
    ''
  );
  html = html.replace(
    '  .topic-keybox strong { display: block; margin-bottom: 4px; color: var(--primary); }',
    '  .topic-keybox strong { display: block; margin-bottom: 4px; color: var(--primary); }\n' + TOPIC_CSS + '\n'
  );
}

const RENDER_TOPICS_FN = `function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const PY_KEYWORDS = new Set(['False','None','True','and','as','assert','async','await','break','class','continue','def','del','elif','else','except','finally','for','from','global','if','import','in','is','lambda','nonlocal','not','or','pass','raise','return','try','while','with','yield']);
const PY_BUILTINS = new Set(['print','len','range','str','int','float','list','dict','set','tuple','open','type','isinstance','enumerate','zip','map','filter','super','property','staticmethod','classmethod','Exception','ValueError','KeyError','os','environ']);

function highlightPython(raw) {
  if (!raw) return '';
  const src = escHtml(raw);
  let out = '';
  let i = 0;
  const span = (cls, t) => '<span class="' + cls + '">' + t + '</span>';

  function readString(start) {
    const q = src[start];
    if (src.slice(start, start + 3) === q + q + q) {
      let j = start + 3;
      while (j < src.length && src.slice(j, j + 3) !== q + q + q) j++;
      return Math.min(j + 3, src.length);
    }
    let j = start + 1;
    while (j < src.length) {
      if (src[j] === '\\\\') { j += 2; continue; }
      if (src[j] === q) { j++; break; }
      j++;
    }
    return j;
  }

  while (i < src.length) {
    const c = src[i];
    if (c === '#') {
      let j = i;
      while (j < src.length && src[j] !== '\\n') j++;
      out += span('py-c', src.slice(i, j));
      i = j;
      continue;
    }
    if (c === "'" || c === '"') {
      const j = readString(i);
      out += span('py-s', src.slice(i, j));
      i = j;
      continue;
    }
    if (c === '@') {
      let j = i + 1;
      while (j < src.length && /[A-Za-z0-9_.]/.test(src[j])) j++;
      if (j > i + 1) {
        out += span('py-d', src.slice(i, j));
        i = j;
        continue;
      }
    }
    if (/[0-9]/.test(c) || (c === '.' && i + 1 < src.length && /[0-9]/.test(src[i + 1]))) {
      let j = i;
      if (src[j] === '.') j++;
      while (j < src.length && /[0-9_]/.test(src[j])) j++;
      if (j > i && (j === src.length || !/[A-Za-z]/.test(src[j]))) {
        out += span('py-n', src.slice(i, j));
        i = j;
        continue;
      }
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
      const word = src.slice(i, j);
      let cls = '';
      if (PY_KEYWORDS.has(word)) cls = 'py-k';
      else if (PY_BUILTINS.has(word)) cls = 'py-b';
      else if (j < src.length && src[j] === '(') cls = 'py-f';
      out += cls ? span(cls, word) : word;
      i = j;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

let _pyWalk = { lines: [], explain: [], idx: 0, title: '' };

function openCodeWalkthrough(code, explain, title) {
  const raw = String(code || '');
  const lines = raw.replace(/\\r\\n/g, '\\n').split('\\n');
  const exp = (explain && explain.length === lines.length) ? explain : explainPythonLines(raw);
  _pyWalk = { lines, explain: exp, idx: 0, title: title || 'Python example' };
  const dlg = document.getElementById('py-walkthrough');
  document.getElementById('py-walk-title').textContent = _pyWalk.title;
  dlg.classList.add('open');
  dlg.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  pyWalkRender();
}

function closeCodeWalkthrough() {
  const dlg = document.getElementById('py-walkthrough');
  dlg.classList.remove('open');
  dlg.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function openTopicCodeWalkthrough(ch, idx) {
  const t = TOPICS[ch] && TOPICS[ch][idx];
  if (!t || !t.code) return;
  openCodeWalkthrough(t.code, t.codeExplain, t.title || t.lesson || 'Python example');
}

function openFlashcardCodeWalkthrough(ch) {
  const cards = flashcards[ch];
  const idx = state.fcIndex[ch] || 0;
  const c = cards && cards[idx];
  if (!c || !c.code) return;
  openCodeWalkthrough(c.code, c.codeExplain, c.term || 'Python example');
}

function pyWalkSelectLine(i) {
  _pyWalk.idx = Math.max(0, Math.min(i, _pyWalk.lines.length - 1));
  pyWalkRender();
}

function pyWalkPrev() { pyWalkSelectLine(_pyWalk.idx - 1); }
function pyWalkNext() { pyWalkSelectLine(_pyWalk.idx + 1); }

function pyWalkRender() {
  const codeEl = document.getElementById('py-walk-code');
  codeEl.innerHTML = _pyWalk.lines.map((line, i) =>
    '<div class="py-walk-line' + (i === _pyWalk.idx ? ' active' : '') + '" data-idx="' + i + '" onclick="pyWalkSelectLine(' + i + ')">' +
    '<span class="py-walk-lnum">' + (i + 1) + '</span><code>' + highlightPython(line) + '</code></div>'
  ).join('');
  document.getElementById('py-walk-explain').textContent = _pyWalk.explain[_pyWalk.idx] || '';
  document.getElementById('py-walk-line-num').textContent = String(_pyWalk.idx + 1);
  document.getElementById('py-walk-counter').textContent = (_pyWalk.idx + 1) + ' / ' + _pyWalk.lines.length;
  const active = codeEl.querySelector('.py-walk-line.active');
  if (active) active.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

document.addEventListener('keydown', function(e) {
  const dlg = document.getElementById('py-walkthrough');
  if (!dlg || !dlg.classList.contains('open')) return;
  if (e.key === 'Escape') { closeCodeWalkthrough(); e.preventDefault(); }
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { pyWalkNext(); e.preventDefault(); }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { pyWalkPrev(); e.preventDefault(); }
});

function renderTopics(ch) {
  const container = document.getElementById('topic-viewer-' + ch);
  if (!container || container.dataset.rendered === ch) return;
  const topics = TOPICS[ch];
  if (!topics) return;
  container.innerHTML = topics.map((t, i) => \`
    <div class="topic-slide\${i===0?' active':''}" id="\${ch}-topic-\${i}">
      \${t.lesson ? \`<div class="topic-lesson"><span class="topic-lesson-label">Microsoft Learn module</span><span class="topic-lesson-title">\${escHtml(t.lesson)}</span></div>\` : ''}
      <div class="topic-title">\${escHtml(t.title)}</div>
      \${t.objectives && t.objectives.length ? \`<div class="topic-docx-objectives"><div class="topic-docx-objectives-label">Microsoft Learn module coverage</div><ul class="topic-docx-list">\${t.objectives.map(o => \`<li>\${escHtml(o)}</li>\`).join('')}</ul></div>\` : ''}
      \${t.paragraphs.join('')}
      \${t.code ? \`<div class="topic-code-wrap"><div class="topic-code-toolbar"><span class="topic-code-label">Python example</span><button type="button" class="btn-py-walkthrough" onclick="openTopicCodeWalkthrough('\${ch}', \${i})">Line-by-line guide</button></div><pre class="topic-code">\${highlightPython(t.code)}</pre></div>\` : ''}
      \${t.keypoint ? \`<div class="topic-keybox"><strong>Key Point:</strong> \${escHtml(t.keypoint)}</div>\` : ''}
      \${typeof AI103KnowledgeCheck !== 'undefined' ? AI103KnowledgeCheck.markup(ch, i) : ''}
    </div>\`).join('');
  container.dataset.rendered = ch;
}`;

html = html.replace(/function escHtml\(s\) \{[\s\S]*?function renderTopics\(ch\) \{[\s\S]*?\n\}/, RENDER_TOPICS_FN);

html = applyLearnTerminology(html);
html = sanitizeUiCopy(html);
html = applyLmsProfessionalism(html);
html = fixLmsCss(html);

if (!html.includes('/* UI COPY (no emoji) */')) {
  html = html.replace(
    '  .scenario-toggle-icon { font-size: 10px; color: var(--text-muted); margin-top: 4px; transition: transform 0.25s; flex-shrink: 0; }',
    `  /* UI COPY (no emoji) */
  .scenario-toggle-icon { width: 14px; height: 14px; margin-top: 4px; flex-shrink: 0; position: relative; }
  .scenario-toggle-icon::before { content: '+'; font-size: 13px; font-weight: 700; color: var(--text-muted); line-height: 1; }
  .scenario-item.open .scenario-toggle-icon::before { content: '−'; color: var(--accent); }`
  );
}

const PY_WALK_MODAL = `
<div id="py-walkthrough" class="py-walkthrough" aria-hidden="true" role="dialog" aria-labelledby="py-walk-title">
  <div class="py-walkthrough-backdrop" onclick="closeCodeWalkthrough()"></div>
  <div class="py-walkthrough-panel">
    <div class="py-walkthrough-header">
      <h3 id="py-walk-title">Python walkthrough</h3>
      <button type="button" class="py-walk-close" onclick="closeCodeWalkthrough()" aria-label="Close">&times;</button>
    </div>
    <div class="py-walkthrough-body">
      <div class="py-walk-code-col">
        <div class="py-walk-code-label">Source code</div>
        <div class="py-walk-code-scroll" id="py-walk-code"></div>
      </div>
      <div class="py-walk-explain-col">
        <div class="py-walk-explain-label">Line <span id="py-walk-line-num">1</span></div>
        <div class="py-walk-explain-text" id="py-walk-explain"></div>
      </div>
    </div>
    <div class="py-walkthrough-footer">
      <button type="button" class="btn btn-outline" onclick="pyWalkPrev()">Previous line</button>
      <span id="py-walk-counter">1 / 1</span>
      <button type="button" class="btn btn-outline" onclick="pyWalkNext()">Next line</button>
    </div>
  </div>
</div>`;

if (!html.includes('id="py-walkthrough"')) {
  html = html.replace('</body>', PY_WALK_MODAL + '\n</body>');
}

const pyExplainClient = fs.readFileSync(path.join(__dirname, 'python-explain.js'), 'utf8')
  .replace(/^'use strict';\r?\n/, '')
  .replace(/\r?\nmodule\.exports[\s\S]*$/, '');
if (!html.includes('function explainPythonLines(code)')) {
  html = html.replace('</body>', '<script>\n' + pyExplainClient + '\n</script>\n</body>');
}

const TOPIC_NAV_FN = `// ===== TOPIC NAVIGATION =====
const CH_TOPIC_COUNTS = ${j(Object.fromEntries(C.CHAPTERS.map(c => [c.id, C.TOPICS[c.id].length])))};

function validTopicsSeen(ch) {
  const count = CH_TOPIC_COUNTS[ch] || 0;
  const seen = state.topicsSeen && state.topicsSeen[ch];
  if (!Array.isArray(seen)) return [];
  return seen.filter(i => Number.isInteger(i) && i >= 0 && i < count);
}

function sanitizeTopicsProgress() {
  if (!state.topicsSeen || typeof CH_TOPIC_COUNTS === 'undefined') return false;
  let changed = false;
  for (const ch of Object.keys(CH_TOPIC_COUNTS)) {
    const count = CH_TOPIC_COUNTS[ch] || 0;
    const valid = validTopicsSeen(ch);
    const prev = state.topicsSeen[ch];
    if (!Array.isArray(prev) || prev.length !== valid.length || prev.some((v, i) => v !== valid[i])) {
      state.topicsSeen[ch] = valid;
      changed = true;
    }
    const cur = state.topicCurrent[ch];
    if (count && (!Number.isInteger(cur) || cur < 0 || cur >= count)) {
      state.topicCurrent[ch] = Math.max(0, Math.min(count - 1, Number.isInteger(cur) ? cur : 0));
      changed = true;
    }
  }
  return changed;
}

function initTopicDots(ch) {
  const count = CH_TOPIC_COUNTS[ch] || 0;
  const container = document.getElementById('tdots-' + ch);
  if (!container) return;
  const seen = validTopicsSeen(ch);
  const current = state.topicCurrent[ch] || 0;
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const dot = document.createElement('div');
    const isSeen = seen.includes(i);
    const isActive = i === current;
    dot.className = 'topic-dot' + (isSeen ? ' seen' : '') + (isActive ? ' active' : '');
    dot.title = 'Lesson ' + (i + 1);
    dot.onclick = () => showTopic(ch, i, true);
    container.appendChild(dot);
  }
}

function showTopic(ch, idx, markSeen) {
  const count = CH_TOPIC_COUNTS[ch] || 0;
  if (idx < 0 || idx >= count) return;
  document.querySelectorAll('#page-' + ch + ' .topic-slide').forEach(s => s.classList.remove('active'));
  const slide = document.getElementById(ch + '-topic-' + idx);
  if (slide) slide.classList.add('active');
  state.topicCurrent[ch] = idx;
  if (markSeen) {
    if (!state.topicsSeen[ch]) state.topicsSeen[ch] = [];
    if (!state.topicsSeen[ch].includes(idx)) state.topicsSeen[ch].push(idx);
    state.topicsSeen[ch] = validTopicsSeen(ch);
    const done = state.topicsSeen[ch].length;
    const pct = count ? Math.min(99, Math.floor((done / count) * 100)) : 0;
    if ((state.progress[ch] || 0) < pct) { state.progress[ch] = pct; }
    saveState();
  }
  const seen = validTopicsSeen(ch);
  const pct = count ? Math.min(100, Math.floor((seen.length / count) * 100)) : 0;
  const tpBar = document.getElementById('tp-bar-' + ch);
  if (tpBar) tpBar.style.width = pct + '%';
  const tpLabel = document.getElementById('tp-label-' + ch);
  if (tpLabel) tpLabel.textContent = seen.length + ' of ' + count + ' lessons completed';
  const counter = document.getElementById('tc-' + ch);
  if (counter) counter.textContent = 'Lesson ' + (idx + 1) + ' of ' + count;
  const prevBtn = document.getElementById('tp-prev-' + ch);
  if (prevBtn) { prevBtn.disabled = idx === 0; }
  const nextBtn = document.getElementById('tp-next-' + ch);
  if (nextBtn) { nextBtn.textContent = idx === count - 1 ? 'All lessons complete' : 'Next lesson'; nextBtn.disabled = idx === count - 1; }
  initTopicDots(ch);
  updateProgressUI();
}

function prevTopic(ch) { showTopic(ch, (state.topicCurrent[ch] || 0) - 1, true); }
function nextTopic(ch) { showTopic(ch, (state.topicCurrent[ch] || 0) + 1, true); }
if (sanitizeTopicsProgress()) saveState();`;

if (html.includes('// ===== TOPIC NAVIGATION =====')) {
  html = html.replace(/\/\/ ===== TOPIC NAVIGATION =====[\s\S]*?function nextTopic\(ch\) \{ showTopic\(ch, \(state\.topicCurrent\[ch\] \|\| 0\) \+ 1, true\); \}(?:\r?\nif \(sanitizeTopicsProgress\(\)\) saveState\(\);)*/, TOPIC_NAV_FN);
}

// =========================================================================
// 9. Global content search (idempotent): sidebar box + results page + assets.
//    Logic lives in content/study-spa/search.js (loaded as a script).
// =========================================================================
const SEARCH_CSS = `<style id="lms-search-css">
  #lms-search-box { padding: 10px 16px 4px; }
  #lms-search-box input { width: 100%; box-sizing: border-box; padding: 8px 10px; border-radius: 4px; border: 1px solid var(--border); background: var(--card-bg); color: var(--text); font-size: 13px; }
  #lms-search-box input::placeholder { color: var(--text-muted); }
  .lms-search-page-input { width: 100%; box-sizing: border-box; padding: 12px 14px; font-size: 15px; border-radius: 6px; border: 1px solid var(--border); background: var(--card-bg); color: var(--text); }
  .lms-res-group { margin: 14px 0; }
  .lms-res-grouphead { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-muted); margin: 0 0 6px; }
  .lms-res-grouphead span { color: var(--primary); }
  .lms-res { display: block; width: 100%; text-align: left; background: var(--card-bg); border: 1px solid var(--border); border-radius: 6px; padding: 10px 12px; margin: 6px 0; cursor: pointer; font-family: inherit; }
  .lms-res:hover { border-color: var(--primary); box-shadow: var(--shadow); }
  .lms-res-loc { display: block; font-size: 11px; color: var(--text-muted); margin-bottom: 2px; }
  .lms-res-title { display: block; font-size: 14px; font-weight: 600; color: var(--text); }
  .lms-res-snip { display: block; font-size: 12px; color: var(--text-muted); margin-top: 3px; line-height: 1.45; }
  .lms-res mark, .lms-res-snip mark { background: #fff3b0; color: inherit; padding: 0 1px; border-radius: 2px; }
</style>`;
const SEARCH_BOX = `    <div id="lms-search-box">
      <input id="lms-search-input" type="search" placeholder="Search the course…  ( / )" autocomplete="off" aria-label="Search course content" oninput="lmsNavSearch(this.value)">
    </div>`;
const SEARCH_PAGE = `    <!-- ===== SEARCH ===== -->
    <div id="page-search" class="page">
      <div class="dashboard-hero" style="margin-bottom:18px">
        <h2>Search</h2>
        <p>Search across lessons, key terms, scenarios, practice questions, the glossary, acronyms, and hands-on labs.</p>
      </div>
      <div class="card">
        <input id="lms-search-input2" type="search" class="lms-search-page-input" placeholder="Type to search the whole course…" autocomplete="off" oninput="lmsSearch(this.value)">
        <div id="lms-search-meta" style="font-size:13px;color:var(--text-muted);margin:10px 2px"></div>
        <div id="lms-search-results"></div>
      </div>
    </div>
`;
if (!html.includes('id="lms-search-css"')) html = html.replace('</head>', SEARCH_CSS + '\n</head>');
if (!html.includes('id="lms-search-box"')) html = html.replace('    <div class="nav-section">Overview</div>', SEARCH_BOX + '\n    <div class="nav-section">Overview</div>');
if (!html.includes('id="page-search"')) html = html.replace('    <div id="page-practiceQuiz" class="page">', SEARCH_PAGE + '    <div id="page-practiceQuiz" class="page">');
if (!html.includes('src="knowledge_checks.js"')) {
  html = html.replace('<script src="explanations.js"></script>',
    '<script src="explanations.js"></script>\n<script src="knowledge_checks.js"></script>\n<script src="knowledge-check.js"></script>\n<script src="numbers_data.js"></script>\n<script src="numbers.js"></script>');
}
if (!html.includes('id="lms-search-js"')) html = html.replace('</body>', '  <script src="search.js" id="lms-search-js"></script>\n</body>');

fs.writeFileSync(idxPath, html);
console.log('OK: chapters=' + C.CHAPTERS.length +
  ' topics=' + Object.values(C.TOPICS).reduce((a, b) => a + b.length, 0) +
  ' flashcards=' + Object.values(C.FLASHCARDS).reduce((a, b) => a + b.length, 0) +
  ' inChapterQuiz=' + Object.values(C.QUIZZES).reduce((a, b) => a + b.length, 0) +
  ' practiceQ=' + C.QUIZ_BANK.length);
