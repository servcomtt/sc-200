"use strict";
/* AI-103 course slide deck generator.
   Usage: node scripts/build-slides.js [output.pptx]   (default: AI-103-Course-Overview.pptx in cwd)
   Deps (not in package.json): npm i pptxgenjs react react-dom react-icons sharp
   Content source: scripts/content-generator/lesson-topics.js — rerun after lesson content changes. */
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const FA = require("react-icons/fa");

const OUT = process.argv[2] || "AI-103-Course-Overview.pptx";

// ---------- palette ----------
const NAVY = "0B2447";      // dark bg + headings
const BLUE = "0F6CBD";      // primary accent (icons, kickers)
const CYAN = "50E6FF";      // accent on dark
const ICE = "CADCFC";       // light text on dark
const INK = "26343F";       // body text
const MUTED = "5F7183";     // secondary text
const CARD = "F2F7FC";      // card tint
const CIRCLE = "DCEBFA";    // icon circle on light
const CIRCLE_DK = "1B3E66"; // icon circle on dark

const shadow = () => ({ type: "outer", color: "1B3E66", blur: 7, offset: 2, angle: 45, opacity: 0.14 });

// ---------- icon rendering ----------
async function iconPng(Icon, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(Icon, { color, size: String(size) })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// icon in a colored circle
function iconCircle(pres, slide, data, x, y, d, circleFill) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: circleFill } });
  const pad = d * 0.26;
  slide.addImage({ data, x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad });
}

// ---------- content ----------
const MODULES = [
  { num: 1, title: "Plan and Manage an Azure AI Solution", lessons: 3, icon: "FaCompass" },
  { num: 2, title: "Implement Generative AI and Agentic Solutions", lessons: 12, icon: "FaRobot" },
  { num: 3, title: "Implement Computer Vision Solutions", lessons: 6, icon: "FaEye" },
  { num: 4, title: "Implement Text Analysis Solutions", lessons: 7, icon: "FaCommentDots" },
  { num: 5, title: "Implement Information Extraction Solutions", lessons: 2, icon: "FaFileAlt" },
];

const CH1 = [
  { icon: "FaMap", t: "Plan and prepare to develop AI solutions on Azure",
    d: "Microsoft Foundry unifies models, agents, and tools in one PaaS project. Connect with AIProjectClient and DefaultAzureCredential, and call models through the Responses API." },
  { icon: "FaCubes", t: "Select, deploy, and evaluate Microsoft Foundry models",
    d: "Shortlist from 1,900+ catalog models using model cards and benchmarks, deploy with quota and capacity, authenticate keyless with Microsoft Entra ID, and evaluate before production." },
  { icon: "FaShieldAlt", t: "Implement a responsible generative AI solution",
    d: "Layer Content Safety, Prompt Shields, and groundedness detection across the plan, map, measure, mitigate, and manage lifecycle." },
];

const CH2A = [
  { icon: "FaComments", t: "Develop a generative AI chat app", d: "Responses API, project endpoints, prompt and temperature tuning" },
  { icon: "FaTools", t: "Develop gen AI apps that use tools", d: "code_interpreter, web_search, file_search, and function tools" },
  { icon: "FaTachometerAlt", t: "Optimize model performance", d: "Prompt engineering, RAG, fine-tuning, and sampling parameters" },
  { icon: "FaRobot", t: "Develop AI agents with Foundry + VS Code", d: "Agent = model + instructions + tools; declarative or hosted" },
  { icon: "FaCode", t: "Integrate custom tools into your agent", d: "Function calling, OpenAPI tools, and Azure Functions" },
  { icon: "FaPlug", t: "Integrate MCP tools with AI agents", d: "Connect discoverable MCP server tools by URL" },
];

