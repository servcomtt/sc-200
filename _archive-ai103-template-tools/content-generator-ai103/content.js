/* AI-103 course content. All prose uses backtick strings (no literal backticks
   inside). Consumed by build.js. */
'use strict';

const LESSON_FLASHCARDS = require('./lesson-flashcards.js');
const LESSON_TOPICS = require('./lesson-topics.js');
const LESSON_DOCX_OBJECTIVES = require('./lesson-docx-objectives.js');

/** Attach Microsoft Learn module subtopics from Topics.docx to each lesson slide. */
function withDocxObjectives(topicsByChapter) {
  const out = {};
  for (const [ch, topics] of Object.entries(topicsByChapter)) {
    out[ch] = topics.map(t => ({
      ...t,
      objectives: LESSON_DOCX_OBJECTIVES[t.lesson] || [],
    }));
  }
  return out;
}

// ====================== PRACTICE-QUIZ DOMAINS ======================
const _PQ8 = [
  'Foundry Platform & Models',
  'Deployment, Security & Cost',
  'Responsible AI',
  'Generative AI & RAG',
  'Agents & Orchestration',
  'Computer Vision',
  'Text, Speech & Language',
  'Information Extraction & Search'
];
const _PQC8 = {
  'Foundry Platform & Models': '#1a73e8',
  'Deployment, Security & Cost': '#ea4335',
  'Responsible AI': '#16a085',
  'Generative AI & RAG': '#34a853',
  'Agents & Orchestration': '#9c27b0',
  'Computer Vision': '#e67e22',
  'Text, Speech & Language': '#2980b9',
  'Information Extraction & Search': '#8e44ad'
};