const CH2B = [
  { icon: "FaLightbulb", t: "Knowledge-enhanced agents with Foundry IQ", d: "Knowledge bases with citation-backed answers" },
  { icon: "FaUsers", t: "Integrate your agent with Microsoft 365", d: "Publish to Teams and M365 Copilot; Work IQ data access" },
  { icon: "FaProjectDiagram", t: "Build agent-driven workflows", d: "Durable orchestration with approval gates and Power Fx" },
  { icon: "FaCogs", t: "Develop agents with Agent Framework", d: "Code-first agents in Python or C# with full control" },
  { icon: "FaSitemap", t: "Orchestrate a multi-agent solution", d: "Sequential, concurrent, handoff, group chat, and Magentic" },
  { icon: "FaExchangeAlt", t: "Discover Azure AI agents with A2A", d: "Cross-boundary collaboration: executor, server, and clients" },
];

const CH3 = [
  { icon: "FaImage", t: "Vision-enabled generative AI app", d: "Multimodal chat with text and image_url inputs" },
  { icon: "FaPaintBrush", t: "Generate images with AI", d: "Text-to-image, inpainting with masks, visual safety" },
  { icon: "FaVideo", t: "Generate videos with Foundry", d: "Prompt-to-video with models such as Sora 2" },
  { icon: "FaSearch", t: "Analyze images with Content Understanding", d: "Prebuilt image search and document search analyzers" },
  { icon: "FaLayerGroup", t: "Multimodal analysis solutions", d: "OCR, layout, and field extraction across media types" },
  { icon: "FaLaptopCode", t: "Content Understanding client app", d: "Create analyzer, analyze content, route by confidence" },
];

const CH4 = [
  { icon: "FaLanguage", t: "Analyze text with Azure Language", d: "Language detection, entities, and PII extraction" },
  { icon: "FaServer", t: "Text analysis agent with Language MCP", d: "Language tools chained into agent steps" },
  { icon: "FaMicrophone", t: "Speech-capable generative AI app", d: "Audio input for multimodal reasoning" },
  { icon: "FaVolumeUp", t: "Speech-enabled apps with Azure Speech", d: "Speech SDK STT/TTS, custom models, SSML" },
  { icon: "FaHeadset", t: "Speech agent with the Speech MCP server", d: "STT and TTS as tools for voice agents" },
  { icon: "FaBroadcastTower", t: "Voice Live agent in Foundry", d: "Real-time speech-in / speech-out sessions" },
  { icon: "FaGlobe", t: "Translate text and speech", d: "Translator, speech translation, LLM translation" },
];

const CH5 = [
  { icon: "FaFileInvoice", t: "Extract data with Azure Document Intelligence",
    bullets: [
      "Document Intelligence Studio and prebuilt models for invoices, receipts, and standard forms",
      "Custom models trained on proprietary layouts",
      "Typed fields returned with confidence scores for automation or human review",
    ] },
  { icon: "FaDatabase", t: "Create a knowledge mining solution with Azure AI Search",
    bullets: [
      "Indexer pipelines with enrichment skillsets and optional knowledge store",
      "Hybrid search plus semantic ranker for RAG scenarios",
      "Connect indexes to apps and to agent file_search tools",
    ] },
];

// ---------- teaching content from the course source ----------
const TOPICS = require(path.join(__dirname, "content-generator", "lesson-topics.js"));
const LESSON_ICONS = {
  ch1: CH1.map(x => x.icon),
  ch2: [...CH2A, ...CH2B].map(x => x.icon),
  ch3: CH3.map(x => x.icon),
  ch4: CH4.map(x => x.icon),
  ch5: CH5.map(x => x.icon),
};

function decodeEntities(s) {
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
function clean(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}
// Always return complete sentences — never cut mid-thought. The height budget
// in topicBullets limits how many bullets fit, so length here is safe.
function firstSentence(s, cap = 240) {
  const m = s.match(/^.*?[.!?](?=\s|$)/);
  let t = m ? m[0] : s;
  if (t.length < 70 && s.length > t.length) {
    const rest = s.slice(t.length).trim();
    const m2 = rest.match(/^.*?[.!?](?=\s|$)/);
    if (m2 && t.length + m2[0].length + 1 <= cap) t = t + " " + m2[0];
  }
  return t;
}

// paragraphs (HTML) -> flat bullet list [{text, sub}], selected against a height budget
function topicBullets(paragraphs, budgetIn = 3.7) {
  const cand = [];
  for (const p of paragraphs) {
    if (/<ol/.test(p)) {
      // process steps -> one joined arrow bullet
      const before = clean(p.replace(/<ol[\s\S]*$/, ""));
      if (before && before.length > 25) cand.push({ text: firstSentence(before, 160), sub: false });
      const lis = [...p.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => clean(m[1]).replace(/^\d+\.\s*/, ""));
      if (lis.length) cand.push({ text: lis.join("  →  "), sub: true });
    } else if (/<ul/.test(p)) {
      const before = clean(p.replace(/<ul[\s\S]*$/, ""));
      if (before && before.length > 25) cand.push({ text: firstSentence(before, 160), sub: false });
      const lis = [...p.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => clean(m[1]));
      for (const li of lis.slice(0, 4)) cand.push({ text: firstSentence(li, 170), sub: true });
    } else if (/topic-example/.test(p)) {
      const txt = clean(p.replace(/<div class="topic-example-label">[\s\S]*?<\/div>/, ""));
      cand.push({ text: "Example: " + firstSentence(txt.replace(/^Example\s*/i, ""), 200), sub: false });
    } else {
      const txt = clean(p);
      if (txt) cand.push({ text: firstSentence(txt), sub: false });
    }
  }
  // keep bullets in order until the estimated rendered height is spent
  const out = [];
  let budget = budgetIn;
  for (const b of cand) {
    const perLine = b.sub ? 64 : 70;
    const h = Math.ceil(b.text.length / perLine) * 0.165 + 0.1;
    if (budget - h < 0) break;
    budget -= h;
    out.push(b);
  }
  return out;
}

function addLessonSlide(pres, icons, o) {
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  s.addText(`MODULE ${o.mod}  ·  LESSON ${o.num} OF ${o.total}`, {
    x: 0.5, y: 0.3, w: 8, h: 0.28, margin: 0,
    fontFace: "Arial", fontSize: 11, bold: true, color: BLUE, charSpacing: 3,
  });
  s.addText(o.title, {
    x: 0.5, y: 0.58, w: 8.3, h: 0.5, margin: 0, valign: "middle",
    fontFace: "Arial", fontSize: o.title.length > 44 ? 18 : 22, bold: true, color: NAVY,
  });
  s.addText("Learn module: " + o.lesson, {
    x: 0.5, y: 1.1, w: 8.3, h: 0.28, margin: 0,
    fontFace: "Arial", fontSize: 10.5, italic: true, color: MUTED,
  });
  iconCircle(pres, s, icons[o.icon], 9.0, 0.42, 0.55, CIRCLE);

  // left column: teaching bullets
  s.addText(
    o.bullets.map((b, i) => ({
      text: b.text,
      options: {
        bullet: b.sub ? { code: "2013", indent: 10 } : { code: "2022", indent: 12 },
        indentLevel: b.sub ? 1 : 0,
        breakLine: i < o.bullets.length - 1,
        paraSpaceAfter: 7,
      },
    })),
    {
      x: 0.5, y: 1.55, w: 5.1, h: 3.8, margin: 0, valign: "top",
      fontFace: "Arial", fontSize: 10.5, color: INK,
    }
  );

  // right column: key point callout
  const kpX = 5.85, kpW = 3.65;
  const kpLines = Math.ceil(o.keypoint.length / 46);
  const kpH = Math.min(0.52 + kpLines * 0.17, 2.3);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: kpX, y: 1.55, w: kpW, h: kpH, rectRadius: 0.07,
    fill: { color: CARD }, line: { color: "E1EBF5", width: 0.75 }, shadow: shadow(),
  });
  s.addText("KEY POINT", {
    x: kpX + 0.2, y: 1.7, w: kpW - 0.4, h: 0.22, margin: 0,
    fontFace: "Arial", fontSize: 9, bold: true, color: BLUE, charSpacing: 2,
  });
  s.addText(o.keypoint, {
    x: kpX + 0.2, y: 1.94, w: kpW - 0.4, h: kpH - 0.5, margin: 0, valign: "top",
    fontFace: "Arial", fontSize: 10, color: INK,
  });

  // right column: code sample when it fits
  if (o.code) {
    const lines = o.code.split("\n");
    const maxLen = Math.max(...lines.map(l => l.length));
    const codeY = 1.55 + kpH + 0.2;
    const codeH = lines.length * 0.135 + 0.28;
    if (lines.length <= 14 && maxLen <= 52 && codeY + codeH <= 5.42) {
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: kpX, y: codeY, w: kpW, h: codeH, rectRadius: 0.06, fill: { color: NAVY },
      });
      s.addText(
        lines.map((l, i) => ({ text: l || " ", options: { breakLine: i < lines.length - 1 } })),
        {
          x: kpX + 0.15, y: codeY + 0.12, w: kpW - 0.3, h: codeH - 0.24, margin: 0, valign: "top",
          fontFace: "Courier New", fontSize: 7.5, color: "D7E6F5",
        }
      );
    }
  }
}