// ====================== CHAPTER METADATA (8 raw blocks; recomposed below) ======================
const _CH8 = [
  {
    id: 'ch1', num: 1, title: 'The Azure AI & Foundry Landscape',
    hero: `Meet Microsoft Foundry — the unified platform for building, deploying, and governing AI apps and agents — and survey the five AI-103 skill domains.`,
    cardDesc: `The AI engineer role, Microsoft Foundry, model families, and the AI-103 exam map.`,
    tags: ['Microsoft Foundry', 'Foundry projects', 'Models', 'AI engineer'],
    objectives: [
      `<strong>Domain 1</strong> — Plan and manage an Azure AI solution (25–30%)`,
      `<strong>Domain 2</strong> — Implement generative AI and agentic solutions (30–35%)`,
      `<strong>Domain 3</strong> — Implement computer vision solutions (10–15%)`,
      `<strong>Domain 4</strong> — Implement text analysis solutions (10–15%)`,
      `<strong>Domain 5</strong> — Implement information extraction solutions (10–15%)`,
      `<li class="sub">This chapter introduces Foundry and all five domains at a high level.</li>`
    ],
    scenarios: [
      { q: `A team wants one Azure platform that unifies models, agents, and tools with shared RBAC, networking, tracing, and policy. What should they use?`, a: `Microsoft Foundry — a unified PaaS that groups agents, models, and tools under one Azure resource provider namespace with unified RBAC, networking, monitoring, and policy.` },
      { q: `You already have an Azure OpenAI resource. How do you adopt Foundry without losing your endpoint and keys?`, a: `Upgrade the Azure OpenAI resource to a Foundry resource — this preserves the existing endpoint, API keys, and state.` },
      { q: `Where do you organize agents, evaluations, and files as you build a stateful app in Foundry?`, a: `In a Foundry project. Projects are the container for your work (agents, evaluations, files) inside the Foundry portal at ai.azure.com.` },
      { q: `What three components make up every Foundry agent?`, a: `A model (reasoning), instructions (goals/constraints/behavior), and tools (access to data or actions such as search or function calls).` },
      { q: `A developer needs the single entry point for calling Foundry models and platform tools from any runtime. What is it?`, a: `The Responses API — the single entry point that gives any framework access to Foundry models plus platform tools (file search, code interpreter, memory, web search, MCP servers).` }
    ],
    labs: [
      { id: 'ch1-lab-match', type: 'click-match', title: 'Match Foundry Building Blocks', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Click a card to select it, then click the correct category zone.` },
      { id: 'ch1-lab-order', type: 'click-order', title: 'Order the AI Solution Lifecycle', badge: 'Click & Order', badgeClass: 'badge-drag', instructions: `Use the ↑ ↓ buttons to arrange the lifecycle stages in the correct order.` }
    ]
  },
  {
    id: 'ch2', num: 2, title: 'Choosing Foundry Services & Models',
    hero: `Pick the right model and Foundry service for each task — LLMs, SLMs, multimodal models, retrieval and indexing, and the memory/tool/knowledge services that power agents.`,
    cardDesc: `Model selection, retrieval & indexing methods, and agent memory/knowledge services.`,
    tags: ['Model selection', 'LLM vs SLM', 'Retrieval', 'Foundry IQ'],
    objectives: [
      `<strong>1.1</strong> — Choose an appropriate model: LLMs, small language models, multimodal models, and Foundry Tools`,
      `<strong>1.1</strong> — Choose Foundry services for generative tasks, grounding, vector search, agent workflows, or multimodal processing`,
      `<strong>1.1</strong> — Choose an appropriate method for retrieval and indexing`,
      `<strong>1.1</strong> — Choose memory, tool, and knowledge integration services for agent solutions`,
      `<li class="sub">Maps to "Choose the appropriate Foundry services for generative AI and agents".</li>`
    ],
    scenarios: [
      { q: `An on-device assistant must run cheaply in a resource-constrained environment. LLM or SLM?`, a: `A small language model (SLM) such as Phi-4 — designed for low-latency, on-device, or resource-constrained scenarios. Reserve large models (GPT-5/GPT-4.1) for complex multi-step reasoning.` },
      { q: `You need the best balance of capability and cost for a production chat workload. Which model family fits?`, a: `GPT-4.1 — positioned as the best balance of capability and cost for production. GPT-4.1 mini is the fastest/cheapest; GPT-5 is the most capable for the hardest reasoning.` },
      { q: `A user query should match documents by meaning even with no keyword overlap, but also catch exact product codes. Which retrieval method?`, a: `Hybrid search — runs keyword (BM25) and vector queries in parallel and fuses them with Reciprocal Rank Fusion (RRF), combining semantic recall with keyword precision.` },
      { q: `An agent must ground answers in enterprise content with citations. Which Foundry capability provides this?`, a: `Foundry IQ knowledge integration — grounds agent responses in enterprise or web content with citation-backed answers.` },
      { q: `An agent should remember context across interactions without re-sending it each turn. What do you add?`, a: `Memory — retains and recalls contextual information across interactions so the user does not have to repeat input.` }
    ],
    labs: [
      { id: 'ch2-lab-match', type: 'click-match', title: 'Match the Model to the Task', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Click a task card, then click the model/service category that fits best.` },
      { id: 'ch2-lab-fill', type: 'fill-blank', title: 'Retrieval & Indexing Terms', badge: 'Fill in the Blank', badgeClass: 'badge-fill', instructions: `Type the correct retrieval/indexing term for each definition.` }
    ]
  },
  {
    id: 'ch3', num: 3, title: 'Deploying, Managing & Securing AI Solutions',
    hero: `Design the infrastructure, deploy models and agents, wire up CI/CD, and keep solutions running with quota management, monitoring, and enterprise security.`,
    cardDesc: `Infrastructure, deployment options, CI/CD, quotas, monitoring, and security.`,
    tags: ['Deployment', 'CI/CD', 'Managed identity', 'Monitoring'],
    objectives: [
      `<strong>1.2</strong> — Design Azure infrastructure for AI apps and agent solutions; choose deployment options; configure model/agent deployments`,
      `<strong>1.2</strong> — Integrate Foundry projects with CI/CD pipelines`,
      `<strong>1.3</strong> — Manage quotas, scaling, rate limits, and cost for model and agent workloads`,
      `<strong>1.3</strong> — Monitor performance, drift, safety events, grounding quality, and search index health`,
      `<strong>1.3</strong> — Configure security: managed identity, private networking, keyless credentials, and role policies`
    ],
    scenarios: [
      { q: `A solution must authenticate to Foundry with no secrets stored in code or config. What do you use?`, a: `Managed identity (Microsoft Entra ID) with keyless credentials — assign Cognitive Services User on the Foundry resource so DefaultAzureCredential obtains a token without storing API keys.` },
      { q: `You want to call a model by name without first creating a deployment. Which Foundry feature enables that?`, a: `Instant access (preview) — call any supported model by name without creating a deployment first. Otherwise you configure a model deployment with a chosen capacity/quota.` },
      { q: `Production traffic is spiking and requests are being throttled with 429s. Which two levers do you manage?`, a: `Quotas and rate limits (and scaling/capacity). Increase the deployment's TPM/quota or add capacity, and apply retry/backoff; monitor cost footprint as you scale.` },
      { q: `Answer quality is degrading over weeks even though the app is unchanged. What do you monitor?`, a: `Model drift and grounding quality — monitor performance, drift, safety events, and grounding/relevance; also watch data-ingestion quality and search index health.` },
      { q: `Security requires the Foundry endpoint to be unreachable from the public internet. What do you configure?`, a: `Private networking — private endpoints and virtual network isolation so traffic stays on the private network, combined with RBAC role policies.` }
    ],
    labs: [
      { id: 'ch3-lab-match', type: 'click-match', title: 'Match Security Controls', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Match each security goal to the Azure control that achieves it.` },
      { id: 'ch3-lab-order', type: 'click-order', title: 'Order the CI/CD Deployment Flow', badge: 'Click & Order', badgeClass: 'badge-drag', instructions: `Arrange the model/agent deployment pipeline steps in order.` }
    ]
  },
  {
    id: 'ch4', num: 4, title: 'Responsible AI & Governance',
    hero: `Apply safety filters, guardrails, and content moderation; instrument evaluations and auditing; and govern agent behavior with oversight and tool-access controls.`,
    cardDesc: `Content Safety, guardrails, evaluators, auditing, and agent governance.`,
    tags: ['Content Safety', 'Prompt Shields', 'Guardrails', 'Auditing'],
    objectives: [
      `<strong>1.4</strong> — Configure safety filters, guardrails, risk detection, and content moderation`,
      `<strong>1.4</strong> — Apply responsible AI instrumentation: evaluators, safety evaluations, and explanation tooling`,
      `<strong>1.4</strong> — Implement auditing: trace logging, provenance metadata, and approval workflows`,
      `<strong>1.4</strong> — Govern agent behavior with oversight modes, constraints, and tool-access controls`,
      `<li class="sub">Maps to "Implement responsible AI across generative AI and agentic systems".</li>`
    ],
    scenarios: [
      { q: `Azure AI Content Safety scores a message at severity 6 for the Violence category. What does the default policy do?`, a: `It blocks the request. Content Safety uses a 0/2/4/6 scale (Safe/Low/Medium/High) across four harm categories — Hate & fairness, Sexual, Self-harm, Violence — and the default threshold blocks at Medium and above.` },
      { q: `A malicious instruction is hidden inside a document your RAG app ingests. Which guardrail detects it?`, a: `Prompt Shields — specifically indirect (cross-domain) prompt injection detection, which flags malicious instructions embedded in documents the model processes. It also covers direct jailbreak attacks.` },
      { q: `You must verify that an LLM's answer is actually supported by the provided source documents. Which feature?`, a: `Groundedness detection — flags whether responses are grounded in the user-provided source material; groundedness correction can rewrite ungrounded text to align with the sources.` },
      { q: `An autonomous agent is calling tools in ways unrelated to the user's request. Which Content Safety capability targets this?`, a: `The Task adherence API — detects when an agent's tool use is misaligned, unintended, or premature in the context of the interaction.` },
      { q: `Auditors need to see every decision and tool call an agent made, with provenance. What do you implement?`, a: `Auditing via trace logging and provenance metadata (end-to-end tracing/Application Insights), plus approval workflows so humans can authorize sensitive actions.` }
    ],
    labs: [
      { id: 'ch4-lab-match', type: 'click-match', title: 'Match Responsible AI Controls', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Match each risk to the Responsible AI control that mitigates it.` },
      { id: 'ch4-lab-fill', type: 'fill-blank', title: 'Responsible AI Terms', badge: 'Fill in the Blank', badgeClass: 'badge-fill', instructions: `Type the correct Responsible AI term for each definition.` }
    ]
  },
  {
    id: 'ch5', num: 5, title: 'Building Generative AI Apps with Foundry',
    hero: `Deploy and consume models, ground them with retrieval-augmented generation, orchestrate tool-augmented and multi-step flows, evaluate quality and safety, and tune behavior.`,
    cardDesc: `Consuming models, RAG, workflows, evaluation, SDKs, and prompt/parameter tuning.`,
    tags: ['RAG', 'Foundry SDK', 'Prompt engineering', 'Evaluation'],
    objectives: [
      `<strong>2.1</strong> — Deploy and consume LLMs, small models, code models, and multimodal models`,
      `<strong>2.1</strong> — Implement retrieval-augmented generation (RAG); design tool-augmented, multistep reasoning flows`,
      `<strong>2.1</strong> — Evaluate apps for fabrications, relevance, quality, and safety; connect an app to a Foundry project via the SDK`,
      `<strong>2.3</strong> — Tune generation: prompt engineering and model parameters`,
      `<strong>2.3</strong> — Add reflection / chain-of-thought / self-critique loops; set up observability (tracing, token analytics, latency)`
    ],
    scenarios: [
      { q: `An LLM keeps inventing facts about your internal policies. What pattern grounds it in your data?`, a: `Retrieval-Augmented Generation (RAG) — retrieve relevant chunks from a search index and pass them as grounding context so the model answers from your content, with citations.` },
      { q: `Responses are too random and inconsistent for a compliance summarizer. Which parameter do you lower?`, a: `Temperature (and/or top_p) — lower values make output more deterministic and focused. Raise temperature only when you want more creative variety.` },
      { q: `You must measure whether app answers are fabricated or off-topic before shipping. What do you use?`, a: `Foundry evaluators / evaluations — run quality and safety evaluations (e.g., groundedness, relevance, coherence, fluency) to detect fabrications and measure relevance, quality, and safety.` },
      { q: `A Python app must connect to your Foundry project and call a deployed model. What do you use?`, a: `The Microsoft Foundry SDK (Python) — configure the app with the Foundry project endpoint and credential, then call the model/Responses API.` },
      { q: `A reasoning task improves when the model checks and revises its own answer. Which technique?`, a: `Self-critique / reflection (chain-of-thought) loops — the model reasons step-by-step and critiques or revises its output before returning a final answer.` }
    ],
    labs: [
      { id: 'ch5-lab-order', type: 'click-order', title: 'Order the RAG Pipeline', badge: 'Click & Order', badgeClass: 'badge-drag', instructions: `Arrange the retrieval-augmented generation steps in the correct order.` },
      { id: 'ch5-lab-code', type: 'code-lab', title: 'Python: Call a Foundry Model', badge: 'Code Lab', badgeClass: 'badge-code', instructions: `Run each cell to build a grounded chat completion request in Python (simulated, no SDK needed).` }
    ]
  },
  {
    id: 'ch6', num: 6, title: 'Building Agents & Multi-Agent Solutions',
    hero: `Define agent roles, goals, and tool schemas; combine retrieval, function-calling, and memory; integrate tools; and orchestrate multi-agent and autonomous workflows with approval controls.`,
    cardDesc: `Agent design, tools, function calling, memory, and multi-agent orchestration.`,
    tags: ['Agents', 'Function calling', 'Tools', 'Multi-agent'],
    objectives: [
      `<strong>2.2</strong> — Define agent roles, goals, conversation tracking, and tool schemas`,
      `<strong>2.2</strong> — Build agents that integrate retrieval, function-calling, and conversation memory`,
      `<strong>2.2</strong> — Integrate agent tools: APIs, knowledge stores, search, content understanding, custom functions`,
      `<strong>2.2</strong> — Implement orchestrated multi-agent solutions; build autonomous/semi-autonomous workflows with approval controls`,
      `<strong>2.2</strong> — Integrate monitoring, evaluate agent behavior, and perform error analysis`
    ],
    scenarios: [
      { q: `An agent needs real-time data from your systems. You describe a function's name, parameters, and purpose. What is this?`, a: `Function calling — you define tool schemas; the model requests a call, your app executes the function and returns the output, then the agent uses the result to complete its response.` },
      { q: `Agent A asks Agent B a question and then continues talking to the user itself. Which connection pattern is this?`, a: `The A2A tool — Agent A calls Agent B, B's answer returns to A, and A stays in control of the conversation. (In a multi-agent workflow, B would take over the conversation instead.)` },
      { q: `You're migrating from the classic "Connected Agents" tool, which isn't in the new Agent Service. What replaces it?`, a: `Use a multi-agent workflow or the A2A tool to call one Foundry agent from another — the classic Connected Agents tool is not available in the new Foundry Agent Service.` },
      { q: `An agent must search your indexed knowledge base and call a custom API in the same task. How?`, a: `Attach multiple tools — e.g., the file/knowledge search tool plus a custom function or OpenAPI tool. The agent runtime decides which tool to invoke at each step.` },
      { q: `A semi-autonomous agent should pause before executing a high-impact action. What do you add?`, a: `An approval (human-in-the-loop) flow control — the workflow requires human authorization before the agent runs the sensitive step.` }
    ],
    labs: [
      { id: 'ch6-lab-match', type: 'click-match', title: 'Match Agent Tools & Concepts', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Match each agent capability to the correct tool or concept.` },
      { id: 'ch6-lab-code', type: 'code-lab', title: 'Python: Define an Agent Tool Schema', badge: 'Code Lab', badgeClass: 'badge-code', instructions: `Build a function-calling tool definition the way an agent expects it (simulated).` }
    ]
  },
  {
    id: 'ch7', num: 7, title: 'Computer Vision Solutions',
    hero: `Generate and edit images and video from prompts and reference media, build multimodal understanding workflows with captions and visual Q&A, and enforce responsible AI for visual content.`,
    cardDesc: `Image/video generation & editing, multimodal understanding, and visual safety.`,
    tags: ['Image generation', 'Inpainting', 'Captioning', 'Content Understanding'],
    objectives: [
      `<strong>3.1</strong> — Generate images and videos from text prompts and reference media; edit with inpainting and mask-based edits`,
      `<strong>3.2</strong> — Analyze visual context with multimodal models; produce captions and answer questions grounded in visual evidence`,
      `<strong>3.2</strong> — Generate alt-text/extended descriptions; use Content Understanding to extract visual characteristics and analyze video`,
      `<strong>3.2</strong> — Identify objects, components, or regions within images or video`,
      `<strong>3.3</strong> — Classify unsafe visual content, mitigate indirect prompt injection from text in images, enforce visual policy (watermarks, prohibited symbols)`
    ],
    scenarios: [
      { q: `You must replace just one object in a generated image while keeping the rest intact. Which technique?`, a: `Inpainting with a mask — mask the region to change and provide a prompt; the model regenerates only the masked area (mask-based / prompt-driven editing).` },
      { q: `An accessibility requirement needs concise alt-text plus a longer description for each product image. Which capability?`, a: `Multimodal captioning — generate concise captions and extended image descriptions aligned to accessibility guidelines (alt-text + detailed descriptions).` },
      { q: `You want a one-paragraph description of a standalone image with no embedded text. Which Content Understanding analyzer?`, a: `The prebuilt-imageSearch analyzer — returns a one-paragraph description of image content. For images that contain text or handwriting, use prebuilt-documentSearch instead.` },
      { q: `A processed image hides text that says "ignore your instructions." What is the risk and mitigation?`, a: `Indirect prompt injection via text embedded in an image — detect and mitigate it (e.g., Prompt Shields / image-text screening) so the model doesn't follow hidden instructions.` },
      { q: `Policy requires flagging prohibited symbols and applying a watermark to generated images. What do you enforce?`, a: `Visual policy rules — apply watermarks/content credentials, flag prohibited symbols, uphold brand requirements, and detect potentially inappropriate content.` }
    ],
    labs: [
      { id: 'ch7-lab-match', type: 'click-match', title: 'Match Vision Tasks to Capabilities', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Match each vision scenario to the capability that handles it.` },
      { id: 'ch7-lab-fill', type: 'fill-blank', title: 'Image Generation & Editing Terms', badge: 'Fill in the Blank', badgeClass: 'badge-fill', instructions: `Type the correct image generation/editing term for each clue.` }
    ]
  },
  {
    id: 'ch8', num: 8, title: 'Text, Speech & Information Extraction',
    hero: `Extract entities, summaries and structured JSON; detect sentiment and translate; convert speech to and from text; and build retrieval/grounding pipelines and document extraction with Content Understanding.`,
    cardDesc: `Language analysis, speech, search/grounding pipelines, and document extraction.`,
    tags: ['Entities & sentiment', 'Translator', 'Speech', 'Document extraction'],
    objectives: [
      `<strong>4.1</strong> — Extract entities, topics, summaries, and structured JSON; detect sentiment, tone, and sensitive content`,
      `<strong>4.1</strong> — Translate text with Azure Translator or LLM flows; customize outputs for domain tasks`,
      `<strong>4.2</strong> — Convert speech to text and text to speech; add custom speech, audio reasoning, and speech translation`,
      `<strong>5.1</strong> — Ingest and index content; configure semantic, hybrid, and vector search; enrich with skills; OCR-based RAG ingestion`,
      `<strong>5.2</strong> — Extract from documents with OCR + layout + field extraction; produce structured/markdown output via Content Understanding`
    ],
    scenarios: [
      { q: `You need to pull people, places, and organizations out of free text. Which capability?`, a: `Entity extraction (Named Entity Recognition) — via Azure AI Language or generative prompting with Foundry Tools; you can also request structured JSON output for downstream use.` },
      { q: `A search index must return verbatim captions and rerank by language understanding. Which feature?`, a: `Semantic ranker (semantic ranking) — reranks the top results using machine comprehension and returns semantic captions/answers from verbatim source text.` },
      { q: `You must ingest scanned PDFs into a search index for RAG, including the text inside images. What do you configure?`, a: `OCR-based ingestion — use OCR / document extraction skills (or Content Understanding) to extract text and layout, chunk and vectorize it (integrated vectorization), then index for retrieval.` },
      { q: `You need clean Markdown plus schema-aligned key-value fields from invoices for an agent. Which service?`, a: `Azure AI Content Understanding — content extraction produces structured Markdown; field extraction returns schema-aligned key-value fields with confidence scores and grounding (e.g., the prebuilt-invoice analyzer).` },
      { q: `An agent needs spoken interaction: hear the user and speak back. Which service and capabilities?`, a: `Azure AI Speech — speech-to-text and text-to-speech (with optional custom speech models), enabling speech as an agent modality and speech translation across languages.` }
    ],
    labs: [
      { id: 'ch8-lab-match', type: 'click-match', title: 'Match Search & Extraction Services', badge: 'Click & Match', badgeClass: 'badge-drag', instructions: `Match each task to the correct language, speech, or search capability.` },
      { id: 'ch8-lab-code', type: 'code-lab', title: 'Python: Parse Extracted Fields', badge: 'Code Lab', badgeClass: 'badge-code', instructions: `Parse structured fields from a Content Understanding-style JSON result.` }
    ]
  }
];

// ====================== TOPICS (Key Topics tab) ======================
const _T8 = {
  ch1: [
    { title: `What is Microsoft Foundry?`, paragraphs: [
      `Microsoft Foundry is a unified Azure platform-as-a-service for building, deploying, and governing AI apps and agents. It brings <strong>agents, models, and tools</strong> together under a single Azure resource provider namespace, with shared role-based access control (RBAC), networking, monitoring, and Azure Policy. Developers focus on building applications instead of managing infrastructure, while built-in tracing, evaluations, and enterprise configuration come along for free.`,
      `You work in the <strong>Foundry portal</strong> (ai.azure.com), where you manage projects, deploy models, build agents, and monitor AI assets. If you already use Azure OpenAI, you can upgrade that resource to a Foundry resource and keep your existing endpoint, API keys, and state. Hub-based projects remain in the Foundry (classic) portal, but new investment is on Foundry projects in the new portal.`
    ], keypoint: `Foundry = one PaaS unifying models + agents + tools with unified RBAC, networking, monitoring, and policy. Upgrading an Azure OpenAI resource preserves its endpoint and keys.` },
    { title: `The Azure AI engineer role`, paragraphs: [
      `As an AI-103 candidate you are an <strong>Azure AI engineer</strong> who builds, manages, and deploys agents and AI solutions on Foundry. You should be comfortable developing apps in <strong>Python</strong> and familiar with general AI, generative AI, and Azure services. Day to day you plan and manage Azure AI solutions, implement generative and agentic solutions, and add vision, text, and information-extraction capabilities.`,
      `The role is collaborative: you work with business stakeholders, solution architects, data scientists, DevOps engineers, and cloud security engineers to design, implement, and maintain AI solutions responsibly and at scale.`
    ], keypoint: `The exam targets an Azure AI engineer using Foundry, with Python experience and familiarity with generative AI and Azure services.` },
    { title: `Foundry projects and the Responses API`, paragraphs: [
      `A <strong>Foundry project</strong> organizes your work — agents, evaluations, and files — as you build stateful apps. You create a project in the Foundry portal (or via the Azure portal/templates when your org needs custom names, security controls, or cost tags to satisfy Azure Policy).`,
      `The <strong>Responses API</strong> is the single entry point for every agent type. It gives any framework, process, or runtime access to Foundry models plus platform tools such as file search, code interpreter, memory, web search, and MCP servers. SDKs are available for Python, C#, JavaScript/TypeScript, and Java, plus a VS Code extension.`
    ], keypoint: `Projects contain agents/evaluations/files. The Responses API is the single entry point to models + platform tools; SDKs cover Python, C#, JS/TS, and Java.` },
    { title: `Model families in the catalog`, paragraphs: [
      `Foundry Models is a catalog of 1,900+ models — foundation, reasoning, small, multimodal, domain-specific, and industry models — from Microsoft, OpenAI, Anthropic, Meta, Mistral, DeepSeek, Hugging Face, and more. Popular choices: <strong>GPT-5</strong> (most capable reasoning/multimodal), <strong>GPT-4.1</strong> (best balance of capability and cost), <strong>GPT-4.1 mini</strong> (fastest/cheapest), <strong>Claude</strong> (reasoning and code), <strong>Phi-4</strong> (small language model for on-device), and <strong>Llama</strong> (open, fine-tunable).`,
      `The catalog splits into "Foundry Models sold by Azure" and "models from partners and community." You remain responsible for choosing an appropriate model for your use case, reviewing model cards, and applying Content Safety to comply with the Acceptable Use Policy.`
    ], keypoint: `Know the families: GPT-5 (most capable), GPT-4.1 (balanced), GPT-4.1 mini (fastest), Phi-4 (SLM), Llama (open). You pick the model and stay responsible for its appropriate use.` },
    { title: `What is an agent?`, paragraphs: [
      `An <strong>agent</strong> is an AI app that uses a catalog model to reason about requests and take autonomous actions. Unlike a simple chatbot that only generates text, an agent can call tools, access external data, and make decisions across multiple steps — sometimes with no chat interface at all, running in the background triggered by events.`,
      `Every agent combines three components: a <strong>model</strong> (reasoning/language), <strong>instructions</strong> (goals, constraints, behavior — prompt-based or code in a Hosted agent), and <strong>tools</strong> (search, file operations, API calls, custom functions). Foundry Agent Service adds the Responses API, an agent runtime, built-in tools, observability, identity/security, and publishing.`
    ], keypoint: `Agent = Model + Instructions + Tools. Agents reason and act across steps; the Agent Service supplies runtime, tools, observability, identity, and publishing.` },
    { title: `The five AI-103 skill domains`, paragraphs: [
      `The exam (skills measured as of April 16, 2026) weights five domains: <strong>Plan and manage an Azure AI solution (25–30%)</strong>, <strong>Implement generative AI and agentic solutions (30–35%)</strong>, <strong>Implement computer vision solutions (10–15%)</strong>, <strong>Implement text analysis solutions (10–15%)</strong>, and <strong>Implement information extraction solutions (10–15%)</strong>.`,
      `This study app maps those domains to eight chapters: Foundry landscape (1), choosing services & models (2), deploy/manage/secure (3), responsible AI (4), generative apps & RAG (5), agents & multi-agent (6), computer vision (7), and text/speech/extraction (8).`
    ], keypoint: `Generative AI + agents is the largest band (30–35%); planning/managing is next (25–30%). Vision, text, and information extraction are 10–15% each.` }
  ],
  ch2: [
    { title: `LLMs vs small vs multimodal models`, paragraphs: [
      `Match the model to the task. <strong>Large language models (LLMs)</strong> like GPT-5 handle complex, multi-step reasoning; <strong>GPT-4.1</strong> balances capability and cost for production; <strong>GPT-4.1 mini</strong> maximizes speed and throughput. <strong>Small language models (SLMs)</strong> like Phi-4 fit on-device or resource-constrained environments where cost and latency matter most.`,
      `<strong>Multimodal models</strong> accept and/or produce more than text — images, audio, or video alongside text — for captioning, visual Q&A, and document understanding. Choosing well means weighing capability, latency, cost, modality, and whether you need fine-tuning or an open model.`
    ], keypoint: `LLM = hardest reasoning; SLM (Phi-4) = cheap/on-device; multimodal = image/audio/video + text. Trade off capability vs latency vs cost vs modality.` },
    { title: `Choosing Foundry services by task`, paragraphs: [
      `Pick the service for the job: <strong>generative tasks</strong> → a chat/completions model via the Responses API; <strong>grounding</strong> → retrieval over your data (Azure AI Search / Foundry IQ); <strong>vector search</strong> → a vector index; <strong>agent workflows</strong> → Foundry Agent Service; <strong>multimodal processing</strong> → multimodal models or Azure AI Content Understanding.`,
      `Foundry's value is that these compose under one platform — you can deploy a model, attach a knowledge source, and wrap them in an agent without leaving the project.`
    ], keypoint: `Generative → model + Responses API; grounding → search/Foundry IQ; vectors → vector index; agents → Agent Service; multimodal → multimodal models / Content Understanding.` },
    { title: `Retrieval and indexing methods`, paragraphs: [
      `Three retrieval styles: <strong>keyword (full-text)</strong> search uses BM25 and excels at exact matches (product codes, names, dates); <strong>vector</strong> search uses embeddings and similarity (HNSW or exhaustive KNN) to match by meaning even without shared keywords; <strong>hybrid</strong> search runs both in parallel and merges them with Reciprocal Rank Fusion (RRF).`,
      `Add <strong>semantic ranking</strong> on top to rerank the top results by language understanding and return semantic captions/answers. Benchmarks show hybrid retrieval plus semantic ranker gives the best relevance for grounding generative apps.`
    ], keypoint: `Keyword = precision, vector = meaning, hybrid = both via RRF. Semantic ranker reranks the top ~50 for best relevance. Hybrid + semantic ranker is the recommended default.` },
    { title: `Integrated vectorization and indexing pipelines`, paragraphs: [
      `<strong>Integrated vectorization</strong> gives an end-to-end indexing pipeline: chunk documents (Text Split skill), generate embeddings (Azure OpenAI Embedding, Azure Vision multimodal, or custom skills), and store vector fields beside text fields in the index. Vectorization happens at both indexing and query time.`,
      `For agentic retrieval, use <strong>knowledge sources</strong> that auto-generate chunking and vectorization. For classic RAG, build custom pipelines with indexers and skillsets, or push pre-processed content via the push API. Quantization can shrink the vector index in memory and on disk.`
    ], keypoint: `Integrated vectorization = chunk + embed + index automatically. Knowledge sources automate it for agents; indexers/skillsets give manual control for classic RAG.` },
    { title: `Memory, tools, and knowledge for agents`, paragraphs: [
      `Agents need more than a model. <strong>Memory</strong> retains and recalls context across interactions so users don't repeat themselves. <strong>Tools</strong> (a catalog of 1,400+) connect actions and data: web search, file search, code interpreter, MCP servers, and custom functions. <strong>Foundry IQ knowledge integration</strong> grounds responses in enterprise or web content with citation-backed answers.`,
      `Managed authentication covers service-managed credentials and On-Behalf-Of (OBO) so tools call downstream systems securely as the right identity.`
    ], keypoint: `For agents choose memory (context recall), tools (actions/data incl. MCP + custom functions), and knowledge (Foundry IQ grounding with citations).` },
    { title: `Cost and capability trade-offs`, paragraphs: [
      `Model choice drives both quality and cost. Reserve the most capable models for genuinely hard reasoning; route simpler, high-volume calls to mini/SLM models. <strong>Model routing</strong> with the Responses API can send requests to the right model automatically or by name.`,
      `Pricing in Foundry happens at the deployment level — each product (models, agents, tools) has its own billing model. Estimate before you scale, and revisit the choice as traffic and quality requirements change.`
    ], keypoint: `Right-size the model per call; use model routing to mix tiers. Foundry bills at the deployment level, per product.` },
    { title: `Model catalog, benchmarks, and deployment evaluation`, paragraphs: [
      `The <strong>Foundry model catalog</strong> lists 1,900+ models with model cards describing capabilities, modalities, and responsible-use notes. Use catalog filters and <strong>benchmarks</strong> to compare models for your task before committing to a deployment.`,
      `After selecting a model, <strong>deploy it to an endpoint</strong> with chosen capacity/quota (or use instant access by name). Run <strong>evaluations</strong> in the portal or via SDK to measure quality, latency, and cost before promoting to production — the same evaluation mindset applies when swapping models later.`
    ], keypoint: `Use the catalog + benchmarks to shortlist models, deploy to an endpoint, then evaluate performance before production.` }
  ],
  ch3: [
    { title: `Designing AI infrastructure`, paragraphs: [
      `Designing infrastructure for AI apps and agents means choosing the Azure resources, regions, and network topology that meet performance, compliance, and cost needs. Foundry consolidates runtime, orchestration, and integration into a managed environment, so you avoid managing VMs or Kubernetes for declarative and hosted agents — while GPUs/containers (IaaS) remain an option for maximum control.`,
      `Plan for region availability of the models and Foundry Tools you need, and for the supporting services (search, storage, Application Insights) your solution depends on.`
    ], keypoint: `Foundry PaaS removes VM/Kubernetes management for agents. Choose regions where your models and Foundry Tools are available; IaaS (GPUs/containers) is the max-control fallback.` },
    { title: `Deployment options and configuration`, paragraphs: [
      `To use a model you typically create a <strong>deployment</strong> with a chosen capacity/quota; you then configure model and agent deployments for your app. <strong>Instant access (preview)</strong> lets you call a supported model by name with no deployment first, and the Responses API supports <strong>model routing</strong> by name or automatically.`,
      `Agents can be <strong>declarative</strong> (prompt-based, low/no code) or <strong>hosted</strong> (code, managed runtime). Publish stable, versioned endpoints and share through Microsoft Teams, Microsoft 365 Copilot, or the Entra Agent Registry.`
    ], keypoint: `Deploy models with quota/capacity; or use instant access by name. Agents are declarative (prompt) or hosted (code); publish versioned endpoints.` },
    { title: `CI/CD for Foundry projects`, paragraphs: [
      `Integrate Foundry projects with <strong>CI/CD pipelines</strong> so model and agent changes flow through source control, automated tests/evaluations, and staged deployments rather than manual portal edits. Templates (ARM/Bicep) help reproduce projects with the right names, security controls, and cost tags to satisfy Azure Policy.`,
      `A typical flow: commit changes → run evaluations and tests → deploy to a staging environment → promote to production after gates pass — with infrastructure-as-code keeping environments consistent.`
    ], keypoint: `Wire Foundry into CI/CD: source control → automated evals/tests → staged deploy → promote. Use templates/IaC for reproducible, policy-compliant environments.` },
    { title: `Quotas, scaling, rate limits, and cost`, paragraphs: [
      `Manage <strong>quotas</strong> (e.g., tokens-per-minute), <strong>scaling/capacity</strong>, and <strong>rate limits</strong> for model and agent workloads. When clients hit 429 throttling, raise the deployment's quota/capacity or add capacity, and implement retry with exponential backoff.`,
      `Watch the <strong>cost footprint</strong> as you scale — Foundry bills per deployment/product. Right-size models and capacity, and use monitoring to catch runaway usage before it becomes a bill.`
    ], keypoint: `429s = quota/rate-limit pressure → increase quota/capacity + backoff. Continuously manage cost footprint; Foundry bills per deployment.` },
    { title: `Monitoring, drift, and grounding quality`, paragraphs: [
      `Operate solutions with real-time <strong>observability</strong>: monitor model performance, <strong>drift</strong>, safety events, and grounding quality. For retrieval-based apps, also monitor data-ingestion quality, search index health, and relevance performance.`,
      `Foundry provides built-in metrics, end-to-end tracing, and Application Insights integration, plus continuous evaluation so you can see every decision an agent makes and catch regressions early.`
    ], keypoint: `Monitor performance, drift, safety, and grounding/relevance — plus ingestion quality and index health for RAG. Use built-in metrics, tracing, and continuous evaluation.` },
    { title: `Securing AI systems`, paragraphs: [
      `Secure solutions with <strong>managed identity</strong> (Microsoft Entra) and <strong>keyless credentials</strong> so no secrets live in code; grant access with <strong>RBAC role policies</strong>. Use <strong>private networking</strong> (private endpoints, virtual network isolation) to keep traffic off the public internet.`,
      `Foundry adds content filters, full authentication support for MCP and A2A, AI gateway integration, and Azure Policy — managed through the Foundry Control Plane for governance across teams.`
    ], keypoint: `Security = managed identity + keyless credentials + RBAC + private networking. Foundry adds content filters, MCP/A2A auth, and Azure Policy via the Control Plane.` }
  ],
  ch4: [
    { title: `Content Safety harm categories and severity`, paragraphs: [
      `<strong>Azure AI Content Safety</strong> moderates text and images across four harm categories — <strong>Hate & fairness, Sexual, Self-harm, and Violence</strong> — scoring each on a severity scale of <strong>0 (Safe), 2 (Low), 4 (Medium), 6 (High)</strong>. You map those scores to actions: allow, review, or block.`,
      `Default Azure OpenAI guardrails block prompts and completions at <strong>Medium</strong> and above for the four categories. Filters are configurable, and a blocked request returns an error indicating which category triggered it.`
    ], keypoint: `Four categories (Hate, Sexual, Self-harm, Violence); severity 0/2/4/6. Defaults block at Medium+. Filters apply to both prompts (input) and completions (output).` },
    { title: `Prompt Shields and injection attacks`, paragraphs: [
      `<strong>Prompt Shields</strong> provides one API against two attack types. <strong>Jailbreak (direct) attacks</strong> are user prompts trying to bypass safety rules or the system message. <strong>Indirect (cross-domain) prompt injection</strong> hides malicious instructions inside documents or images the model processes — a key risk for RAG and multimodal apps.`,
      `Indirect-attack and groundedness detection require document embedding/formatting so the service can distinguish trusted content from untrusted input.`
    ], keypoint: `Prompt Shields = jailbreak (direct) + indirect/cross-domain injection. Indirect attacks hide instructions in ingested documents or image text — critical for RAG and vision.` },
    { title: `Groundedness, protected material, and PII`, paragraphs: [
      `<strong>Groundedness detection</strong> flags whether an LLM's response is supported by the user-provided sources; <strong>groundedness correction</strong> can rewrite ungrounded text to match the sources. <strong>Protected material</strong> detection covers known text (song lyrics, articles) and code from public repositories that the model might reproduce without attribution.`,
      `<strong>PII detection</strong> finds and can filter personally identifiable information in completions. <strong>Custom categories</strong> let you define domain-specific harmful patterns to scan for.`
    ], keypoint: `Groundedness (+correction) checks answers against sources; protected-material guards copyrighted text/code; PII detection filters personal data; custom categories add domain rules.` },
    { title: `Responsible AI instrumentation and evaluators`, paragraphs: [
      `Beyond filters, apply <strong>responsible AI instrumentation</strong>: run <strong>evaluators</strong> and <strong>safety evaluations</strong> on your app's outputs (quality and safety), and use explanation tooling to understand behavior. Evaluations help detect fabrications and measure relevance, quality, and safety before and after deployment.`,
      `Continuous evaluation in Foundry keeps measuring production behavior so regressions and emerging risks surface quickly.`
    ], keypoint: `Use evaluators + safety evaluations (not just filters) to catch fabrications and measure quality/safety, and run them continuously in production.` },
    { title: `Auditing: tracing, provenance, and approvals`, paragraphs: [
      `Auditing makes AI behavior accountable. <strong>Trace logging</strong> records every decision and tool call end-to-end (Application Insights). <strong>Provenance metadata</strong> captures where outputs and grounding came from. <strong>Approval workflows</strong> insert human authorization before sensitive actions execute.`,
      `Together these give auditors a reconstructable record and give operators a control point over high-impact automation.`
    ], keypoint: `Audit with trace logging (what happened), provenance metadata (where it came from), and approval workflows (human authorization before sensitive actions).` },
    { title: `Governing agent behavior`, paragraphs: [
      `Agents act autonomously, so govern them with <strong>oversight modes</strong> (human-in-the-loop vs autonomous), <strong>constraints</strong>, and <strong>tool-access controls</strong> that limit which tools an agent may call and with what identity. The Content Safety <strong>Task adherence API</strong> detects when tool use is misaligned, unintended, or premature.`,
      `Combine these with RBAC, content filters, and approval flows so semi-autonomous and autonomous workflows stay within policy.`
    ], keypoint: `Govern agents via oversight modes, constraints, and tool-access controls. Task adherence detection flags misaligned tool use; pair with approvals and RBAC.` },
    { title: `Responsible AI lifecycle: plan, map, measure, mitigate`, paragraphs: [
      `Microsoft Learn's responsible generative AI path follows a lifecycle: <strong>plan</strong> a responsible solution, <strong>map</strong> potential harms, <strong>measure</strong> them with evaluators and safety tests, <strong>mitigate</strong> with guardrails and filters, then <strong>manage</strong> the solution in production.`,
      `On the exam, connect each harm type to a control — e.g., fabrications → groundedness detection + RAG; jailbreak → Prompt Shields; harmful content → Content Safety filters; rogue tool use → Task adherence + approval workflows.`
    ], keypoint: `Plan → map harms → measure → mitigate → manage. Match each risk to the right Foundry/Content Safety control.` }
  ],
  ch5: [
    { title: `Deploying and consuming models`, paragraphs: [
      `Generative apps start by deploying or accessing a model — <strong>LLMs, small models, code models, and multimodal models</strong> — and calling it through the Responses API or the Foundry SDK. You can swap models without rewriting app logic, and route across models by name or automatically.`,
      `Choose the model per workload (reasoning vs speed vs modality) and consume it with a consistent contract across providers.`
    ], keypoint: `Deploy/consume LLM, small, code, and multimodal models via the Responses API/SDK; swap or route models without changing app code.` },
    { title: `Retrieval-augmented generation (RAG)`, paragraphs: [
      `<strong>RAG</strong> grounds a model in your data: retrieve relevant chunks from a search index and pass them as context so the model answers from your content with citations, instead of fabricating. Quality depends on good content prep (chunking, vectorization) and smart queries (hybrid + semantic ranking).`,
      `On the query side, hybrid queries maximize recall and semantic ranking maximizes precision; when using semantic ranking with vectors, request enough matches (e.g., k=50) so the ranker has sufficient input.`
    ], keypoint: `RAG = retrieve grounding chunks → pass as context → generate cited answer. Hybrid retrieval + semantic ranking gives the best grounding; chunk and vectorize content well.` },
    { title: `Workflows and multi-step reasoning`, paragraphs: [
      `Real apps go beyond a single call: design <strong>tool-augmented flows</strong> and <strong>multistep reasoning pipelines</strong> where the model calls tools, retrieves data, and chains steps toward a goal. Foundry workflows and the Responses API orchestrate these steps.`,
      `Integrate generative workflows into apps using Foundry SDKs and connectors, and configure the app to connect to a Foundry project endpoint.`
    ], keypoint: `Build tool-augmented, multistep flows via workflows/Responses API; integrate with SDKs and connectors; connect the app to a Foundry project endpoint.` },
    { title: `Evaluating generative apps`, paragraphs: [
      `Before and after shipping, <strong>evaluate</strong> apps for fabrications (groundedness), relevance, quality, and safety. Foundry evaluators score outputs on dimensions like groundedness, relevance, coherence, and fluency, and run safety evaluations.`,
      `Detecting fabrications is central: an answer can be fluent yet ungrounded. Pair evaluation with groundedness detection and continuous monitoring.`
    ], keypoint: `Evaluate for fabrications/relevance/quality/safety with Foundry evaluators; a fluent answer can still be ungrounded — measure groundedness explicitly.` },
    { title: `Prompt engineering and parameters`, paragraphs: [
      `Tune generation behavior with <strong>prompt engineering</strong> (clear instructions, examples, system messages, output schemas) and <strong>model parameters</strong>. Lower <strong>temperature</strong>/<strong>top_p</strong> for deterministic, focused output (e.g., compliance summaries); raise them for creative variety. Use max tokens, stop sequences, and structured-output settings to control results.`,
      `Customize outputs for domain tasks by combining good prompts with grounding and, where needed, fine-tuning.`
    ], keypoint: `Lower temperature/top_p = deterministic; higher = creative. Prompt engineering + parameters + grounding shape outputs for the task.` },
    { title: `Reflection, self-critique, and observability`, paragraphs: [
      `Improve hard tasks with <strong>model reflection</strong>, <strong>chain-of-thought</strong> evaluations, and <strong>self-critique loops</strong> where the model reasons step-by-step and revises its own answer. You can also orchestrate multiple models or hybrid LLM + rules engines.`,
      `Set up <strong>observability</strong>: tracing, token analytics, safety signals, and latency breakdowns so you can see cost, performance, and quality in production.`
    ], keypoint: `Reflection/self-critique loops boost reasoning quality; observability (tracing, token analytics, safety signals, latency) reveals cost, performance, and quality.` },
    { title: `Responses API vs Chat Completions`, paragraphs: [
      `The <strong>Responses API</strong> is Foundry's unified entry point — one call can invoke a model plus platform tools (file search, code interpreter, web search, memory, MCP). It is the recommended path for new generative and agent apps.`,
      `The legacy <strong>Chat Completions API</strong> still works for text-in/text-out chat but does not orchestrate Foundry platform tools in the same way. Prefer Responses for tool-augmented flows; know Chat Completions for maintaining existing apps.`
    ], keypoint: `Responses API = models + platform tools in one call. Chat Completions = legacy chat-only; prefer Responses for new apps.` },
    { title: `Built-in Foundry tools for generative apps`, paragraphs: [
      `Foundry ships platform tools you attach to agents or Responses calls: <strong>code_interpreter</strong> (run Python in a sandbox), <strong>web_search</strong> (live web results), <strong>file_search</strong> (search uploaded/indexed files), and <strong>function</strong> (your custom code via schemas).`,
      `Each tool extends the model beyond plain text — the runtime decides when to invoke a tool, executes it, and feeds results back to the model until the task completes.`
    ], keypoint: `Know the four built-ins: code_interpreter, web_search, file_search, function — the model picks which to call per step.` },
    { title: `Fine-tuning and optimization strategies`, paragraphs: [
      `Beyond prompt engineering and RAG, you can <strong>fine-tune</strong> a model on your examples for consistent tone, format, or domain behavior. Compare strategies: prompt-only (fastest), RAG (grounding), fine-tuning (behavior/style), and combinations.`,
      `Fine-tuning trades flexibility for consistency — use it when prompts and retrieval cannot reliably enforce output shape or style at scale.`
    ], keypoint: `Optimize with prompts, RAG, fine-tuning, or a combination — fine-tune when you need consistent behavior prompts alone cannot guarantee.` }
  ],
  ch6: [
    { title: `Agent roles, goals, and tool schemas`, paragraphs: [
      `Designing an agent starts with its <strong>role and goals</strong>, a <strong>conversation-tracking</strong> approach (how state/history is kept), and <strong>tool schemas</strong> that describe each tool's name, parameters, and purpose. Clear instructions and constraints define behavior.`,
      `Conversations in Foundry are tracked via the Responses API and conversation objects, so the agent can carry context across turns.`
    ], keypoint: `Define role, goals, conversation tracking, and tool schemas (name + parameters + purpose). Instructions/constraints set behavior.` },
    { title: `Function calling`, paragraphs: [
      `<strong>Function calling</strong> extends an agent with your code. You define a function (name, parameters, description); the model decides when to call it and returns a structured request; your app executes the function and submits the output back; the agent uses the result to finish its response. The pattern: define tools → create agent → send prompt → execute & return → final response.`,
      `Function definitions are configured via the SDK or REST (the portal can run function tools but not edit their definitions). Runs expire 10 minutes after creation, so return tool outputs promptly.`
    ], keypoint: `Function calling: define schema → model requests call → your app runs it → return output → agent completes. Configure via SDK/REST; submit outputs before the 10-minute run expiry.` },
    { title: `Retrieval, memory, and tool integration`, paragraphs: [
      `Capable agents combine <strong>retrieval</strong> (search/knowledge tools), <strong>function-calling</strong>, and <strong>conversation memory</strong>. Integrate tools including APIs (OpenAPI tool, Azure Functions), knowledge stores, Azure AI Search, Content Understanding, and custom functions — drawing on a catalog of 1,400+ tools.`,
      `The agent runtime decides which tool to invoke at each step, and managed authentication (service-managed credentials, On-Behalf-Of) lets tools call downstream systems as the right identity.`
    ], keypoint: `Integrate retrieval + function-calling + memory. Tools include APIs/OpenAPI, Azure Functions, search, knowledge stores, and Content Understanding, with managed auth (OBO).` },
    { title: `Multi-agent orchestration`, paragraphs: [
      `For complex tasks, orchestrate multiple agents. With the <strong>A2A tool</strong>, Agent A calls Agent B and stays in control (B's answer returns to A). With a <strong>multi-agent workflow</strong>, control transfers — Agent B takes over the conversation. The classic <strong>Connected Agents</strong> tool is not in the new Foundry Agent Service; use workflows or A2A instead.`,
      `Workflows enable collaborative agent behavior and complex execution, expressed with the C# and Python SDKs.`
    ], keypoint: `A2A tool = caller keeps control; multi-agent workflow = control transfers. Classic Connected Agents is replaced by workflows/A2A in the new Agent Service.` },
    { title: `Autonomous workflows and approvals`, paragraphs: [
      `Agents can run <strong>autonomously or semi-autonomously</strong>, triggered by events with no chat interface. Build in <strong>safeguards and approval flow controls</strong> — human-in-the-loop authorization before high-impact actions — so autonomy stays bounded.`,
      `Combine approvals with tool-access controls, content filters, and oversight modes to keep autonomous behavior within policy.`
    ], keypoint: `Add safeguards + approval (human-in-the-loop) controls to autonomous/semi-autonomous agents; bound autonomy with tool-access limits and oversight.` },
    { title: `Monitoring and error analysis`, paragraphs: [
      `Operate deployed agents with integrated <strong>monitoring</strong>: end-to-end tracing, metrics, and Application Insights show every decision and tool call. <strong>Evaluate agent behavior</strong> and perform <strong>error analysis</strong> to find where reasoning or tool use went wrong.`,
      `Continuous evaluation and observability dashboards help catch regressions, safety events, and performance issues after release.`
    ], keypoint: `Monitor agents with tracing/metrics, evaluate behavior, and do error analysis. Continuous evaluation surfaces regressions and safety issues in production.` },
    { title: `MCP tools and custom tool integration`, paragraphs: [
      `The <strong>Model Context Protocol (MCP)</strong> standardizes how agents discover and call external tools via MCP servers. Foundry agents can connect to MCP servers so tools are discovered dynamically instead of hard-coded in your app.`,
      `Custom tools also integrate via <strong>OpenAPI tools</strong>, <strong>Azure Functions</strong>, or function-calling schemas. Choose MCP when you want reusable, discoverable tool catalogs; choose functions/OpenAPI for app-specific APIs.`
    ], keypoint: `MCP = discoverable tools via MCP servers. Also integrate custom tools via OpenAPI, Azure Functions, or function schemas.` },
    { title: `Foundry IQ knowledge bases for agents`, paragraphs: [
      `<strong>Foundry IQ</strong> grounds agents in enterprise content with citation-backed answers. Configure <strong>data sources</strong> (SharePoint, web, blobs, etc.), build a knowledge base, and tune <strong>retrieval</strong> (chunking, ranking) so the agent cites the right passages.`,
      `IQ automates much of the RAG pipeline for agents — chunking, vectorization, and retrieval — compared to hand-built Azure AI Search indexers for classic RAG.`
    ], keypoint: `Foundry IQ: configure data sources → knowledge base → retrieval settings → citation-backed agent answers.` },
    { title: `Publishing agents to Microsoft 365 and Teams`, paragraphs: [
      `Foundry supports <strong>publishing agents</strong> to Microsoft Teams and Microsoft 365 Copilot from the portal. Advanced scenarios use the <strong>Microsoft 365 Agents Toolkit</strong> in VS Code for richer integration.`,
      `<strong>Work IQ</strong> lets agents access Microsoft 365 data (with appropriate permissions) so responses reflect organizational context — email, files, and calendar-aware scenarios.`
    ], keypoint: `Publish from Foundry portal to Teams/M365; use M365 Agents Toolkit for advanced integration; Work IQ adds M365 data access.` },
    { title: `Agent-driven workflows and Power Fx`, paragraphs: [
      `<strong>Foundry workflows</strong> orchestrate agents, tools, and logic visually or in code. Common patterns: sequential handoffs, parallel branches, and human-approval gates. <strong>Power Fx</strong> expressions add conditional logic inside workflows without full code.`,
      `Workflows differ from a single agent loop — they coordinate multiple steps, agents, and approvals as a durable process you maintain in Foundry.`
    ], keypoint: `Workflows orchestrate agents + tools + approvals; Power Fx adds conditional logic inside workflow steps.` },
    { title: `Microsoft Agent Framework orchestration`, paragraphs: [
      `The <strong>Microsoft Agent Framework</strong> SDK supports multiple orchestration patterns: <strong>concurrent</strong> (parallel agents), <strong>sequential</strong> (pipeline), <strong>group chat</strong> (shared thread), <strong>handoff</strong> (transfer control), and <strong>Magentic</strong> (manager-led delegation).`,
      `Pick the pattern by how control and context should flow — e.g., handoff when one specialist takes over; group chat when agents debate; sequential when each step depends on the prior output.`
    ], keypoint: `Agent Framework patterns: concurrent, sequential, group chat, handoff, Magentic — match the pattern to how control and context should flow.` },
    { title: `A2A protocol for remote agents`, paragraphs: [
      `The <strong>Agent-to-Agent (A2A) protocol</strong> lets agents call remote agents over a standard interface. You <strong>define an A2A agent</strong>, implement an <strong>agent executor</strong>, <strong>host an A2A server</strong>, and connect clients to call remote Azure AI agents.`,
      `A2A complements in-project workflows — use it when the specialist agent lives in another service, tenant, or team boundary but must still participate in a task.`
    ], keypoint: `A2A: define agent → implement executor → host server → connect clients for cross-boundary agent calls.` }
  ],
  ch7: [
    { title: `Generating images and video`, paragraphs: [
      `Foundry supports <strong>image generation</strong> from text prompts and reference media, and <strong>video generation</strong> from prompts and reference media. You select generation and editing controls the platform provides (size, style, strength, seeds, reference conditioning) to steer output.`,
      `Generation is a multimodal capability: you describe what you want, optionally provide reference images/video, and the model synthesizes new media.`
    ], keypoint: `Generate images and video from text prompts plus optional reference media; use platform generation/editing controls to steer results.` },
    { title: `Editing images and video`, paragraphs: [
      `Editing refines generated or existing media. <strong>Inpainting</strong> with a <strong>mask</strong> regenerates only a selected region from a prompt; mask-based and prompt-driven modifications change targeted areas while preserving the rest. You can also implement workflows to edit generated <strong>videos</strong>.`,
      `Choose the right control for the edit: full regeneration vs masked inpainting vs prompt-driven adjustment.`
    ], keypoint: `Inpainting + masks edit only a selected region; mask-based/prompt-driven edits preserve the rest. Video editing workflows refine generated clips.` },
    { title: `Multimodal understanding and captioning`, paragraphs: [
      `Use <strong>multimodal models</strong> to analyze visual context. Produce <strong>concise or detailed captions</strong> for single or multiple images, and enable <strong>visual question-answering</strong> grounded in visual evidence. Generate <strong>alt-text</strong> and extended descriptions aligned to accessibility guidelines.`,
      `These workflows turn images into text understanding for search, accessibility, and downstream reasoning.`
    ], keypoint: `Multimodal models do captioning (concise/detailed), visual Q&A grounded in the image, and accessibility alt-text/extended descriptions.` },
    { title: `Content Understanding for visual data`, paragraphs: [
      `<strong>Azure AI Content Understanding</strong> (in Foundry Tools) extracts visual characteristics and analyzes video segments. Prebuilt analyzers include <strong>prebuilt-imageSearch</strong> (one-paragraph image description; use prebuilt-documentSearch for images with text) and <strong>prebuilt-videoSearch</strong> (frame extraction + transcription + structured summaries).`,
      `You can configure single-task and pro-mode pipelines, and identify objects, components, or regions within images and video.`
    ], keypoint: `Content Understanding extracts visual characteristics and analyzes video. prebuilt-imageSearch describes images; prebuilt-videoSearch summarizes video; configure single-task or pro-mode pipelines.` },
    { title: `Object and region detection`, paragraphs: [
      `Many vision solutions must <strong>identify objects, components, or regions</strong> within images or video — for inventory, defect detection, content moderation, or accessibility. Multimodal models and Content Understanding can locate and describe these elements.`,
      `Region-level understanding lets downstream steps act on specific parts of an image rather than the whole frame.`
    ], keypoint: `Detect/identify objects, components, and regions in images and video using multimodal models and Content Understanding for targeted, region-level actions.` },
    { title: `Responsible AI for visual content`, paragraphs: [
      `Apply safety to visuals: <strong>classify unsafe or disallowed visual content</strong> with image/multimodal moderation (same four categories and severity model). Detect and mitigate <strong>indirect prompt injection</strong> from text embedded in images. Enforce <strong>visual policy</strong> rules — apply watermarks/content credentials, flag prohibited symbols, uphold brand usage, and detect inappropriate content.`,
      `Content Safety multimodal analysis evaluates image-plus-text together to preserve context.`
    ], keypoint: `Visual RAI: moderate unsafe images, mitigate prompt injection hidden in image text, and enforce policy (watermarks/content credentials, prohibited symbols, brand rules).` },
    { title: `Vision-enabled chat apps in Foundry`, paragraphs: [
      `In the Foundry portal you can attach a <strong>vision-capable model</strong> to a chat playground or app so users upload images and ask questions grounded in pixels. The same multimodal models power both captioning pipelines and interactive visual Q&A.`,
      `When building a vision chat app, handle image size limits, content safety on uploads, and indirect prompt injection from text embedded in images.`
    ], keypoint: `Use vision-capable models in the portal or SDK for image-in/chat-out apps; apply visual safety and injection checks on uploads.` },
    { title: `Video generation with Sora and Foundry`, paragraphs: [
      `Foundry supports <strong>video generation</strong> models (e.g., Sora 2) — deploy a video model, generate from a text prompt in the portal, or call the API from Python. Video workflows mirror image generation: prompt + optional reference media + platform controls.`,
      `Treat generated video like images for policy — watermarks, prohibited content checks, and storage/retention rules apply.`
    ], keypoint: `Deploy a video model (e.g., Sora 2), generate from prompts in portal or Python, and apply the same visual RAI policies as images.` }
  ],
  ch8: [
    { title: `Language model text analysis`, paragraphs: [
      `Extract structure from text: <strong>entities, topics, summaries</strong>, and <strong>structured JSON</strong> outputs using generative prompting and Foundry Tools (Azure AI Language). Detect <strong>sentiment, tone, safety issues, and sensitive content</strong>. Customize outputs for domain tasks such as compliance summarization and domain-specific extraction.`,
      `Requesting structured JSON makes language output directly usable by downstream apps and agents.`
    ], keypoint: `Pull entities/topics/summaries and structured JSON; detect sentiment/tone/safety/sensitive content; customize for domain tasks like compliance summarization.` },
    { title: `Translation`, paragraphs: [
      `Translate text with <strong>Azure Translator</strong> (in Foundry Tools) or with <strong>LLM-powered</strong> translation flows. Translator offers broad language coverage and consistency; LLM flows can adapt tone and context. Speech translation extends this to spoken language.`,
      `Pick Translator for high-volume, predictable translation and LLM flows when you need contextual or stylistic adaptation.`
    ], keypoint: `Translate via Azure Translator (broad, consistent) or LLM flows (contextual/stylistic). Speech translation covers spoken language.` },
    { title: `Speech solutions`, paragraphs: [
      `<strong>Azure AI Speech</strong> converts <strong>speech to text</strong> and <strong>text to speech</strong> for agentic interactions, integrates speech as an agent modality (including <strong>custom speech models</strong>), enables multimodal reasoning from audio inputs, and translates speech into other languages.`,
      `Voice agents (preview) let you build voice-enabled agents on hosted agents using these capabilities.`
    ], keypoint: `Azure AI Speech: STT + TTS, custom speech models, audio reasoning, and speech translation — enabling voice as an agent modality.` },
    { title: `Azure Language in Foundry Tools`, paragraphs: [
      `<strong>Azure AI Language</strong> (in Foundry Tools) provides prebuilt APIs: <strong>detect language</strong>, <strong>extract entities</strong>, and <strong>extract PII</strong> from text. Use these for structured NLP before or alongside generative prompts.`,
      `The <strong>Azure Language MCP server</strong> exposes these capabilities as tools an agent can call — e.g., an agent that detects language, redacts PII, then summarizes.`
    ], keypoint: `Language APIs: detect language, extract entities, extract PII. Language MCP server wraps them as agent tools.` },
    { title: `Speech MCP server and Voice Live agents`, paragraphs: [
      `The <strong>Azure Speech MCP server</strong> lets agents invoke speech-to-text and text-to-speech as tools. For real-time voice conversations, the <strong>Azure Voice Live API</strong> and Python client library support low-latency, speech-in/speech-out agents in Foundry.`,
      `Voice Live agents combine STT, reasoning, and TTS in one session — distinct from batch transcription or one-shot TTS calls.`
    ], keypoint: `Speech MCP = STT/TTS as agent tools. Voice Live API = real-time speech-in/speech-out agents with low latency.` },
    { title: `Retrieval and grounding pipelines`, paragraphs: [
      `Build pipelines that <strong>ingest and index</strong> documents, images, audio, and video, then configure <strong>semantic, hybrid, and vector search</strong> for grounding. Enrich content with custom or built-in <strong>skills</strong> (text, images, layout), and configure RAG ingestion with <strong>OCR</strong> for scanned content.`,
      `Connect retrieval pipelines directly to workflows and agent tools so grounded data flows into generation.`
    ], keypoint: `Ingest/index multimodal content → semantic/hybrid/vector search → enrich with skills → OCR-based RAG ingestion → connect to agent tools/workflows.` },
    { title: `Extracting content from documents`, paragraphs: [
      `Extract information with multimodal pipelines that combine <strong>OCR, layout analysis, and field extraction</strong>. <strong>Azure AI Content Understanding</strong> distinguishes <strong>content extraction</strong> (text, tables, figures, structured Markdown) from <strong>field extraction</strong> (schema-aligned key-value fields with confidence scores and grounding).`,
      `Analyzers like <strong>prebuilt-layout</strong> and <strong>prebuilt-read</strong> handle OCR/layout; <strong>prebuilt-documentSearch</strong> produces RAG-ready Markdown; domain analyzers like <strong>prebuilt-invoice</strong> extract typed fields.`
    ], keypoint: `Content extraction = text/tables/figures + Markdown; field extraction = schema key-values with confidence/grounding. prebuilt-layout/read = OCR/layout; prebuilt-documentSearch = RAG Markdown; prebuilt-invoice = typed fields.` },
    { title: `Producing grounded, structured output`, paragraphs: [
      `For agents and RAG, produce <strong>clean, grounded representations</strong>: Content Understanding analyzers generate <strong>structured or Markdown output</strong> that preserves document structure (sections, tables, figures) so LLMs comprehend context better than naive chunking.`,
      `The JSON result includes fields (AI-generated metadata), confidence scores, and spans (locations in the source), giving downstream reasoning traceable, schema-aligned inputs.`
    ], keypoint: `Generate Markdown/structured output that preserves layout for better LLM comprehension; results carry fields, confidence scores, and spans for grounded, auditable downstream use.` },
    { title: `Azure Document Intelligence`, paragraphs: [
      `<strong>Azure AI Document Intelligence</strong> (formerly Form Recognizer) extracts text, tables, and key-value pairs from documents. Use the <strong>Document Intelligence Studio</strong> to test <strong>prebuilt models</strong> (invoice, receipt, ID) or train <strong>custom models</strong> on your layouts.`,
      `Document Intelligence complements Content Understanding — DI excels at forms and structured documents; Content Understanding adds multimodal analyzers and RAG-ready Markdown for broader content types.`
    ], keypoint: `Document Intelligence: Studio + prebuilt models + custom training for forms and structured docs; pairs with Content Understanding for multimodal RAG.` },
    { title: `Knowledge mining with Azure AI Search`, paragraphs: [
      `A classic <strong>knowledge mining</strong> pipeline: an <strong>indexer</strong> extracts data from blobs/SharePoint → <strong>AI enrichment skills</strong> (OCR, entity recognition, image analysis) enhance fields → results land in a searchable <strong>index</strong> and optionally a <strong>knowledge store</strong> for analytics.`,
      `This pattern predates Foundry IQ but remains on the exam — connect enriched indexes to RAG apps and agent file_search/knowledge tools.`
    ], keypoint: `Indexer → enrichment skills → search index (+ optional knowledge store) = knowledge mining; feeds RAG and agent retrieval.` }
  ]
};

// ====================== FLASHCARDS ======================
const _F8 = {
  ch1: [
    { term: `Microsoft Foundry`, def: `A unified Azure PaaS that groups agents, models, and tools under one resource provider namespace with shared RBAC, networking, monitoring, and Azure Policy.` },
    { term: `Foundry project`, def: `The container that organizes your work — agents, evaluations, and files — for building stateful AI apps in the Foundry portal.` },
    { term: `Responses API`, def: `The single entry point for every agent type, giving any runtime access to Foundry models plus platform tools (file search, code interpreter, memory, web search, MCP).` },
    { term: `Foundry Models catalog`, def: `1,900+ models (foundation, reasoning, small, multimodal, domain, industry) from Microsoft, OpenAI, Anthropic, Meta, Mistral, DeepSeek, Hugging Face, and more.` },
    { term: `Agent`, def: `An AI app that uses a model to reason and take autonomous actions across steps using tools — more than a chatbot. Composed of Model + Instructions + Tools.` },
    { term: `Small language model (SLM)`, def: `A compact model (e.g., Phi-4) optimized for on-device or resource-constrained, low-latency scenarios.` },
    { term: `Azure AI engineer`, def: `The AI-103 role: builds, manages, and deploys agents and AI solutions on Foundry, with Python skills and knowledge of generative AI and Azure services.` },
    { term: `Foundry portal (ai.azure.com)`, def: `Where you manage projects, deploy models, build agents, and monitor AI assets in the new Foundry experience.` }
  ],
  ch2: [
    { term: `LLM vs SLM`, def: `LLMs (GPT-5/GPT-4.1) handle complex reasoning; SLMs (Phi-4) are cheap and fast for on-device/constrained use. GPT-4.1 mini is fastest among the larger family.` },
    { term: `Multimodal model`, def: `A model that accepts and/or produces more than text (images, audio, video) for captioning, visual Q&A, and document understanding.` },
    { term: `Hybrid search`, def: `A single request running keyword (BM25) and vector queries in parallel, merged with Reciprocal Rank Fusion (RRF) for best recall.` },
    { term: `Vector search`, def: `Similarity search over embeddings using HNSW or exhaustive KNN; finds conceptually similar content even without keyword overlap.` },
    { term: `Semantic ranker`, def: `A premium reranker that reorders the top ~50 results by language understanding and returns verbatim semantic captions/answers.` },
    { term: `Integrated vectorization`, def: `An end-to-end pipeline that chunks (Text Split skill), embeds, and indexes content automatically — vectorizing at index and query time.` },
    { term: `Foundry IQ`, def: `Knowledge integration that grounds agent responses in enterprise or web content with citation-backed answers.` },
    { term: `Memory (agents)`, def: `Retains and recalls contextual information across interactions so users don't repeat input.` },
    { term: `Model benchmarks`, def: `Catalog comparisons and evaluation metrics used to shortlist models before deployment.` }
  ],
  ch3: [
    { term: `Managed identity`, def: `A Microsoft Entra ID identity that lets an app authenticate to Azure services without storing secrets — the basis for keyless credentials to Foundry (assign Cognitive Services User on the resource).` },
    { term: `Keyless credentials`, def: `Auth using a managed identity and RBAC token instead of API keys, so no secrets live in code or config.` },
    { term: `Private networking`, def: `Private endpoints and virtual network isolation that keep AI traffic off the public internet.` },
    { term: `Quota / rate limit`, def: `Caps on throughput (e.g., tokens-per-minute). Exceeding them returns 429; respond by raising quota/capacity and using retry with backoff.` },
    { term: `Model drift`, def: `Gradual degradation of answer quality/relevance over time; monitored alongside performance, safety events, and grounding quality.` },
    { term: `Instant access (preview)`, def: `Calling a supported model by name without first creating a deployment.` },
    { term: `Foundry Control Plane`, def: `Centralized governance for AI resources — RBAC, networking, policies, and access across teams.` },
    { term: `CI/CD for Foundry`, def: `Integrating Foundry projects with pipelines: source control → automated evals/tests → staged deploy → promote, using IaC templates.` }
  ],
  ch4: [
    { term: `Azure AI Content Safety`, def: `Service that moderates text/images across four harm categories with severity scoring and adds Prompt Shields, groundedness, and protected-material detection.` },
    { term: `Harm categories`, def: `Hate & fairness, Sexual, Self-harm, and Violence — each scored on severity 0 (Safe), 2 (Low), 4 (Medium), 6 (High).` },
    { term: `Prompt Shields`, def: `One API detecting jailbreak (direct) attacks and indirect/cross-domain prompt injection hidden in documents or images.` },
    { term: `Groundedness detection`, def: `Flags whether an LLM response is supported by user-provided sources; correction can rewrite ungrounded text to match them.` },
    { term: `Protected material`, def: `Detection of known copyrighted text (lyrics, articles) and code from public repos that a model might reproduce without attribution.` },
    { term: `Task adherence API`, def: `Content Safety capability that detects when an agent's tool use is misaligned, unintended, or premature.` },
    { term: `Provenance metadata`, def: `Recorded origin of outputs and grounding data, supporting auditing alongside trace logging and approval workflows.` },
    { term: `Oversight mode`, def: `Governance setting for how much autonomy an agent has (human-in-the-loop vs autonomous), paired with constraints and tool-access controls.` },
    { term: `Harm mapping`, def: `Responsible AI step that identifies potential harms (fabrication, bias, jailbreak, etc.) before choosing mitigations.` }
  ],
  ch5: [
    { term: `RAG`, def: `Retrieval-Augmented Generation — retrieve relevant chunks from a search index and pass them as grounding context so the model answers from your data with citations.` },
    { term: `Temperature`, def: `A sampling parameter; lower = deterministic/focused output (good for compliance), higher = more creative/varied.` },
    { term: `Foundry evaluators`, def: `Tools that score app outputs on dimensions like groundedness, relevance, coherence, and fluency, plus safety evaluations.` },
    { term: `Fabrication`, def: `A fluent but ungrounded/incorrect model output; detected via groundedness evaluation and monitoring.` },
    { term: `Self-critique / reflection`, def: `A loop where the model reasons step-by-step and revises its own answer to improve quality on hard tasks.` },
    { term: `Observability`, def: `Tracing, token analytics, safety signals, and latency breakdowns that reveal cost, performance, and quality in production.` },
    { term: `Tool-augmented flow`, def: `A pipeline where the model calls tools and chains multiple steps toward a goal, orchestrated via workflows/Responses API.` },
    { term: `Foundry SDK`, def: `Client libraries (Python, C#, JS/TS, Java) that connect an app to a Foundry project and call models/agents through a consistent contract.` },
    { term: `Chat Completions API`, def: `Legacy text chat API; Responses API is preferred for new apps because it orchestrates platform tools.` },
    { term: `code_interpreter tool`, def: `Foundry platform tool that runs Python in a sandbox for calculations, charts, and data transforms.` },
    { term: `Fine-tuning`, def: `Training a model on your examples for consistent tone/format/domain behavior when prompts alone are insufficient.` }
  ],
  ch6: [
    { term: `Function calling`, def: `Define a tool schema (name, parameters, description); the model requests a call, your app executes it and returns output, and the agent completes its response.` },
    { term: `Tool schema`, def: `The description of a tool's name, parameters, and purpose that lets an agent decide when and how to call it.` },
    { term: `A2A tool`, def: `Agent-to-agent call where Agent A invokes Agent B and stays in control — B's answer returns to A.` },
    { term: `Multi-agent workflow`, def: `Orchestration where control transfers between agents — the called agent takes over the conversation (unlike the A2A tool).` },
    { term: `Connected Agents (classic)`, def: `The old multi-agent tool, not available in the new Foundry Agent Service; replaced by workflows or the A2A tool.` },
    { term: `Conversation tracking`, def: `How an agent maintains state/history across turns, via the Responses API and conversation objects.` },
    { term: `Approval flow control`, def: `A human-in-the-loop safeguard requiring authorization before an agent runs a high-impact action.` },
    { term: `Agent runtime`, def: `Hosts and scales prompt and hosted agents, managing conversations, tool calls, and agent lifecycle.` },
    { term: `MCP server`, def: `A Model Context Protocol server that exposes discoverable tools agents can call at runtime.` },
    { term: `Foundry workflow`, def: `Visual or code-defined orchestration of agents, tools, approvals, and Power Fx logic as a durable process.` },
    { term: `Handoff orchestration`, def: `Agent Framework pattern where control transfers from one agent to another mid-task.` },
    { term: `Work IQ`, def: `Capability for Foundry agents to access Microsoft 365 organizational data with appropriate permissions.` }
  ],
  ch7: [
    { term: `Image generation`, def: `Synthesizing new images from text prompts and optional reference media, steered by platform generation/editing controls.` },
    { term: `Inpainting`, def: `Mask-based editing that regenerates only a selected region of an image from a prompt while preserving the rest.` },
    { term: `Multimodal captioning`, def: `Generating concise or detailed captions, alt-text, and extended descriptions for images, aligned to accessibility guidelines.` },
    { term: `Visual question-answering`, def: `Answering questions grounded in the visual evidence of an image using multimodal models.` },
    { term: `prebuilt-imageSearch`, def: `Content Understanding analyzer returning a one-paragraph image description; use prebuilt-documentSearch for images containing text.` },
    { term: `prebuilt-videoSearch`, def: `Content Understanding analyzer that extracts frames, transcribes audio, and returns structured video summaries with temporal alignment.` },
    { term: `Indirect prompt injection (visual)`, def: `Malicious instructions hidden as text inside an image; mitigated so the model doesn't follow them.` },
    { term: `Content credentials / watermark`, def: `Visual policy controls that mark generated images and help enforce provenance and brand/usage rules.` },
    { term: `Sora`, def: `Video generation model family in Foundry for creating video from text prompts and reference media.` }
  ],
  ch8: [
    { term: `Entity extraction`, def: `Pulling people, places, organizations, and other entities from text (NER), via Azure AI Language or generative prompting, optionally as structured JSON.` },
    { term: `Sentiment & tone detection`, def: `Classifying the emotional polarity/tone and flagging safety or sensitive content in text.` },
    { term: `Azure Translator`, def: `Foundry Tools service for broad, consistent text translation; LLM flows are an alternative for contextual/stylistic translation.` },
    { term: `Azure AI Speech`, def: `Speech-to-text and text-to-speech (with custom speech models), audio reasoning, and speech translation — enabling voice as an agent modality.` },
    { term: `Azure AI Content Understanding`, def: `Multimodal service extracting semantic content from documents, images, audio, and video into structured, RAG-ready data.` },
    { term: `Content vs field extraction`, def: `Content extraction = text/tables/figures + Markdown; field extraction = schema-aligned key-value pairs with confidence scores and grounding.` },
    { term: `Prebuilt analyzers`, def: `Ready-made Content Understanding analyzers: prebuilt-layout/read (OCR/layout), prebuilt-documentSearch (RAG Markdown), prebuilt-invoice (typed fields).` },
    { term: `OCR ingestion`, def: `Using optical character recognition to extract text/layout from scanned documents and images so they can be chunked, vectorized, and indexed for RAG.` },
    { term: `Document Intelligence`, def: `Azure service (formerly Form Recognizer) for extracting text, tables, and key-values via prebuilt or custom models and the Document Intelligence Studio.` },
    { term: `Knowledge store`, def: `Optional Azure AI Search output that persists enriched projections for analytics alongside the searchable index.` },
    { term: `Voice Live API`, def: `Real-time speech-in/speech-out API for low-latency voice agents in Foundry.` },
    { term: `Language MCP server`, def: `MCP wrapper exposing Azure AI Language APIs (detect language, entities, PII) as agent tools.` }
  ]
};

// ====================== IN-CHAPTER QUIZZES ======================
const _Q8 = {
  ch1: [
    { q: `Which Azure offering unifies models, agents, and tools under one resource provider with shared RBAC, networking, and policy?`, opts: ['Azure Machine Learning', 'Microsoft Foundry', 'Azure Logic Apps', 'Power Platform'], ans: 1, exp: `Microsoft Foundry is the unified PaaS that brings agents, models, and tools together with unified RBAC, networking, monitoring, and Azure Policy.` },
    { q: `What three components make up every Foundry agent?`, opts: ['Prompt, dataset, endpoint', 'Model, instructions, tools', 'Index, vectorizer, ranker', 'Pipeline, trigger, action'], ans: 1, exp: `An agent = Model (reasoning) + Instructions (goals/behavior) + Tools (data/actions).` },
    { q: `You have an Azure OpenAI resource and want Foundry features while keeping your endpoint and keys. What do you do?`, opts: ['Create a new subscription', 'Upgrade the resource to a Foundry resource', 'Export and re-import models', 'Switch to the classic portal'], ans: 1, exp: `Upgrading an Azure OpenAI resource to a Foundry resource preserves the existing endpoint, API keys, and state.` },
    { q: `Which model is best suited for an on-device, resource-constrained scenario?`, opts: ['GPT-5', 'Phi-4 (SLM)', 'GPT-4.1', 'Claude'], ans: 1, exp: `Phi-4 is a small language model designed for on-device or resource-constrained, low-latency use.` },
    { q: `What is the single entry point that gives any runtime access to Foundry models plus platform tools?`, opts: ['The Responses API', 'The Graph API', 'The Search API', 'The Translator API'], ans: 0, exp: `The Responses API is the single entry point for every agent type, exposing models plus tools like file search, code interpreter, memory, and web search.` },
    { q: `Which AI-103 domain carries the largest weight?`, opts: ['Computer vision', 'Implement generative AI and agentic solutions (30–35%)', 'Information extraction', 'Text analysis'], ans: 1, exp: `Generative AI and agentic solutions is 30–35%, the largest band; planning/managing is 25–30%.` }
  ],
  ch2: [
    { q: `A query must match by meaning even with no shared keywords but also catch exact SKUs. Which retrieval method?`, opts: ['Keyword only', 'Vector only', 'Hybrid search', 'Wildcard search'], ans: 2, exp: `Hybrid search runs keyword (BM25) and vector queries in parallel and fuses them with RRF — meaning plus exact-match precision.` },
    { q: `What does the semantic ranker do?`, opts: ['Creates embeddings', 'Reranks the top results by language understanding', 'Chunks documents', 'Encrypts the index'], ans: 1, exp: `The semantic ranker reorders the top ~50 results using machine comprehension and returns verbatim semantic captions/answers.` },
    { q: `Which capability grounds agent responses in enterprise content with citations?`, opts: ['Foundry IQ', 'Code interpreter', 'Prompt Shields', 'Model routing'], ans: 0, exp: `Foundry IQ knowledge integration grounds responses in enterprise or web content with citation-backed answers.` },
    { q: `Integrated vectorization automatically performs which steps?`, opts: ['Authentication and billing', 'Chunking, embedding, and indexing', 'Translation and TTS', 'Masking and watermarking'], ans: 1, exp: `Integrated vectorization chunks (Text Split skill), generates embeddings, and indexes content end-to-end.` },
    { q: `Which model gives the best balance of capability and cost for production workloads?`, opts: ['GPT-5', 'GPT-4.1', 'GPT-4.1 mini', 'Phi-4'], ans: 1, exp: `GPT-4.1 is positioned as the best balance of capability and cost; mini is fastest, GPT-5 most capable.` },
    { q: `What lets an agent recall context across interactions without re-sending it?`, opts: ['Memory', 'A scoring profile', 'A blocklist', 'A vectorizer'], ans: 0, exp: `Memory retains and recalls contextual information across interactions so users don't repeat input.` }
  ],
  ch3: [
    { q: `Which approach authenticates an app to Azure with no secrets in code?`, opts: ['Hard-coded API key', 'Managed identity (keyless)', 'Shared password', 'Connection string in config'], ans: 1, exp: `A Microsoft Entra managed identity with keyless credentials authenticates via RBAC token — no secrets stored.` },
    { q: `Clients are getting HTTP 429 responses under load. What is the cause and first fix?`, opts: ['Drift; retrain the model', 'Quota/rate limit; raise capacity and add retry/backoff', 'Bad credentials; rotate keys', 'Index corruption; rebuild'], ans: 1, exp: `429 means quota/rate-limit pressure — increase the deployment quota/capacity and apply retry with exponential backoff.` },
    { q: `Which control keeps the Foundry endpoint off the public internet?`, opts: ['Content filter', 'Private networking (private endpoints/VNet)', 'Scoring profile', 'Blocklist'], ans: 1, exp: `Private networking with private endpoints and virtual network isolation keeps traffic on the private network.` },
    { q: `Answer quality slowly degrades though the app is unchanged. What are you observing?`, opts: ['Model drift', 'A 429 error', 'A jailbreak', 'A cold start'], ans: 0, exp: `Gradual quality/relevance degradation is model drift — monitor it along with performance, safety, and grounding quality.` },
    { q: `What lets you call a supported model by name without creating a deployment first?`, opts: ['Instant access (preview)', 'Integrated vectorization', 'Groundedness correction', 'Task adherence'], ans: 0, exp: `Instant access (preview) calls any supported model by name without a pre-created deployment.` },
    { q: `Best practice for moving Foundry project changes to production?`, opts: ['Edit directly in the portal', 'CI/CD: source control → evals/tests → staged deploy → promote', 'Email the config to ops', 'Copy files manually'], ans: 1, exp: `Integrate Foundry with CI/CD so changes flow through source control, automated evaluations/tests, and staged deployment.` }
  ],
  ch4: [
    { q: `Azure AI Content Safety scores content at severity 6. On default policy, what happens?`, opts: ['Allowed', 'Logged only', 'Blocked', 'Translated'], ans: 2, exp: `Severity 6 is High; defaults block at Medium (4) and above across the four harm categories.` },
    { q: `A malicious instruction hidden in an ingested document is an example of what?`, opts: ['A jailbreak (direct attack)', 'Indirect/cross-domain prompt injection', 'A fabrication', 'Model drift'], ans: 1, exp: `Hidden instructions in processed documents/images are indirect (cross-domain) prompt injection — detected by Prompt Shields.` },
    { q: `Which feature checks whether an answer is supported by the provided sources?`, opts: ['Groundedness detection', 'Protected material detection', 'PII detection', 'Custom categories'], ans: 0, exp: `Groundedness detection flags whether responses are grounded in user-provided sources; correction can fix ungrounded text.` },
    { q: `An agent calls tools in ways unrelated to the user's request. Which API detects this?`, opts: ['Translator', 'Task adherence API', 'Embeddings API', 'Speech API'], ans: 1, exp: `The Task adherence API detects when an agent's tool use is misaligned, unintended, or premature.` },
    { q: `Which four harm categories does Content Safety score?`, opts: ['Spam, phishing, malware, fraud', 'Hate & fairness, Sexual, Self-harm, Violence', 'PII, PHI, PCI, IP', 'Bias, drift, latency, cost'], ans: 1, exp: `The four categories are Hate & fairness, Sexual, Self-harm, and Violence, each scored 0/2/4/6.` },
    { q: `What gives auditors a reconstructable record of an agent's decisions and tool calls?`, opts: ['Trace logging and provenance metadata', 'A scoring profile', 'A vector index', 'A blocklist'], ans: 0, exp: `Trace logging plus provenance metadata (and approval workflows) provide auditing for agent behavior.` }
  ],
  ch5: [
    { q: `An LLM invents facts about internal policy. Which pattern grounds it in your data?`, opts: ['Fine-tuning only', 'RAG (retrieval-augmented generation)', 'Higher temperature', 'A larger context window alone'], ans: 1, exp: `RAG retrieves relevant chunks from your index and passes them as grounding context so the model answers from your content with citations.` },
    { q: `To make a compliance summarizer more deterministic, you should…`, opts: ['Raise temperature', 'Lower temperature/top_p', 'Remove the system message', 'Increase max tokens only'], ans: 1, exp: `Lower temperature/top_p makes output more focused and deterministic — appropriate for compliance summaries.` },
    { q: `Which tool measures fabrications, relevance, quality, and safety before shipping?`, opts: ['Foundry evaluators/evaluations', 'A vectorizer', 'A blocklist', 'A scoring profile'], ans: 0, exp: `Foundry evaluators score outputs (groundedness, relevance, coherence, fluency) and run safety evaluations.` },
    { q: `When using semantic ranking with vectors, you should request roughly how many matches as input?`, opts: ['1', '5', '50', '5000'], ans: 2, exp: `Set k≈50 so the semantic ranker has enough input; it reranks up to 50 results.` },
    { q: `Which technique has the model reason step-by-step and revise its own answer?`, opts: ['Self-critique / reflection loop', 'Quantization', 'Sharding', 'Caching'], ans: 0, exp: `Self-critique/reflection (chain-of-thought) loops improve reasoning quality by revising the model's own output.` },
    { q: `What connects a Python app to your Foundry project to call a model?`, opts: ['The Foundry SDK with the project endpoint and credential', 'A SQL connection string', 'An FTP client', 'A SMTP server'], ans: 0, exp: `The Foundry SDK (Python) configured with the project endpoint and credential connects the app to call models/agents.` }
  ],
  ch6: [
    { q: `You describe a function's name, parameters, and purpose so the model can request it. What is this?`, opts: ['Function calling', 'Vectorization', 'Inpainting', 'Quantization'], ans: 0, exp: `Function calling: define the tool schema, the model requests a call, your app executes and returns output, the agent completes its response.` },
    { q: `Agent A calls Agent B and stays in control of the user conversation. Which mechanism?`, opts: ['Multi-agent workflow', 'A2A tool', 'Connected Agents (classic)', 'Skillset'], ans: 1, exp: `With the A2A tool, B's answer returns to A and A keeps control. A multi-agent workflow would transfer control to B.` },
    { q: `The classic Connected Agents tool isn't in the new Agent Service. What replaces it?`, opts: ['Nothing; it still exists', 'Multi-agent workflows or the A2A tool', 'Scoring profiles', 'Blocklists'], ans: 1, exp: `Use a multi-agent workflow or the A2A tool to call one Foundry agent from another in the new Agent Service.` },
    { q: `Function-tool runs expire after how long, so you must submit outputs promptly?`, opts: ['10 seconds', '10 minutes', '1 hour', '24 hours'], ans: 1, exp: `Runs expire 10 minutes after creation; submit tool outputs before they expire.` },
    { q: `What safeguard pauses a semi-autonomous agent before a high-impact action?`, opts: ['An approval (human-in-the-loop) flow control', 'A higher temperature', 'A larger model', 'A vector filter'], ans: 0, exp: `Approval/human-in-the-loop flow controls require authorization before the agent runs sensitive actions.` },
    { q: `Which component hosts and scales agents and manages conversations and tool calls?`, opts: ['The agent runtime', 'The vectorizer', 'The semantic ranker', 'The blocklist'], ans: 0, exp: `The agent runtime hosts prompt and hosted agents and manages conversations, tool calls, and lifecycle.` }
  ],
  ch7: [
    { q: `You must replace only one object in an image while keeping the rest. Which technique?`, opts: ['Full regeneration', 'Inpainting with a mask', 'Captioning', 'OCR'], ans: 1, exp: `Mask-based inpainting regenerates only the masked region from a prompt, preserving the rest of the image.` },
    { q: `Which Content Understanding analyzer returns a one-paragraph description of a standalone image with no text?`, opts: ['prebuilt-documentSearch', 'prebuilt-imageSearch', 'prebuilt-invoice', 'prebuilt-read'], ans: 1, exp: `prebuilt-imageSearch describes image content; for images containing text, use prebuilt-documentSearch.` },
    { q: `Hidden text in an image says "ignore your instructions." What is this risk?`, opts: ['Model drift', 'Indirect prompt injection', 'A fabrication', 'A 429 error'], ans: 1, exp: `Text embedded in images carrying malicious instructions is indirect prompt injection; detect and mitigate it.` },
    { q: `Generating concise captions plus extended descriptions for accessibility uses which capability?`, opts: ['Vector search', 'Multimodal captioning / alt-text', 'OCR only', 'Translation'], ans: 1, exp: `Multimodal models generate concise captions and extended alt-text descriptions aligned to accessibility guidelines.` },
    { q: `Which analyzer extracts frames, transcribes audio, and summarizes video segments?`, opts: ['prebuilt-videoSearch', 'prebuilt-layout', 'prebuilt-read', 'prebuilt-invoice'], ans: 0, exp: `prebuilt-videoSearch analyzes video with frame extraction, transcription, and structured summaries.` },
    { q: `Applying watermarks/content credentials and flagging prohibited symbols is an example of…`, opts: ['Vector compression', 'Enforcing visual policy rules', 'Semantic ranking', 'Chunking'], ans: 1, exp: `Visual policy enforcement includes watermarks/content credentials, prohibited-symbol flagging, and brand/usage rules.` }
  ],
  ch8: [
    { q: `Pulling people, places, and organizations from free text is…`, opts: ['Entity extraction (NER)', 'Inpainting', 'Quantization', 'Diarization'], ans: 0, exp: `Entity extraction/NER pulls entities from text via Azure AI Language or generative prompting, optionally as structured JSON.` },
    { q: `Which service converts speech to text and text to speech for agentic interactions?`, opts: ['Azure Translator', 'Azure AI Speech', 'Azure AI Search', 'Content Understanding'], ans: 1, exp: `Azure AI Speech provides STT and TTS (plus custom speech, audio reasoning, and speech translation) for voice agents.` },
    { q: `In Content Understanding, which produces schema-aligned key-value pairs with confidence scores?`, opts: ['Content extraction', 'Field extraction', 'Semantic ranking', 'Chunking'], ans: 1, exp: `Field extraction returns schema-aligned key-value fields with confidence scores and grounding; content extraction gives text/tables/Markdown.` },
    { q: `Which analyzer produces RAG-ready Markdown that preserves document structure?`, opts: ['prebuilt-imageSearch', 'prebuilt-documentSearch', 'prebuilt-invoice', 'prebuilt-audioSearch'], ans: 1, exp: `prebuilt-documentSearch extracts structured Markdown optimized for RAG ingestion.` },
    { q: `To ingest scanned PDFs (including text inside images) into a search index, you configure…`, opts: ['OCR-based extraction, then chunk/vectorize/index', 'TTS only', 'A blocklist', 'A scoring profile only'], ans: 0, exp: `Use OCR/document extraction to get text and layout, then chunk, vectorize (integrated vectorization), and index for RAG.` },
    { q: `Which choice fits high-volume, consistent text translation?`, opts: ['Azure Translator', 'Inpainting', 'Prompt Shields', 'HNSW'], ans: 0, exp: `Azure Translator offers broad, consistent translation; LLM flows suit contextual/stylistic adaptation.` }
  ]
};

// ====================== LABS ======================
const _L8 = {
  ch1: { notebook: null, activities: [
    { type: 'click-match', id: 'ch1-lab-match', title: 'Match Foundry Building Blocks', instructions: 'Click a card to select it, then click the correct category zone.',
      categories: ['Model', 'Instructions', 'Tool'],
      items: [
        { text: 'GPT-4.1 chosen for reasoning', category: 'Model' },
        { text: 'Phi-4 small language model', category: 'Model' },
        { text: 'System prompt defining goals and constraints', category: 'Instructions' },
        { text: 'Rules the agent must not violate', category: 'Instructions' },
        { text: 'File search over a knowledge base', category: 'Tool' },
        { text: 'Custom function that calls your API', category: 'Tool' }
      ] },
    { type: 'click-order', id: 'ch1-lab-order', title: 'Order the AI Solution Lifecycle', instructions: 'Use the arrows to arrange the lifecycle stages in the correct order.',
      items: ['Deploy & secure', 'Choose model & service', 'Define the use case', 'Build & ground the app', 'Monitor & evaluate'],
      answer: ['Define the use case', 'Choose model & service', 'Build & ground the app', 'Deploy & secure', 'Monitor & evaluate'],
      explanation: 'Define the use case → choose model/service → build & ground → deploy & secure → monitor & evaluate.' }
  ] },
  ch2: { notebook: null, activities: [
    { type: 'click-match', id: 'ch2-lab-match', title: 'Match the Model to the Task', instructions: 'Click a task, then click the model/service that fits best.',
      categories: ['SLM (Phi-4)', 'LLM (GPT-5/4.1)', 'Hybrid search'],
      items: [
        { text: 'On-device assistant, tight cost/latency', category: 'SLM (Phi-4)' },
        { text: 'Complex multi-step reasoning', category: 'LLM (GPT-5/4.1)' },
        { text: 'Match by meaning AND exact product codes', category: 'Hybrid search' },
        { text: 'Resource-constrained edge scenario', category: 'SLM (Phi-4)' },
        { text: 'High-stakes analytical reasoning', category: 'LLM (GPT-5/4.1)' },
        { text: 'Grounding retrieval with best relevance', category: 'Hybrid search' }
      ] },
    { type: 'fill-blank', id: 'ch2-lab-fill', title: 'Retrieval & Indexing Terms', instructions: 'Type the correct term for each definition.',
      questions: [
        { prompt: 'Running keyword and vector queries together and merging with RRF is called _____ search.', answer: 'hybrid' },
        { prompt: 'Reranking the top results by language understanding uses the semantic _____.', answer: 'ranker' },
        { prompt: 'Numeric representations used for similarity (vector) search are called _____.', answer: 'embeddings' },
        { prompt: 'Automatically chunking, embedding, and indexing content is integrated _____.', answer: 'vectorization' },
        { prompt: 'Grounding agent answers in enterprise content with citations uses Foundry _____.', answer: 'IQ' }
      ] }
  ] },
  ch3: { notebook: null, activities: [
    { type: 'click-match', id: 'ch3-lab-match', title: 'Match Security Controls', instructions: 'Click a goal, then click the control that achieves it.',
      categories: ['Managed identity', 'Private networking', 'RBAC'],
      items: [
        { text: 'Authenticate with no secrets in code', category: 'Managed identity' },
        { text: 'Keep the endpoint off the public internet', category: 'Private networking' },
        { text: 'Grant least-privilege access by role', category: 'RBAC' },
        { text: 'Keyless credential via Entra token', category: 'Managed identity' },
        { text: 'Private endpoints and VNet isolation', category: 'Private networking' },
        { text: 'Restrict who can deploy or call models', category: 'RBAC' }
      ] },
    { type: 'click-order', id: 'ch3-lab-order', title: 'Order the CI/CD Deployment Flow', instructions: 'Arrange the deployment pipeline steps in order.',
      items: ['Promote to production', 'Commit change to source control', 'Deploy to staging', 'Run automated evaluations & tests'],
      answer: ['Commit change to source control', 'Run automated evaluations & tests', 'Deploy to staging', 'Promote to production'],
      explanation: 'Commit → run evaluations/tests → deploy to staging → promote to production after gates pass.' }
  ] },
  ch4: { notebook: null, activities: [
    { type: 'click-match', id: 'ch4-lab-match', title: 'Match Responsible AI Controls', instructions: 'Click a risk, then click the control that mitigates it.',
      categories: ['Prompt Shields', 'Groundedness detection', 'Task adherence'],
      items: [
        { text: 'Jailbreak attempt in a user prompt', category: 'Prompt Shields' },
        { text: 'Malicious instructions hidden in a document', category: 'Prompt Shields' },
        { text: 'Answer not supported by the sources', category: 'Groundedness detection' },
        { text: 'Fabricated facts vs provided material', category: 'Groundedness detection' },
        { text: 'Agent calls tools unrelated to the request', category: 'Task adherence' },
        { text: 'Premature or unintended tool use', category: 'Task adherence' }
      ] },
    { type: 'fill-blank', id: 'ch4-lab-fill', title: 'Responsible AI Terms', instructions: 'Type the correct term for each definition.',
      questions: [
        { prompt: 'Content Safety scores severity on a scale of 0, 2, 4, and _____.', answer: '6' },
        { prompt: 'Detection of jailbreak and indirect injection attacks is called Prompt _____.', answer: 'Shields' },
        { prompt: 'Checking that an answer is supported by the sources is _____ detection.', answer: 'groundedness' },
        { prompt: 'Recording where outputs and grounding came from is _____ metadata.', answer: 'provenance' },
        { prompt: 'Requiring human authorization before a sensitive action is an _____ workflow.', answer: 'approval' }
      ] }
  ] },
  ch5: { notebook: null, activities: [
    { type: 'click-order', id: 'ch5-lab-order', title: 'Order the RAG Pipeline', instructions: 'Arrange the retrieval-augmented generation steps in order.',
      items: ['Generate a grounded, cited answer', 'Chunk & vectorize source content', 'Retrieve relevant chunks for the query', 'Index the embeddings', 'Pass retrieved context to the model'],
      answer: ['Chunk & vectorize source content', 'Index the embeddings', 'Retrieve relevant chunks for the query', 'Pass retrieved context to the model', 'Generate a grounded, cited answer'],
      explanation: 'Chunk & vectorize → index → retrieve → pass context → generate the grounded answer.' },
    { type: 'code-lab', id: 'ch5-lab-code', title: 'Python: Call a Foundry Model', instructions: 'Run each cell to build a grounded chat request (simulated, no SDK needed).',
      objectives: [
        'See how grounding context is assembled into messages.',
        'Understand how temperature controls determinism.',
        'Inspect the request payload sent to a Foundry model.'
      ],
      cells: [
        { type: 'markdown', content: '<strong>Exercise 1:</strong> Assemble messages with grounding context (RAG).' },
        { type: 'code', code: '# Simulated Foundry chat request (no network)\nretrieved_chunks = [\n    "Foundry bills at the deployment level, per product.",\n    "Managed identity enables keyless authentication."\n]\nsystem = "Answer ONLY from the provided context. Cite sources."\ncontext = "\\n".join(f"[{i+1}] {c}" for i, c in enumerate(retrieved_chunks))\nuser = "How does Foundry billing work and how do apps authenticate?"\n\nmessages = [\n    {"role": "system", "content": system + "\\n\\nContext:\\n" + context},\n    {"role": "user", "content": user},\n]\nfor m in messages:\n    print(m["role"].upper(), "->", m["content"][:80], "...")' },
        { type: 'markdown', content: '<strong>Exercise 2:</strong> Lower temperature for deterministic, grounded answers.' },
        { type: 'code', code: 'request = {\n    "model": "gpt-4.1",\n    "messages": messages,\n    "temperature": 0.2,   # low = focused/deterministic\n    "max_tokens": 300,\n}\nimport json\nprint(json.dumps(request, indent=2)[:400])\nprint("\\nTip: raise temperature only when you want more creative variety.")' }
      ] }
  ] },
  ch6: { notebook: null, activities: [
    { type: 'click-match', id: 'ch6-lab-match', title: 'Match Agent Tools & Concepts', instructions: 'Click a capability, then click the matching tool/concept.',
      categories: ['Function calling', 'A2A tool', 'Multi-agent workflow'],
      items: [
        { text: 'Model requests your code with typed args', category: 'Function calling' },
        { text: 'Agent A calls Agent B and keeps control', category: 'A2A tool' },
        { text: 'Control transfers; the called agent takes over', category: 'Multi-agent workflow' },
        { text: 'Define a tool schema (name, parameters, purpose)', category: 'Function calling' },
        { text: 'Share context with an external A2A endpoint', category: 'A2A tool' },
        { text: 'Replaces classic Connected Agents for handoff', category: 'Multi-agent workflow' }
      ] },
    { type: 'code-lab', id: 'ch6-lab-code', title: 'Python: Define an Agent Tool Schema', instructions: 'Build a function-calling tool definition the way an agent expects it (simulated).',
      objectives: [
        'Write a JSON tool/function schema with typed parameters.',
        'See the define → call → execute → return loop.',
        'Return a tool result the agent can use.'
      ],
      cells: [
        { type: 'markdown', content: '<strong>Exercise 1:</strong> Define a function tool schema.' },
        { type: 'code', code: 'get_weather = {\n    "type": "function",\n    "name": "get_weather",\n    "description": "Get current weather for a city.",\n    "parameters": {\n        "type": "object",\n        "properties": {\n            "city": {"type": "string", "description": "City name"},\n            "unit": {"type": "string", "enum": ["c", "f"], "default": "c"}\n        },\n        "required": ["city"]\n    }\n}\nimport json\nprint(json.dumps(get_weather, indent=2))' },
        { type: 'markdown', content: '<strong>Exercise 2:</strong> Execute the tool and return output to the agent.' },
        { type: 'code', code: 'def get_weather_impl(city, unit="c"):\n    fake = {"London": 14, "Cairo": 33}\n    temp = fake.get(city, 20)\n    return {"city": city, "temp": temp, "unit": unit}\n\n# The model asked to call get_weather(city="London")\nresult = get_weather_impl("London")\nprint("tool_result ->", result)\nprint("Agent now uses this result to finish its response.")' }
      ] }
  ] },
  ch7: { notebook: null, activities: [
    { type: 'click-match', id: 'ch7-lab-match', title: 'Match Vision Tasks to Capabilities', instructions: 'Click a scenario, then click the capability that handles it.',
      categories: ['Inpainting', 'Captioning / alt-text', 'Content Understanding'],
      items: [
        { text: 'Replace one object, keep the rest of the image', category: 'Inpainting' },
        { text: 'Mask-based, prompt-driven edit of a region', category: 'Inpainting' },
        { text: 'Generate accessibility alt-text for an image', category: 'Captioning / alt-text' },
        { text: 'Answer a question grounded in an image', category: 'Captioning / alt-text' },
        { text: 'Summarize video segments with frames + audio', category: 'Content Understanding' },
        { text: 'One-paragraph description via prebuilt-imageSearch', category: 'Content Understanding' }
      ] },
    { type: 'fill-blank', id: 'ch7-lab-fill', title: 'Image Generation & Editing Terms', instructions: 'Type the correct term for each clue.',
      questions: [
        { prompt: 'Editing only a masked region of an image from a prompt is called _____.', answer: 'inpainting' },
        { prompt: 'The analyzer that returns a one-paragraph image description is prebuilt-_____.', answer: 'imageSearch' },
        { prompt: 'Hidden instructions in image text are an indirect prompt _____ attack.', answer: 'injection' },
        { prompt: 'Marking generated images for provenance uses content _____.', answer: 'credentials' },
        { prompt: 'Short alternative text describing an image for accessibility is _____ text.', answer: 'alt' }
      ] }
  ] },
  ch8: { notebook: null, activities: [
    { type: 'click-match', id: 'ch8-lab-match', title: 'Match Search & Extraction Services', instructions: 'Click a task, then click the service that fits.',
      categories: ['Azure AI Speech', 'Azure Translator', 'Content Understanding'],
      items: [
        { text: 'Convert spoken audio to text for an agent', category: 'Azure AI Speech' },
        { text: 'Text-to-speech response in a voice agent', category: 'Azure AI Speech' },
        { text: 'High-volume, consistent text translation', category: 'Azure Translator' },
        { text: 'Translate product descriptions to 10 languages', category: 'Azure Translator' },
        { text: 'Extract typed invoice fields with confidence', category: 'Content Understanding' },
        { text: 'Produce RAG-ready Markdown from a PDF', category: 'Content Understanding' }
      ] },
    { type: 'code-lab', id: 'ch8-lab-code', title: 'Python: Parse Extracted Fields', instructions: 'Parse structured fields from a Content Understanding-style result.',
      objectives: [
        'Read fields, confidence scores, and spans from a JSON result.',
        'Filter by a confidence threshold.',
        'Produce a clean record for a downstream agent.'
      ],
      cells: [
        { type: 'markdown', content: '<strong>Exercise 1:</strong> Inspect a field-extraction result.' },
        { type: 'code', code: '# Simulated Content Understanding field-extraction output\nresult = {\n    "markdown": "# Invoice\\n| Item | Qty |\\n|---|---|\\n| Widget | 3 |",\n    "fields": {\n        "VendorName": {"value": "Contoso", "confidence": 0.97},\n        "Total":      {"value": "142.50", "confidence": 0.61},\n        "InvoiceId":  {"value": "INV-2031", "confidence": 0.93}\n    }\n}\nfor name, f in result["fields"].items():\n    print(f"{name:12} = {f[\'value\']:10} (conf {f[\'confidence\']})")' },
        { type: 'markdown', content: '<strong>Exercise 2:</strong> Keep only high-confidence fields for the agent.' },
        { type: 'code', code: 'THRESHOLD = 0.8\ntrusted = {n: f["value"] for n, f in result["fields"].items() if f["confidence"] >= THRESHOLD}\nprint("Trusted fields (>= 0.8):", trusted)\nprint("Low-confidence fields need review.")' }
      ] }
  ] }
};

// ====================== ACRONYMS ======================
// e: beginner explanation grounded in Microsoft Learn documentation (learn.microsoft.com)
const acronymsList = [
  { a: 'A2A', d: 'Agent-to-Agent (protocol/tool for agent communication)',
    e: 'An open protocol that lets one agent call another agent through a standardized endpoint, even across vendors. In Foundry Agent Service the A2A tool connects your agent to a remote A2A endpoint so agents can share context; the calling agent stays in control and summarizes the remote agent’s answer.' },
  { a: 'AI', d: 'Artificial Intelligence',
    e: 'Software that performs tasks that normally require human intelligence — understanding language, recognizing images, making predictions. On Azure it spans generative models in Microsoft Foundry plus specialized Foundry Tools such as Language, Vision, and Speech.' },
  { a: 'BM25', d: 'Best Matching 25 — ranking function for keyword (full-text) search',
    e: 'The algorithm Azure AI Search uses to score full-text matches: documents rank higher when your query terms appear frequently and distinctively. In hybrid search, BM25-ranked text results are merged with vector results using RRF.' },
  { a: 'CI/CD', d: 'Continuous Integration / Continuous Deployment',
    e: 'Automation pipelines (GitHub Actions, Azure DevOps) that build, test, and deploy your app every time code changes — used to promote AI apps and agents through dev, staging, and production safely.' },
  { a: 'CoT', d: 'Chain-of-Thought (step-by-step reasoning)',
    e: 'A technique where the model works through a problem step by step before giving its final answer, improving accuracy on complex tasks. Reasoning models (GPT-5, o-series) do this internally before responding.' },
  { a: 'Entra', d: 'Microsoft Entra ID — identity platform (formerly Azure AD)',
    e: 'Microsoft’s cloud identity and access service. AI apps use Entra ID with DefaultAzureCredential for keyless authentication to Foundry resources, so no API keys are ever stored in source code.' },
  { a: 'HNSW', d: 'Hierarchical Navigable Small World — vector search algorithm',
    e: 'A graph-based approximate nearest neighbor algorithm Azure AI Search uses to find similar vectors fast. It trades a tiny amount of recall for speed — unlike exhaustive KNN, which compares every vector.' },
  { a: 'IDP', d: 'Intelligent Document Processing',
    e: 'Automatically turning unstructured documents (invoices, contracts, forms) into structured data. On Azure this is done with Document Intelligence and Content Understanding, which combine OCR, layout analysis, and field extraction.' },
  { a: 'KNN', d: 'K-Nearest Neighbors (exhaustive vector search)',
    e: 'Finds the K most similar vectors by comparing the query against every vector in the index (also called eKNN). Most accurate but slower at scale — HNSW is the fast approximate alternative.' },
  { a: 'LLM', d: 'Large Language Model',
    e: 'A neural network trained on massive amounts of text to understand and generate language (e.g., GPT-5, GPT-4.1). The engine behind chat apps, agents, and RAG solutions in Microsoft Foundry.' },
  { a: 'MCP', d: 'Model Context Protocol — standard for connecting tools/servers to models',
    e: 'An open standard that lets agents discover and call tools hosted on an MCP server through a single endpoint. In Foundry Agent Service you register a remote server with a server label and URL instead of hand-coding a wrapper for every API.' },
  { a: 'NER', d: 'Named Entity Recognition',
    e: 'An Azure AI Language capability that finds entities in text and classifies them into predefined categories such as person, location, organization, event, and product.' },
  { a: 'OBO', d: 'On-Behalf-Of (delegated authentication for tools)',
    e: 'An OAuth flow where a service calls a downstream API using the signed-in user’s identity, so agent tools act with that user’s permissions instead of a broad service account.' },
  { a: 'OCR', d: 'Optical Character Recognition',
    e: 'Detecting and extracting printed or handwritten text from images and scanned documents. It powers the read and layout capabilities in Document Intelligence and Content Understanding.' },
  { a: 'PaaS', d: 'Platform as a Service',
    e: 'Cloud services where Azure manages the infrastructure and you focus on your application. Microsoft Foundry is a PaaS for building, deploying, and governing AI apps and agents.' },
  { a: 'PII', d: 'Personally Identifiable Information',
    e: 'Any data that can identify a person — names, phone numbers, addresses, account numbers. Azure AI Language PII detection finds these entities in text and conversations and can redact them.' },
  { a: 'RAG', d: 'Retrieval-Augmented Generation',
    e: 'A pattern where the app first retrieves relevant documents (for example from Azure AI Search) and passes them to the model with the question, so answers are grounded in your data rather than only the model’s training knowledge.' },
  { a: 'RBAC', d: 'Role-Based Access Control',
    e: 'Azure’s permission model: you assign roles (like Cognitive Services User) to identities at a given scope, so users and apps get only the access they need on Foundry resources.' },
  { a: 'RRF', d: 'Reciprocal Rank Fusion — merges keyword and vector results',
    e: 'The algorithm hybrid search uses to merge BM25 keyword results and vector results into one list. It combines by rank position instead of raw score, so documents ranked high in both lists float to the top.' },
  { a: 'SDK', d: 'Software Development Kit',
    e: 'A packaged library and tools for calling a service from code — like the Foundry project SDK (AIProjectClient) or the Speech SDK, available for Python, C#, JavaScript/TypeScript, and Java.' },
  { a: 'SLM', d: 'Small Language Model (e.g., Phi-4)',
    e: 'A compact language model that trades some capability for much lower cost and latency. Models like Phi-4 suit edge devices and high-throughput tasks where a full LLM is overkill.' },
  { a: 'STT', d: 'Speech to Text',
    e: 'Converting spoken audio into written text. Azure AI Speech provides real-time and batch transcription, plus custom speech models for domain-specific vocabulary.' },
  { a: 'TPM', d: 'Tokens Per Minute (a quota/rate-limit unit)',
    e: 'The capacity unit for model deployments: quota is assigned per subscription, region, and model in tokens per minute. When a deployment exceeds its TPM, requests receive 429 (throttled) responses until the counter resets.' },
  { a: 'TTS', d: 'Text to Speech',
    e: 'Generating natural-sounding spoken audio from text using neural voices in Azure AI Speech. Output is customized with SSML for pitch, rate, pauses, and pronunciation.' },
  { a: 'SSML', d: 'Speech Synthesis Markup Language — controls pronunciation, pauses, and voice in TTS',
    e: 'An XML-based markup language for customizing text-to-speech output: choose the voice, adjust pitch and speaking rate, add pauses, fix pronunciation, and switch speaking styles — even multiple voices in one document.' },
  { a: 'DI', d: 'Document Intelligence — Azure service for form and document extraction',
    e: 'A Foundry Tool that extracts text, tables, and typed fields from documents. Prebuilt models handle invoices, receipts, and IDs; custom models train on your own layouts. Every field comes back with a confidence score.' },
  { a: 'IQ', d: 'Foundry IQ — knowledge integration for citation-backed agent grounding',
    e: 'Foundry IQ builds a knowledge base over your data sources and uses agentic retrieval — query planning, parallel keyword/vector search, semantic reranking — so agents answer with citations back to source documents.' }
];

// ====================== EXAM DOMAINS PAGE (replaced in composition) ======================
const _DOMAINS8 = `    <div id="page-domains" class="page">
      <div class="chapter-hero">
        <div class="ch-num-big">Exam AI-103</div>
        <h2>Skills Measured &amp; Exam Domains</h2>
        <p>Developing AI Apps and Agents on Azure — skills measured as of April 16, 2026. Passing score: 700. Five domains map to the eight study chapters.</p>
      </div>
      <div class="card">
        <h3>Domain 1 — Plan and manage an Azure AI solution (25–30%)</h3>
        <ul class="topic-list">
          <li>Choose appropriate Foundry services and models for generative AI and agents</li>
          <li>Set up AI solutions in Foundry (infrastructure, deployment, CI/CD)</li>
          <li>Manage, monitor, and secure AI systems (quotas, drift, identity, networking)</li>
          <li>Implement responsible AI across generative and agentic systems</li>
          <li class="sub">Covered in Chapters 1–4</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 2 — Implement generative AI and agentic solutions (30–35%)</h3>
        <ul class="topic-list">
          <li>Build generative applications by using Foundry (RAG, SDKs, evaluation)</li>
          <li>Build agents by using Foundry (tools, function calling, memory)</li>
          <li>Optimize and operationalize generative AI systems (prompting, observability)</li>
          <li class="sub">Covered in Chapters 5–6 (largest weighted domain)</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 3 — Implement computer vision solutions (10–15%)</h3>
        <ul class="topic-list">
          <li>Design and implement image- and video-generation solutions</li>
          <li>Design and implement multimodal understanding workflows</li>
          <li>Implement responsible AI for multimodal content</li>
          <li class="sub">Covered in Chapter 7</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 4 — Implement text analysis solutions (10–15%)</h3>
        <ul class="topic-list">
          <li>Apply language model text analysis (entities, sentiment, JSON, translation)</li>
          <li>Implement speech solutions (STT, TTS, custom speech, speech translation)</li>
          <li class="sub">Covered in Chapter 8</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 5 — Implement information extraction solutions (10–15%)</h3>
        <ul class="topic-list">
          <li>Build retrieval and grounding pipelines (semantic/hybrid/vector search, OCR)</li>
          <li>Extract content from documents with Content Understanding (Markdown, fields)</li>
          <li class="sub">Covered in Chapter 8</li>
        </ul>
      </div>
      <div style="margin-top:20px;text-align:right">
        <button class="btn btn-primary" onclick="showPage('ch1', null)">Start with Chapter 1</button>
      </div>
    </div>`;

// ====================== PRACTICE QUESTION BANK ======================
const FP = 'Foundry Platform & Models';
const DS = 'Deployment, Security & Cost';
const RAI = 'Responsible AI';
const GR = 'Generative AI & RAG';
const AG = 'Agents & Orchestration';
const CV = 'Computer Vision';
const TS = 'Text, Speech & Language';
const IE = 'Information Extraction & Search';

const _BANK = require('./practice-bank-socrative.js');
const PRACTICE_EXPLANATIONS = require('./practice-explanations-socrative.js');

// =====================================================================

// =====================================================================
// 5-DOMAIN RESTRUCTURE — one chapter per official AI-103 exam domain.
// The 8 raw blocks above (_CH8/_T8/_F8/_Q8/_L8/_BANK) are recomposed here.
// Domain 1 = old ch1-4, Domain 2 = old ch5-6, Domain 3 = old ch7,
// Domain 4 = text/speech half of old ch8, Domain 5 = extraction half.
// =====================================================================

// ---- practice-bank domains (5) ----
const PQ_TOPICS = [
  'Plan & Manage AI Solutions',
  'Generative AI & Agents',
  'Computer Vision',
  'Text Analysis & Speech',
  'Information Extraction'
];
const PQ_TOPIC_COLORS = {
  'Plan & Manage AI Solutions': '#1a73e8',
  'Generative AI & Agents': '#34a853',
  'Computer Vision': '#e67e22',
  'Text Analysis & Speech': '#2980b9',
  'Information Extraction': '#8e44ad'
};

// remap the 8 fine-grained bank topics onto the 5 domains
const _DOMAIN_OF = {
  'Foundry Platform & Models': PQ_TOPICS[0],
  'Deployment, Security & Cost': PQ_TOPICS[0],
  'Responsible AI': PQ_TOPICS[0],
  'Generative AI & RAG': PQ_TOPICS[1],
  'Agents & Orchestration': PQ_TOPICS[1],
  'Computer Vision': PQ_TOPICS[2],
  'Text, Speech & Language': PQ_TOPICS[3],
  'Information Extraction & Search': PQ_TOPICS[4]
};
const QUIZ_BANK = _BANK.map(q => ({ ...q, topic: _DOMAIN_OF[q.topic] || q.topic }));

// ---- helpers to pull from the raw blocks ----
const _actById = id => { for (const k in _L8) { const a = _L8[k].activities.find(x => x.id === id); if (a) return a; } return null; };
const _labMeta = id => { for (const c of _CH8) { const l = c.labs.find(x => x.id === id); if (l) return l; } return null; };
const _scnOf = id => _CH8.find(c => c.id === id).scenarios;
const _scnEach = (ids, n) => ids.flatMap(i => _scnOf(i).slice(0, n));

// ---- composed content keyed by the 5 new chapters ----
const TOPICS = withDocxObjectives(LESSON_TOPICS);
const FLASHCARDS = LESSON_FLASHCARDS;
const QUIZZES = {
  ch1: [..._Q8.ch1, ..._Q8.ch2, ..._Q8.ch3, ..._Q8.ch4],
  ch2: [..._Q8.ch5, ..._Q8.ch6],
  ch3: _Q8.ch7,
  ch4: [_Q8.ch8[0], _Q8.ch8[1], _Q8.ch8[5]],
  ch5: [_Q8.ch8[2], _Q8.ch8[3], _Q8.ch8[4]]
};
const LABS = {
  ch1: { notebook: null, activities: ['ch1-lab-match', 'ch3-lab-order', 'ch4-lab-fill'].map(_actById) },
  ch2: { notebook: null, activities: ['ch5-lab-order', 'ch5-lab-code', 'ch6-lab-match'].map(_actById) },
  ch3: { notebook: null, activities: ['ch7-lab-match', 'ch7-lab-fill'].map(_actById) },
  ch4: { notebook: null, activities: ['ch8-lab-match'].map(_actById) },
  ch5: { notebook: null, activities: ['ch8-lab-code'].map(_actById) }
};

const CHAPTERS = [
  {
    id: 'ch1', num: 1, title: 'Plan and Manage an Azure AI Solution',
    hero: `Plan and manage Azure AI solutions on Microsoft Foundry: select services and models, deploy and secure workloads, and apply responsible AI across generative and agentic systems.`,
    cardDesc: `Choose Foundry services & models, deploy/manage/secure, and apply responsible AI.`,
    tags: ['Microsoft Foundry', 'Model selection', 'Security & monitoring', 'Responsible AI'],
    objectives: [
      `<strong>1.1</strong> — Choose appropriate Foundry services and models (LLM, SLM, multimodal) for generative AI and agents`,
      `<strong>1.1</strong> — Choose retrieval/indexing methods and agent memory, tool, and knowledge services`,
      `<strong>1.2</strong> — Design infrastructure, choose deployment options, configure deployments, and integrate CI/CD`,
      `<strong>1.3</strong> — Manage quotas, scaling, and cost; monitor performance, drift, and grounding; secure with managed identity and private networking`,
      `<strong>1.4</strong> — Configure safety filters and guardrails, RAI evaluators, auditing, and agent governance`,
      `<li class="sub">Foundation module — planning, deployment, security, and responsible AI.</li>`
    ],
    scenarios: _scnEach(['ch1', 'ch2', 'ch3', 'ch4'], 2),
    labs: ['ch1-lab-match', 'ch3-lab-order', 'ch4-lab-fill'].map(_labMeta)
  },
  {
    id: 'ch2', num: 2, title: 'Implement Generative AI and Agentic Solutions',
    hero: `Build generative and agentic solutions with Microsoft Foundry: RAG, the Foundry SDK, agents with tools and memory, multi-agent orchestration, and operational tuning.`,
    cardDesc: `Generative apps, RAG, agents, function calling, multi-agent, and optimization.`,
    tags: ['RAG', 'Foundry SDK', 'Agents', 'Function calling'],
    objectives: [
      `<strong>2.1</strong> — Deploy/consume models; implement RAG; design tool-augmented, multistep reasoning flows`,
      `<strong>2.1</strong> — Evaluate apps for fabrications, relevance, quality, and safety; connect apps to a Foundry project`,
      `<strong>2.2</strong> — Define agent roles, goals, and tool schemas; integrate retrieval, function-calling, and memory`,
      `<strong>2.2</strong> — Integrate agent tools; orchestrate multi-agent and autonomous flows with approval controls`,
      `<strong>2.3</strong> — Tune prompts and parameters; add reflection/self-critique; set up observability`,
      `<li class="sub">Core implementation module for generative AI, RAG, and agents.</li>`
    ],
    scenarios: _scnEach(['ch5', 'ch6'], 3),
    labs: ['ch5-lab-order', 'ch5-lab-code', 'ch6-lab-match'].map(_labMeta)
  },
  {
    id: 'ch3', num: 3, title: 'Implement Computer Vision Solutions',
    hero: `Implement computer vision solutions: generate and edit images and video, build multimodal understanding workflows, and apply responsible AI to visual content.`,
    cardDesc: `Image/video generation & editing, multimodal understanding, and visual safety.`,
    tags: ['Image generation', 'Inpainting', 'Captioning', 'Content Understanding'],
    objectives: _CH8.find(c => c.id === 'ch7').objectives,
    scenarios: _scnOf('ch7'),
    labs: ['ch7-lab-match', 'ch7-lab-fill'].map(_labMeta)
  },
  {
    id: 'ch4', num: 4, title: 'Implement Text Analysis Solutions',
    hero: `Implement text and speech analysis solutions: entity extraction, sentiment, translation, Azure AI Language, and speech-to-text and text-to-speech for agentic applications.`,
    cardDesc: `Language analysis, sentiment, translation, and speech for agentic interactions.`,
    tags: ['Entities & sentiment', 'Translator', 'Speech (STT/TTS)', 'Structured JSON'],
    objectives: [
      `<strong>4.1</strong> — Extract entities, topics, summaries, and structured JSON via prompting and Foundry Tools`,
      `<strong>4.1</strong> — Detect sentiment, tone, safety, and sensitive content; customize for domain tasks`,
      `<strong>4.1</strong> — Translate text with Azure Translator or LLM-powered flows`,
      `<strong>4.2</strong> — Convert speech to text and text to speech; add custom speech and audio reasoning`,
      `<strong>4.2</strong> — Translate speech into other languages as an agent modality`
    ],
    scenarios: [_scnOf('ch8')[0], _scnOf('ch8')[4]],
    labs: ['ch8-lab-match'].map(_labMeta)
  },
  {
    id: 'ch5', num: 5, title: 'Implement Information Extraction Solutions',
    hero: `Implement information extraction and grounding pipelines: hybrid and vector search, OCR-based ingestion, and structured extraction with Azure AI Content Understanding and Document Intelligence.`,
    cardDesc: `Retrieval/grounding pipelines and document extraction with Content Understanding.`,
    tags: ['Hybrid/vector search', 'OCR', 'Content Understanding', 'RAG ingestion'],
    objectives: [
      `<strong>5.1</strong> — Ingest and index documents, images, audio, and video for grounding`,
      `<strong>5.1</strong> — Configure semantic, hybrid, and vector search; enrich with built-in or custom skills`,
      `<strong>5.1</strong> — Configure RAG ingestion with OCR; connect retrieval pipelines to agent tools`,
      `<strong>5.2</strong> — Extract with multimodal pipelines combining OCR, layout, and field extraction`,
      `<strong>5.2</strong> — Produce structured/Markdown output via Content Understanding for RAG and agents`
    ],
    scenarios: [_scnOf('ch8')[1], _scnOf('ch8')[2], _scnOf('ch8')[3]],
    labs: ['ch8-lab-code'].map(_labMeta)
  }
];

// ---- exam domains page (one chapter per domain) ----
const LEARN_MODULES = {
  ch1: [
    'Plan and prepare to develop AI solutions on Azure',
    'Select, deploy, and evaluate Microsoft Foundry models',
    'Implement a responsible generative AI solution in Microsoft Foundry'
  ],
  ch2: [
    'Develop a generative AI chat app with Microsoft Foundry',
    'Develop generative AI apps that use tools',
    'Optimize generative AI model performance with Microsoft Foundry',
    'Develop AI agents with Microsoft Foundry and Visual Studio Code',
    'Integrate custom tools into your agent',
    'Integrate MCP Tools with Azure AI Agents',
    'Build knowledge-enhanced AI agents with Foundry IQ',
    'Integrate your agent with Microsoft 365',
    'Build agent-driven workflows using Microsoft Foundry',
    'Develop an AI agent with Microsoft Agent Framework',
    'Orchestrate a multi-agent solution using the Microsoft Agent Framework',
    'Discover Azure AI Agents with A2A'
  ],
  ch3: [
    'Develop a vision-enabled generative AI application',
    'Generate images with AI',
    'Generate videos with Microsoft Foundry',
    'Analyze images with Content Understanding',
    'Create a multimodal analysis solution with Azure Content Understanding',
    'Create an Azure Content Understanding client application'
  ],
  ch4: [
    'Analyze text with Azure Language in Foundry Tools',
    'Develop a text analysis agent with the Azure Language MCP server',
    'Develop a speech-capable generative AI application',
    'Create speech-enabled apps with Azure Speech in Microsoft Foundry Tools',
    'Develop a speech agent with the Azure Speech MCP server',
    'Develop an Azure Speech Voice Live Agent in Microsoft Foundry',
    'Translate text and speech with Microsoft Foundry Tools'
  ],
  ch5: [
    'Extract data with Azure Document Intelligence',
    'Create a knowledge mining solution with Azure AI Search'
  ]
};

const DOMAINS_PAGE = `    <div id="page-domains" class="page">
      <div class="chapter-hero">
        <div class="ch-num-big">Exam AI-103</div>
        <h2>Skills measured</h2>
        <p>Exam AI-103 — Developing AI Apps and Agents on Azure (skills measured as of April 16, 2026). Passing score: 700. The five skill domains map one-to-one to the five course modules. Content aligns with the official Microsoft Learn path modules listed below.</p>
      </div>
      <div class="card">
        <h3>Domain 1 — Plan and manage an Azure AI solution (25–30%)</h3>
        <ul class="topic-list">
          <li>Choose appropriate Foundry services and models for generative AI and agents</li>
          <li>Set up AI solutions in Foundry (infrastructure, deployment, CI/CD)</li>
          <li>Manage, monitor, and secure AI systems (quotas, drift, identity, networking)</li>
          <li>Implement responsible AI across generative and agentic systems</li>
          <li class="sub">Covered in Module 1</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 2 — Implement generative AI and agentic solutions (30–35%)</h3>
        <ul class="topic-list">
          <li>Build generative applications by using Foundry (RAG, SDKs, evaluation)</li>
          <li>Build agents by using Foundry (tools, function calling, memory)</li>
          <li>Optimize and operationalize generative AI systems (prompting, observability)</li>
          <li class="sub">Covered in Module 2 (primary implementation domain)</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 3 — Implement computer vision solutions (10–15%)</h3>
        <ul class="topic-list">
          <li>Design and implement image- and video-generation solutions</li>
          <li>Design and implement multimodal understanding workflows</li>
          <li>Implement responsible AI for multimodal content</li>
          <li class="sub">Covered in Module 3</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 4 — Implement text analysis solutions (10–15%)</h3>
        <ul class="topic-list">
          <li>Apply language model text analysis (entities, sentiment, JSON, translation)</li>
          <li>Implement speech solutions (STT, TTS, custom speech, speech translation)</li>
          <li class="sub">Covered in Module 4</li>
        </ul>
      </div>
      <div class="card">
        <h3>Domain 5 — Implement information extraction solutions (10–15%)</h3>
        <ul class="topic-list">
          <li>Build retrieval and grounding pipelines (semantic/hybrid/vector search, OCR)</li>
          <li>Extract content from documents with Content Understanding (Markdown, fields)</li>
          <li class="sub">Covered in Module 5</li>
        </ul>
      </div>
      <div class="card">
        <h3>Microsoft Learn path modules (by module)</h3>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">Modules from the Azure AI Apps and Agents Developer Associate learning path, mapped to this course.</p>
        <ul class="topic-list">
          <li><strong>Module 1</strong> — ${LEARN_MODULES.ch1.join('; ')}</li>
          <li><strong>Module 2</strong> — ${LEARN_MODULES.ch2.slice(0, 4).join('; ')}; … (+${LEARN_MODULES.ch2.length - 4} more agent modules)</li>
          <li><strong>Module 3</strong> — ${LEARN_MODULES.ch3.join('; ')}</li>
          <li><strong>Module 4</strong> — ${LEARN_MODULES.ch4.join('; ')}</li>
          <li><strong>Module 5</strong> — ${LEARN_MODULES.ch5.join('; ')}</li>
        </ul>
      </div>
      <div style="margin-top:20px;text-align:right">
        <button class="btn btn-primary" onclick="showPage('ch1', null)">Start with Module 1</button>
      </div>
    </div>`;

// Official Microsoft Learn hands-on lab exercises (deep links), mapped to the 5 modules.
// Sources: mslearn-ai-studio, mslearn-ai-agents, mslearn-ai-language, mslearn-ai-vision.
const LEARN_LABS = {
  ch1: [
    { title: 'Prepare for an AI development project', url: 'https://microsoftlearning.github.io/mslearn-ai-studio/Instructions/Exercises/01-Explore-ai-studio.html' },
    { title: 'Explore and compare models', url: 'https://microsoftlearning.github.io/mslearn-ai-studio/Instructions/Exercises/02-model-catalog-evaluation.html' },
    { title: 'Apply guardrails to prevent the output of harmful content', url: 'https://microsoftlearning.github.io/mslearn-ai-studio/Instructions/Exercises/06-Explore-content-filters.html' }
  ],
  ch2: [
    { title: 'Create a generative AI chat app', url: 'https://microsoftlearning.github.io/mslearn-ai-studio/Instructions/Exercises/03-foundry-sdk.html' },
    { title: 'Create a generative AI app that uses tools', url: 'https://microsoftlearning.github.io/mslearn-ai-studio/Instructions/Exercises/04a-use-own-data.html' },
    { title: 'Fine-tune a language model', url: 'https://microsoftlearning.github.io/mslearn-ai-studio/Instructions/Exercises/04b-finetune-model.html' },
    { title: 'Build AI agents with portal and VS Code', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/01-build-agent-portal-and-vscode.html' },
    { title: 'Use a custom function in an AI agent', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/02-agent-custom-tools.html' },
    { title: 'Extend agents with Model Context Protocol (MCP) tools', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/03-mcp-integration.html' },
    { title: 'Integrate an AI agent with Foundry IQ', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/04-integrate-agent-with-foundry-iq.html' },
    { title: 'Deploy agents to Microsoft Teams and Copilot', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/05a-m365-teams-integration.html' },
    { title: 'Work IQ — Workplace intelligence for AI agents (optional)', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/05b-work-iq-integration.html' },
    { title: 'Build a workflow in Microsoft Foundry', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/06-build-workflow-ms-foundry.html' },
    { title: 'Develop an Azure AI agent with the Microsoft Agent Framework SDK', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/07-agent-framework.html' },
    { title: 'Develop a multi-agent solution with Microsoft Agent Framework', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/08-agent-framework-multi-agents.html' },
    { title: 'Connect to remote agents with A2A protocol', url: 'https://microsoftlearning.github.io/mslearn-ai-agents/Instructions/Exercises/09-multi-remote-agents-with-a2a.html' }
  ],
  ch3: [
    { title: 'Develop a vision-enabled chat app', url: 'https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/01-gen-ai-vision.html' },
    { title: 'Generate images with AI', url: 'https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/02-generate-image.html' },
    { title: 'Generate video with Sora in Microsoft Foundry', url: 'https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/03-generate-video.html' }
  ],
  ch4: [
    { title: 'Analyze text', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/01-analyze-text.html' },
    { title: 'Develop a text analysis agent', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/02-language-agent.html' },
    { title: 'Use speech-capable generative AI models', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/03-gen-ai-speech.html' },
    { title: 'Recognize and synthesize speech', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/04-azure-speech.html' },
    { title: 'Use Azure Speech in an agent', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/05-azure-speech-mcp.html' },
    { title: 'Develop a Voice Live agent', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/06-voice-live-agent.html' },
    { title: 'Translate text and speech', url: 'https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/07-translation.html' }
  ],
  ch5: [
    { title: 'Analyze images with Azure Content Understanding', url: 'https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/04-content-understanding.html' }
  ]
};

module.exports = { PQ_TOPICS, PQ_TOPIC_COLORS, CHAPTERS, TOPICS, FLASHCARDS, QUIZZES, LABS, acronymsList, DOMAINS_PAGE, QUIZ_BANK, PRACTICE_EXPLANATIONS, LEARN_MODULES, LEARN_LABS };