function addModuleLessonSlides(pres, icons, ch, mod, from, to) {
  const topics = TOPICS[ch];
  topics.slice(from, to).forEach((t, j) => {
    addLessonSlide(pres, icons, {
      mod, num: from + j + 1, total: topics.length,
      title: t.title, lesson: t.lesson,
      bullets: topicBullets(t.paragraphs),
      keypoint: t.keypoint, code: t.code,
      icon: LESSON_ICONS[ch][from + j],
    });
  });
}

// ---------- helpers ----------
function kickerAndTitle(slide, kicker, title) {
  slide.addText(kicker, {
    x: 0.5, y: 0.32, w: 9, h: 0.3, margin: 0,
    fontFace: "Arial", fontSize: 12, bold: true, color: BLUE, charSpacing: 3,
  });
  slide.addText(title, {
    x: 0.5, y: 0.6, w: 9, h: 0.62, margin: 0,
    fontFace: "Arial", fontSize: 30, bold: true, color: NAVY,
  });
}

// 3x2 grid of lesson cards
function gridSlide(pres, icons, slide, kicker, title, items, startNum) {
  slide.background = { color: "FFFFFF" };
  kickerAndTitle(slide, kicker, title);
  const cw = 2.93, ch = 1.85, gx = 0.25, gy = 0.2;
  const x0 = 0.5, y0 = 1.42;
  items.forEach((it, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = x0 + col * (cw + gx), y = y0 + row * (ch + gy);
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
      x, y, w: cw, h: ch, rectRadius: 0.07,
      fill: { color: CARD }, line: { color: "E1EBF5", width: 0.75 }, shadow: shadow(),
    });
    iconCircle(pres, slide, icons[it.icon], x + 0.18, y + 0.18, 0.5, CIRCLE);
    slide.addText(String(startNum + i).padStart(2, "0"), {
      x: x + cw - 0.62, y: y + 0.16, w: 0.5, h: 0.3, margin: 0, align: "right",
      fontFace: "Arial", fontSize: 13, bold: true, color: "AFC6DC",
    });
    slide.addText(it.t, {
      x: x + 0.18, y: y + 0.74, w: cw - 0.36, h: 0.58, margin: 0, valign: "top",
      fontFace: "Arial", fontSize: 12.5, bold: true, color: NAVY,
    });
    slide.addText(it.d, {
      x: x + 0.18, y: y + 1.32, w: cw - 0.36, h: 0.46, margin: 0, valign: "top",
      fontFace: "Arial", fontSize: 10, color: MUTED,
    });
  });
}

// ---------- build ----------
(async () => {
  // pre-render icons
  const names = new Set(["FaGraduationCap", "FaFlask", "FaCertificate"]);
  MODULES.forEach(m => names.add(m.icon));
  [...CH1, ...CH2A, ...CH2B, ...CH3, ...CH4, ...CH5].forEach(l => names.add(l.icon));
  const icons = {};      // blue, for light slides
  const iconsCyan = {};  // cyan, for dark slides
  for (const n of names) {
    icons[n] = await iconPng(FA[n], "#0F6CBD");
    iconsCyan[n] = await iconPng(FA[n], "#50E6FF");
  }

  const pres = new pptxgen();
  pres.layout = "LAYOUT_16x9";
  pres.author = "AI-103 Course";
  pres.title = "AI-103: Developing AI Apps and Agents on Azure";

  // ===== Slide 1: title =====
  {
    const s = pres.addSlide();
    s.background = { color: NAVY };
    s.addText("AI-103  ·  MICROSOFT AZURE", {
      x: 0.7, y: 1.0, w: 8.6, h: 0.35, margin: 0,
      fontFace: "Arial", fontSize: 14, bold: true, color: CYAN, charSpacing: 4,
    });
    s.addText("Developing AI Apps and Agents on Azure", {
      x: 0.7, y: 1.4, w: 8.6, h: 1.5, margin: 0,
      fontFace: "Arial", fontSize: 40, bold: true, color: "FFFFFF",
    });
    s.addText("Course overview  ·  5 modules  ·  30 lessons  ·  Azure AI Apps and Agents Developer Associate", {
      x: 0.7, y: 2.95, w: 8.6, h: 0.4, margin: 0,
      fontFace: "Arial", fontSize: 14, color: ICE,
    });
    // module icon strip
    const d = 0.72, gap = 1.05, total = 5 * d + 4 * (gap - d);
    let x = (10 - total) / 2;
    const y = 3.95;
    MODULES.forEach(m => {
      iconCircle(pres, s, iconsCyan[m.icon], x, y, d, CIRCLE_DK);
      s.addText("MODULE " + m.num, {
        x: x - 0.3, y: y + d + 0.08, w: d + 0.6, h: 0.25, margin: 0, align: "center",
        fontFace: "Arial", fontSize: 8.5, bold: true, color: "7E9CC0", charSpacing: 1.5,
      });
      x += gap;
    });
  }

  // ===== Slide 2: course map =====
  {
    const s = pres.addSlide();
    s.background = { color: "FFFFFF" };
    kickerAndTitle(s, "COURSE MAP", "The course at a glance");
    const cw = 1.76, ch = 2.42, g = 0.19, x0 = (10 - (5 * cw + 4 * g)) / 2, y0 = 1.42;
    MODULES.forEach((m, i) => {
      const x = x0 + i * (cw + g);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y: y0, w: cw, h: ch, rectRadius: 0.07,
        fill: { color: CARD }, line: { color: "E1EBF5", width: 0.75 }, shadow: shadow(),
      });
      iconCircle(pres, s, icons[m.icon], x + (cw - 0.58) / 2, y0 + 0.2, 0.58, CIRCLE);
      s.addText("MODULE " + m.num, {
        x, y: y0 + 0.9, w: cw, h: 0.24, margin: 0, align: "center",
        fontFace: "Arial", fontSize: 9, bold: true, color: BLUE, charSpacing: 2,
      });
      s.addText(m.title, {
        x: x + 0.12, y: y0 + 1.16, w: cw - 0.24, h: 0.85, margin: 0, align: "center", valign: "top",
        fontFace: "Arial", fontSize: 11, bold: true, color: NAVY,
      });
      s.addText(m.lessons + (m.lessons === 1 ? " lesson" : " lessons"), {
        x, y: y0 + 2.02, w: cw, h: 0.26, margin: 0, align: "center",
        fontFace: "Arial", fontSize: 10.5, color: MUTED,
      });
    });
    // stat strip
    const stats = [
      ["30", "lessons mapped to Microsoft Learn"],
      ["11", "hands-on labs across the modules"],
      ["118", "practice questions in the bank"],
    ];
    const sw = 2.9, sg = 0.25, sx0 = (10 - (3 * sw + 2 * sg)) / 2, sy = 4.18;
    stats.forEach(([num, label], i) => {
      const x = sx0 + i * (sw + sg);
      s.addText(num, {
        x, y: sy, w: sw, h: 0.65, margin: 0, align: "center",
        fontFace: "Arial", fontSize: 40, bold: true, color: BLUE,
      });
      s.addText(label, {
        x, y: sy + 0.68, w: sw, h: 0.45, margin: 0, align: "center", valign: "top",
        fontFace: "Arial", fontSize: 10.5, color: MUTED,
      });
    });
  }

  // ===== Slide 3: Module 1 (3 full-width rows) =====
  {
    const s = pres.addSlide();
    s.background = { color: "FFFFFF" };
    kickerAndTitle(s, "MODULE 1  ·  3 LESSONS", "Plan and Manage an Azure AI Solution");
    const y0 = 1.42, rh = 1.22, gap = 0.18;
    CH1.forEach((it, i) => {
      const y = y0 + i * (rh + gap);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x: 0.5, y, w: 9.0, h: rh, rectRadius: 0.07,
        fill: { color: CARD }, line: { color: "E1EBF5", width: 0.75 }, shadow: shadow(),
      });
      iconCircle(pres, s, icons[it.icon], 0.72, y + (rh - 0.62) / 2, 0.62, CIRCLE);
      s.addText("0" + (i + 1), {
        x: 8.75, y: y + 0.14, w: 0.55, h: 0.35, margin: 0, align: "right",
        fontFace: "Arial", fontSize: 15, bold: true, color: "AFC6DC",
      });
      s.addText(it.t, {
        x: 1.55, y: y + 0.15, w: 7.1, h: 0.35, margin: 0,
        fontFace: "Arial", fontSize: 14.5, bold: true, color: NAVY,
      });
      s.addText(it.d, {
        x: 1.55, y: y + 0.52, w: 7.6, h: 0.62, margin: 0, valign: "top",
        fontFace: "Arial", fontSize: 11, color: MUTED,
      });
    });
  }

  // Module 1 teaching slides
  addModuleLessonSlides(pres, icons, "ch1", 1, 0, 3);

  // ===== Module 2 =====
  {
    const s = pres.addSlide();
    gridSlide(pres, icons, s, "MODULE 2  ·  LESSONS 1–6 OF 12", "Implement Generative AI Solutions", CH2A, 1);
  }
  addModuleLessonSlides(pres, icons, "ch2", 2, 0, 6);
  {
    const s = pres.addSlide();
    gridSlide(pres, icons, s, "MODULE 2  ·  LESSONS 7–12 OF 12", "Implement Agentic Solutions", CH2B, 7);
  }
  addModuleLessonSlides(pres, icons, "ch2", 2, 6, 12);

  // ===== Module 3 =====
  {
    const s = pres.addSlide();
    gridSlide(pres, icons, s, "MODULE 3  ·  6 LESSONS", "Implement Computer Vision Solutions", CH3, 1);
  }
  addModuleLessonSlides(pres, icons, "ch3", 3, 0, 6);

  // ===== Slide 7: Module 4 (7 lessons, two-column rows) =====
  {
    const s = pres.addSlide();
    s.background = { color: "FFFFFF" };
    kickerAndTitle(s, "MODULE 4  ·  7 LESSONS", "Implement Text Analysis Solutions");
    const colX = [0.5, 5.15], cw = 4.35, rh = 0.92, gap = 0.11, y0 = 1.42;
    CH4.forEach((it, i) => {
      const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
      const x = colX[col], y = y0 + row * (rh + gap);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y, w: cw, h: rh, rectRadius: 0.06,
        fill: { color: CARD }, line: { color: "E1EBF5", width: 0.75 }, shadow: shadow(),
      });
      iconCircle(pres, s, icons[it.icon], x + 0.15, y + (rh - 0.48) / 2, 0.48, CIRCLE);
      s.addText(it.t, {
        x: x + 0.78, y: y + 0.13, w: cw - 0.95, h: 0.35, margin: 0,
        fontFace: "Arial", fontSize: 11.5, bold: true, color: NAVY,
      });
      s.addText(it.d, {
        x: x + 0.78, y: y + 0.47, w: cw - 0.95, h: 0.4, margin: 0, valign: "top",
        fontFace: "Arial", fontSize: 9.5, color: MUTED,
      });
    });
  }
  addModuleLessonSlides(pres, icons, "ch4", 4, 0, 7);

  // ===== Slide 8: Module 5 (2 big cards) =====
  {
    const s = pres.addSlide();
    s.background = { color: "FFFFFF" };
    kickerAndTitle(s, "MODULE 5  ·  2 LESSONS", "Implement Information Extraction Solutions");
    const cw = 4.4, ch = 3.55, g = 0.3, x0 = (10 - (2 * cw + g)) / 2, y0 = 1.45;
    CH5.forEach((it, i) => {
      const x = x0 + i * (cw + g);
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
        x, y: y0, w: cw, h: ch, rectRadius: 0.08,
        fill: { color: CARD }, line: { color: "E1EBF5", width: 0.75 }, shadow: shadow(),
      });
      iconCircle(pres, s, icons[it.icon], x + 0.25, y0 + 0.25, 0.66, CIRCLE);
      s.addText("0" + (i + 1), {
        x: x + cw - 0.75, y: y0 + 0.25, w: 0.5, h: 0.35, margin: 0, align: "right",
        fontFace: "Arial", fontSize: 15, bold: true, color: "AFC6DC",
      });
      s.addText(it.t, {
        x: x + 0.25, y: y0 + 1.08, w: cw - 0.5, h: 0.72, margin: 0, valign: "top",
        fontFace: "Arial", fontSize: 15, bold: true, color: NAVY,
      });
      s.addText(
        it.bullets.map((b, j) => ({
          text: b,
          options: { bullet: { code: "2022", indent: 12 }, breakLine: j < it.bullets.length - 1, paraSpaceAfter: 6 },
        })),
        {
          x: x + 0.25, y: y0 + 1.85, w: cw - 0.5, h: 1.55, margin: 0, valign: "top",
          fontFace: "Arial", fontSize: 10.5, color: MUTED,
        }
      );
    });
  }
  addModuleLessonSlides(pres, icons, "ch5", 5, 0, 2);

  // ===== Slide 9: closing =====
  {
    const s = pres.addSlide();
    s.background = { color: NAVY };
    s.addText("YOUR PATH", {
      x: 0.7, y: 0.55, w: 8.6, h: 0.3, margin: 0,
      fontFace: "Arial", fontSize: 12, bold: true, color: CYAN, charSpacing: 3,
    });
    s.addText("From lessons to exam-ready", {
      x: 0.7, y: 0.85, w: 8.6, h: 0.6, margin: 0,
      fontFace: "Arial", fontSize: 30, bold: true, color: "FFFFFF",
    });
    const steps = [
      ["FaGraduationCap", "Learn", "Work through all 30 lessons module by module, each mapped to official Microsoft Learn content."],
      ["FaFlask", "Practice", "Reinforce with 11 hands-on labs, flashcards, and 118 practice questions with beginner-friendly explanations."],
      ["FaCertificate", "Certify", "Sit the AI-103 exam for the Azure AI Apps and Agents Developer Associate certification."],
    ];
    const cw = 2.75, g = 0.55, x0 = (10 - (3 * cw + 2 * g)) / 2, y0 = 2.0;
    steps.forEach(([ic, t, d], i) => {
      const x = x0 + i * (cw + g);
      iconCircle(pres, s, iconsCyan[ic], x + (cw - 0.9) / 2, y0, 0.9, CIRCLE_DK);
      s.addText(t, {
        x, y: y0 + 1.05, w: cw, h: 0.4, margin: 0, align: "center",
        fontFace: "Arial", fontSize: 18, bold: true, color: "FFFFFF",
      });
      s.addText(d, {
        x, y: y0 + 1.5, w: cw, h: 1.3, margin: 0, align: "center", valign: "top",
        fontFace: "Arial", fontSize: 11, color: ICE,
      });
      if (i < 2) {
        s.addText("→", {
          x: x + cw + 0.05, y: y0 + 0.2, w: 0.45, h: 0.5, margin: 0, align: "center",
          fontFace: "Arial", fontSize: 24, bold: true, color: CYAN,
        });
      }
    });
  }

  await pres.writeFile({ fileName: OUT });
  console.log("wrote " + OUT);
})();
