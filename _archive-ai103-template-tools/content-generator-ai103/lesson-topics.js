'use strict';

const { SAMPLES, responsesWithInput } = require('./foundry-learn-samples');

/** @typedef {{ lesson: string, title: string, paragraphs: string[], keypoint: string, code?: string }} LessonTopic */

/** @param {string} lesson @param {string} title @param {string[]} paragraphs @param {string} keypoint @param {string} [code] */
const TP = (lesson, title, paragraphs, keypoint, code) => {
  const topic = { lesson, title, paragraphs, keypoint };
  if (code) topic.code = code;
  return topic;
};

/** Bullet list for dense lesson prose (rendered as-is by the formatter). */
const BL = items => `<ul class="topic-bullets">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;

/** One Key Topic slide per Microsoft Learn module — teaches with official terms and worked examples. */
module.exports = {
  ch1: [
    TP(
      'Plan and prepare to develop AI solutions on Azure',
      'Microsoft Foundry and project setup',
      [
        `<strong>Artificial intelligence (AI)</strong> on Azure spans generative models that create new content and specialized services that classify, extract, translate, and search. <strong>Generative AI</strong> produces text, code, images, audio, or video from prompts; discriminative AI powers structured extraction, moderation, and retrieval. Before you write code, align the team on these terms and on which workloads belong in Foundry versus Foundry Tools.`,
        `<strong>Microsoft Foundry</strong> is a unified Azure platform-as-a-service for building, deploying, and governing AI applications and agents. It groups <strong>models</strong>, <strong>agents</strong>, and <strong>tools</strong> under one Azure resource provider namespace with shared role-based access control (RBAC), networking, monitoring, and Azure Policy. If your organization already has an <strong>Azure OpenAI</strong> resource, you can upgrade it to a Foundry resource and keep the same endpoint, API keys, and deployment state.`,
        `<strong>Foundry Tools</strong> are managed Azure AI services for perception and language that complement catalog models:`,
        BL([
          `<strong>Azure AI Language</strong>, <strong>Speech</strong>, <strong>Vision</strong>, <strong>Content Understanding</strong>, <strong>Document Intelligence</strong>, and <strong>Translator</strong>`,
          `Use them for extraction, moderation, speech, and search scenarios alongside Foundry models`,
        ]),
        `<strong>Developer tools and SDKs</strong> include the Foundry project SDK (<code>AIProjectClient</code>), OpenAI-compatible clients, SDKs for Python, C#, JavaScript/TypeScript, and Java, and the Visual Studio Code extension for agent development.`,
        `Work happens inside a <strong>Foundry project</strong> — the container for agents, evaluations, and files in the Foundry portal at <strong>https://ai.azure.com</strong>.`,
        BL([
          `Set <code>PROJECT_ENDPOINT</code> to <code>https://&lt;resource_name&gt;.ai.azure.com/api/projects/&lt;project_name&gt;</code> (copied from the Foundry portal welcome screen)`,
          `Authenticate with <strong>DefaultAzureCredential</strong> (Microsoft Entra ID keyless auth)`,
          `Assign the <strong>Cognitive Services User</strong> role on the Foundry resource so no API keys are stored in source control`,
          `Call catalog models and platform tools through the <strong>Responses API</strong> (file search, code interpreter, web search, memory, MCP servers)`,
          `Plan for <strong>responsible AI</strong> from day one — safety filters, evaluation, and governance are part of production readiness`,
        ]),
        `<strong>Current names and dates to recognize (verified October 2026):</strong>`,
        BL([
          `Older material may say <strong>Azure AI Studio</strong> or <strong>Azure OpenAI Studio</strong>; build and manage projects in the <strong>Microsoft Foundry portal</strong> today`,
          `<strong>Language Studio</strong> capabilities move into the Foundry portal; Language Studio is retired on <strong>March 20, 2027</strong>`,
          `<strong>Foundry (classic) agents</strong> are deprecated and retire on <strong>March 31, 2027</strong>; create new agents in the generally available Foundry Agent Service`,
          `<strong>Custom Vision</strong> and <strong>Image Analysis 3.2 / 4.0</strong> retire on <strong>September 25, 2028</strong>; plan migrations to multimodal models or Content Understanding`,
        ]),
      ],
      'Foundry unifies models, agents, and tools in one PaaS project. Connect with AIProjectClient + DefaultAzureCredential; call models through the Responses API per Learn quickstart.',
      SAMPLES.responsesCall
    ),
    TP(
      'Select, deploy, and evaluate Microsoft Foundry models',
      'Model catalog, deployment, and evaluation',
      [
        `<strong>Explore the model catalog</strong> in the Foundry portal to compare more than 1,900 foundation, reasoning, small, multimodal, and domain-specific models from Microsoft, OpenAI, Anthropic, Meta, Mistral, and others. Review each model's <strong>model card</strong> and public <strong>benchmarks</strong> (capability, reasoning, latency, and cost) when shortlisting — for example GPT-5 for the hardest reasoning, GPT-4.1 for production balance, GPT-4.1 mini for high-throughput chat, and Phi-4 as a small language model (SLM) for edge scenarios.`,
        `To serve traffic you <strong>deploy models to endpoints</strong> with chosen capacity (tokens per minute quota). Alternatively, <strong>instant access (preview)</strong> lets you call supported models by name without creating a deployment first. Invoke deployments with <strong>Microsoft Entra ID keyless authentication</strong> via <code>DefaultAzureCredential</code> — assign the <strong>Cognitive Services User</strong> role on the Foundry resource so local dev and managed identities can obtain tokens with scope <code>https://ai.azure.com/.default</code>.`,
        `Before promoting a deployment to production, <strong>evaluate model performance</strong> in the Foundry portal or SDK on representative prompts — measure quality, groundedness, latency, and cost. Example: deploy GPT-4.1 for a policy Q&amp;A bot, run an evaluation set of 200 internal questions, compare scores against GPT-4.1 mini, and pick the tier that meets accuracy targets within budget.`,
        `<strong>Deployment types</strong> decide where inference runs and how you pay:`,
        BL([
          `<strong>Global Standard</strong> — the default; pay per token and route to the best available capacity worldwide`,
          `<strong>Data Zone Standard</strong> — keeps processing inside a defined data zone (for example the EU) for data residency needs`,
          `<strong>Provisioned (PTU)</strong> — reserved throughput for predictable, latency-sensitive production traffic`,
          `<strong>Global Batch / Data Zone Batch</strong> — asynchronous jobs at about 50% lower cost than Standard, for large offline workloads`,
          `<strong>Developer</strong> — for evaluating fine-tuned models; no SLA, so never use it for production`,
        ]),
        `<strong>Quota and rate limits.</strong> Quota is assigned per deployment as <strong>tokens per minute (TPM)</strong>, with a matching <strong>requests per minute (RPM)</strong> limit. When you exceed it the service returns <strong>HTTP 429</strong> with a <code>retry-after-ms</code> header, so clients should retry with exponential backoff. The rate-limit estimate includes your <code>max_tokens</code> setting, so an oversized value consumes quota even if the reply is short. RPM is enforced over short windows (1 to 10 seconds), which means a burst can return 429 while the per-minute total still looks fine.`,
        `Retired model versions such as <strong>gpt-35-turbo</strong> can't be deployed for new work; choose a current model from the catalog and check the model's retirement date before you commit to it.`,
      ],
      'Use the catalog and model cards to shortlist models, deploy with quota/capacity (or instant access), authenticate with Microsoft Entra ID keyless auth, then evaluate before production.',
      responsesWithInput('Summarize our refund policy.')
    ),
    TP(
      'Implement a responsible generative AI solution in Microsoft Foundry',
      'Content Safety, guardrails, and the responsible AI lifecycle',
      [
        `<strong>Azure AI Content Safety</strong> moderates text and images across four harm categories with severity scores of <strong>0 (Safe), 2 (Low), 4 (Medium), 6 (High)</strong>:`,
        BL([
          `<strong>Hate &amp; fairness</strong>`,
          `<strong>Sexual</strong>`,
          `<strong>Self-harm</strong>`,
          `<strong>Violence</strong>`,
        ]),
        `Default Azure OpenAI guardrails block prompts and completions at Medium and above. You configure thresholds per category and apply filters to both user input and model output.`,
        `<strong>Prompt Shields</strong> protects against prompt injection:`,
        BL([
          `<strong>Jailbreak (direct)</strong> attacks in user prompts`,
          `<strong>Indirect (cross-domain) prompt injection</strong> hidden inside documents or image text — a critical risk for RAG apps`,
        ]),
        `<strong>Groundedness detection</strong> checks whether an answer is supported by supplied sources; <strong>groundedness correction</strong> can rewrite unsupported text. The <strong>Task adherence API</strong> flags when an agent invokes tools in ways misaligned with the user's request.`,
        `Microsoft's responsible generative AI lifecycle follows five stages:`,
        `<ol class="topic-steps"><li><strong>Plan</strong> the solution</li><li><strong>Map</strong> potential harms</li><li><strong>Measure</strong> them with evaluators and safety tests</li><li><strong>Mitigate</strong> with guardrails and filters</li><li><strong>Manage</strong> behavior in production with continuous evaluation and trace logging</li></ol>`,
        `<div class="topic-example"><div class="topic-example-label">Example</div><p class="topic-text">A customer-facing chatbot runs Content Safety on input, Prompt Shields on ingested PDFs, groundedness detection on answers, and Application Insights tracing for audit.</p></div>`,
        `<strong>Severity details.</strong> Text is scored on an eight-level scale (0–7) that the API trims to 0, 2, 4, and 6 by default; image analysis returns only 0, 2, 4, and 6. The default content filter blocks <strong>Medium</strong> and higher on both prompts and completions. Prompt Shields jailbreak detection runs on <strong>prompts</strong>; <strong>protected material</strong> detection runs on <strong>completions</strong>.`,
        `<strong>Built-in evaluators</strong> in Foundry measure quality and risk before and after release:`,
        BL([
          `<strong>RAG</strong> — retrieval, groundedness, groundedness pro, relevance, response completeness`,
          `<strong>Agents</strong> — intent resolution, task adherence, tool call accuracy`,
          `<strong>Risk and safety</strong> — hate and unfairness, sexual, violence, self-harm, protected material, indirect attack, code vulnerability`,
        ]),
        `Run evaluations in your <strong>CI/CD pipeline</strong> so every prompt, model, or tool change is scored before it reaches production.`,
      ],
      'Layer Content Safety, Prompt Shields, groundedness detection, and continuous evaluation across the plan → map → measure → mitigate → manage lifecycle.',
      `from azure.ai.contentsafety import ContentSafetyClient
from azure.ai.contentsafety.models import AnalyzeTextOptions
from azure.core.credentials import AzureKeyCredential

client = ContentSafetyClient(endpoint, AzureKeyCredential(key))
result = client.analyze_text(AnalyzeTextOptions(text=user_prompt))
for item in result.categories_analysis:
    if item.severity >= 4:
        raise ValueError("Blocked: " + item.category.name)`
    )
  ],
  ch2: [
    TP(
      'Develop a generative AI chat app with Microsoft Foundry',
      'Building a chat app with the Responses API',
      [
        `Start in the Foundry <strong>model playground</strong> to iterate on prompts, compare deployments, and validate output before you write application code. Then <strong>choose an endpoint and SDK</strong>: connect your app to the project endpoint with <code>DefaultAzureCredential</code> or an API key and call the <strong>Responses API</strong> — Foundry's recommended unified entry point for new apps.`,
        `A generative chat application sends <strong>input</strong> messages through the Responses API and reads <strong>output_text</strong> (or structured output when you request a schema). Legacy <strong>Chat Completions</strong> still works for text-only chat, but new apps should prefer Responses so platform tools can be added later without rewriting the client.`,
        `For deterministic business summaries — compliance digests, policy excerpts, ticket triage — set a low <strong>temperature</strong> (for example 0.2) and a focused system message that defines role, tone, and output format. Example: Contoso builds an internal HR assistant that loads the project endpoint from environment variables, scopes the system prompt to HR policy, and displays answers in a web UI with centralized tracing and Content Safety policies.`
      ],
      'Use the Responses API with project endpoint + credential; tune temperature and system prompts for task type; prefer Responses over legacy Chat Completions for new apps.',
      SAMPLES.chatAppHr
    ),
    TP(
      'Develop generative AI apps that use tools',
      'Platform tools and tool-augmented generation',
      [
        `Foundry ships built-in <strong>platform tools</strong> you attach to Responses calls or agents:`,
        BL([
          `<strong>code_interpreter</strong> — runs Python in a sandbox`,
          `<strong>web_search</strong> — live web results`,
          `<strong>file_search</strong> — searches uploaded or indexed files`,
          `<strong>function</strong> — your custom code via JSON schemas`,
        ]),
        `The runtime decides when to invoke a tool, executes it, and feeds results back to the model until the task completes.`,
        `Tool-augmented flows extend the model beyond plain text generation. Example: a financial analyst app attaches <strong>code_interpreter</strong> and <strong>file_search</strong> so the model can pull numbers from uploaded spreadsheets and run calculations in Python rather than guessing. Each tool is declared in the <strong>tools</strong> array of the Responses request; vector store IDs connect <strong>file_search</strong> to indexed content.`,
        `Custom <strong>function</strong> tools require schemas defined through the SDK or REST — the Foundry portal can execute function tools but cannot edit their definitions. Design clear tool names, descriptions, and parameter schemas so the model selects the right tool at each step.`
      ],
      'Attach code_interpreter, web_search, file_search, and function tools to Responses or agents; the runtime orchestrates multi-step tool use automatically.',
      SAMPLES.toolsCall
    ),
    TP(
      'Optimize generative AI model performance with Microsoft Foundry',
      'Prompt engineering, RAG, fine-tuning, and parameters',
      [
        `Optimize generative apps in layers:`,
        BL([
          `<strong>Prompt engineering</strong> — clear instructions, few-shot examples, and output schemas (fastest iteration path)`,
          `<strong>Retrieval-augmented generation (RAG)</strong> — grounds answers in your indexed content when the model lacks private knowledge`,
          `<strong>Fine-tuning</strong> — adapts model behavior on your examples when prompts and retrieval cannot reliably enforce tone, format, or domain vocabulary at scale`,
        ]),
        `<strong>Model parameters</strong> shape randomness and length. Lower <strong>temperature</strong> and <strong>top_p</strong> produce focused, repeatable output; higher values increase variety. Use <strong>max_output_tokens</strong> to cap cost and response size. <strong>Model routing</strong> in the Responses API can send requests to different deployments by name or automatically based on workload.`,
        `Example optimization path for a support bot: start with prompt-only GPT-4.1 mini for FAQ volume; add hybrid Azure AI Search retrieval when answers need policy documents; fine-tune only if the bot must always return a strict JSON schema with custom field names. Run Foundry evaluations after each change to compare groundedness and latency.`
      ],
      'Combine prompts, RAG, and fine-tuning deliberately; tune temperature/top_p/max tokens; evaluate after each optimization step.',
      SAMPLES.optimizeParams
    ),
    TP(
      'Develop AI agents with Microsoft Foundry and Visual Studio Code',
      'Agent anatomy and creation',
      [
        `The <strong>Microsoft Foundry Agent Service</strong> hosts agents that combine a model, instructions, and tools. <strong>Understand development approaches</strong>: declarative agents configured in the portal versus hosted agents with custom Python or C# logic. <strong>Build your first agent</strong> in the portal or with <strong>AIProjectClient</strong> and <code>project.agents.create_version()</code>, then <strong>set up Visual Studio Code</strong> with the Foundry extension to configure, test, and manage agents locally.`,
        `In VS Code you can <strong>extend agent capabilities with tools</strong> (file search, function calling, MCP), run interactive tests, and <strong>deploy and integrate</strong> versioned agent endpoints into apps. Unlike a simple chatbot, an agent can call tools, retrieve knowledge, and act across multiple steps — sometimes without a chat UI, triggered by events in the background.`,
        `Example: Contoso creates agent <em>billing-helper</em> with GPT-4.1, instructions to answer only from company billing policy, and a <strong>file_search</strong> tool pointed at an indexed policy folder. After testing in VS Code, they publish a versioned endpoint for the customer portal integration.`,
        `<strong>Agent Service limits to remember:</strong>`,
        BL([
          `Up to <strong>128 tools</strong> per agent and <strong>1,000 versions</strong> per agent`,
          `Files: up to <strong>512 MB</strong> each, <strong>10,000 files</strong> and <strong>300 GB</strong> total per project`,
          `Vector store files: up to <strong>2,000,000 tokens</strong> per file`,
          `Threads: up to <strong>100,000 messages</strong>; each message up to <strong>1,500,000 characters</strong>`,
        ]),
      ],
      'Agent = model + instructions + tools. Choose declarative (portal) or hosted (code) agents; create with AIProjectClient + create_version and test in VS Code.',
      SAMPLES.createAgentFileSearch
    ),
    TP(
      'Integrate custom tools into your agent',
      'Function calling and custom integrations',
      [
        `<strong>Function calling</strong> extends an agent with your application code. You define a function schema — name, description, and JSON parameters — the model decides when to call it and returns a structured request; your app executes the function and submits the output back; the agent uses the result to complete its response. The pattern: define tools → create agent → send prompt → execute and return → final response.`,
        `Alternatives to inline function schemas include <strong>OpenAPI tools</strong> (REST APIs described by OpenAPI documents) and <strong>Azure Functions</strong> invoked as agent tools. Function definitions are configured via SDK or REST; the portal runs function tools but does not edit their schemas. Agent runs expire after ten minutes, so return tool outputs promptly.`,
        `Example: a travel agent defines <code>get_weather(city)</code> with a JSON schema. When the user asks about Seattle, the model emits a function call; your backend calls a weather API, returns JSON; the agent synthesizes a packing recommendation from live data.`,
        `<strong>Schema and security practice.</strong> List mandatory parameters in a <code>required</code> array and set <code>strict: true</code> so the model must return arguments that match your schema. Treat function arguments and outputs as untrusted input — validate them, never return secrets in tool output, and give the calling identity least privilege. If the model asks for several functions in one turn, run each one and return all results together. The 10-minute run expiry covers total elapsed time, so long operations should return a status and be polled separately.`,
      ],
      'Function calling: schema → model requests call → your app executes → return output. Also integrate via OpenAPI tools or Azure Functions.',
      SAMPLES.createAgentFunction
    ),
    TP(
      'Integrate MCP Tools with Azure AI Agents',
      'Model Context Protocol (MCP) integration',
      [
        `The <strong>Model Context Protocol (MCP)</strong> standardizes how agents discover and call external tools through MCP servers. Instead of hard-coding every API wrapper in your app, you connect an agent to an MCP server and tools become discoverable at runtime — similar to plugging in a shared tool catalog.`,
        `In Foundry, add an MCP tool definition with <strong>server_label</strong>, <strong>server_url</strong>, and optional <strong>require_approval</strong> settings. Foundry supports full authentication for MCP connections. MCP complements built-in tools: use MCP when tools are maintained by another team or reused across projects; use function schemas for app-specific logic.`,
        `Example: an operations agent connects to an internal MCP server exposing Azure Resource Graph queries and ServiceNow ticket creation. The agent discovers both tools from one server URL rather than maintaining separate function definitions for each API.`,
        `<strong>Approvals and connections.</strong> <code>require_approval</code> defaults to <strong>always</strong>: before each MCP tool call the response contains an <code>mcp_approval_request</code> item, and your app must approve it before the call runs. Relax approval only for trusted servers, and use <code>allowed_tools</code> to expose only the tools the agent needs. Store server credentials in a project connection and reference it with <code>project_connection_id</code> rather than putting keys in code.`,
      ],
      'MCP servers expose discoverable tools to Foundry agents — connect by server URL instead of hard-coding every API wrapper.',
      SAMPLES.createAgentMcp
    ),
    TP(
      'Build knowledge-enhanced AI agents with Foundry IQ',
      'Foundry IQ knowledge bases and citation-backed answers',
      [
        `<strong>Foundry IQ</strong> grounds agents in enterprise content with citation-backed answers. Configure <strong>data sources</strong> (SharePoint, web, Azure Blob Storage, and others), build a <strong>knowledge base</strong>, and tune retrieval settings — chunking, ranking, and top-k — so the agent cites the right passages.`,
        `Compared to hand-built Azure AI Search pipelines, IQ automates chunking, vectorization, and retrieval for agent scenarios. Attach an IQ knowledge tool to an agent so responses include references to source documents rather than unsupported claims. Instructions should require the agent to answer only from cited knowledge for regulated domains.`,
        `Example: a legal review agent connects IQ to a SharePoint library of contract templates. When asked about termination clauses, the agent retrieves relevant chunks, cites document names and sections, and refuses to speculate beyond retrieved content.`,
        `Under the hood, Foundry IQ uses <strong>knowledge bases</strong> made of one or more <strong>knowledge sources</strong> and runs <strong>agentic retrieval</strong> on Azure AI Search. Retrieval is <strong>permission-aware</strong>, so users see only content they can access, and answers carry citations. One knowledge base can be shared by many agents, and a <strong>reasoning effort</strong> setting (minimal, low, or medium) trades retrieval depth for latency and cost.`,
      ],
      'Foundry IQ: data sources → knowledge base → retrieval tuning → citation-backed agent answers with automated chunking and vectorization.',
      SAMPLES.createAgentIq
    ),
    TP(
      'Integrate your agent with Microsoft 365',
      'Publishing agents to Teams and Microsoft 365 Copilot',
      [
        `Foundry supports <strong>publishing agents</strong> to <strong>Microsoft Teams</strong> and <strong>Microsoft 365 Copilot</strong> directly from the portal once testing completes. Employees interact with the agent inside familiar M365 surfaces rather than a separate web app. For advanced customization — richer cards, proactive messages, and deeper Teams app manifests — use the <strong>Microsoft 365 Agents Toolkit</strong> in Visual Studio Code.`,
        `<strong>Work IQ</strong> lets agents access Microsoft 365 data (email, files, calendar) with appropriate user permissions so responses reflect organizational context. Permissions follow Entra ID consent and scoping rules; test integrated agents in a pilot Teams channel before broad rollout.`,
        `Example: Contoso publishes a project-status agent to a Teams channel. The agent uses Work IQ to summarize recent SharePoint status reports and answer questions about milestone dates, with citations back to the source documents.`,
        `When you publish, choose the audience: <strong>Just you</strong> for testing, or <strong>People in your organization</strong>, which requires an administrator to approve the agent in the <strong>Microsoft 365 admin center</strong> before users can find it.`,
      ],
      'Publish tested agents from Foundry to Teams/M365 Copilot; use M365 Agents Toolkit for advanced integration; Work IQ adds scoped M365 data access.',
      `# Foundry portal: Agent → Publish → Microsoft Teams → select app/channel
# Advanced: Microsoft 365 Agents Toolkit extension in VS Code
# Work IQ connector: grant scoped SharePoint/Outlook permissions`
    ),
    TP(
      'Build agent-driven workflows using Microsoft Foundry',
      'Foundry workflows and approval gates',
      [
        `<strong>Foundry workflows</strong> orchestrate agents, tools, and business logic as durable processes — visually in the portal or in code with the SDK. <strong>Identify workflow patterns</strong>: sequential handoffs, parallel research branches, and human-in-the-loop approval before high-impact actions. <strong>Add agents to a workflow</strong> as steps; use <strong>Power Fx</strong> expressions for conditional logic without full application code.`,
        `<strong>Maintain workflows in Microsoft Foundry</strong> with versioning, monitoring, and updates as agents and policies evolve. You can also <strong>use workflows in code</strong> when CI/CD or custom hosting requires programmatic definition alongside portal-authored flows.`,
        `Example: an escalation workflow receives a support ticket, runs a triage agent, routes high-severity cases to a specialist agent, pauses for manager approval before creating a ServiceNow incident, then notifies the customer. Each step is traceable in Application Insights.`,
        `Start from a template — <strong>human in the loop</strong>, <strong>sequential</strong>, or <strong>group chat</strong> — and store intermediate values in Power Fx variables that use the <code>System.</code> and <code>Local.</code> prefixes.`,
        `<strong>Change notice:</strong> the visual workflow designer and running workflows inside the Foundry portal are not supported after <strong>December 1, 2026</strong>. Define new workflows code-first (YAML hosted agents) or migrate them to Microsoft Agent Framework workflows, Azure Logic Apps, or A2A.`,
      ],
      'Workflows orchestrate agents, tools, and approvals as durable processes; Power Fx adds conditional logic without full code. The portal designer is unsupported after December 1, 2026 — define workflows in code.',
      `# Illustrative outline of a three-step flow; see Microsoft Learn for the current workflow YAML/SDK schema.
workflow = client.agents.create_workflow(
    name="escalation-flow",
    steps=[
        {"agent_id": triage_agent.id},
        {"agent_id": specialist_agent.id},
        {"approval": "manager"},
    ],
)`
    ),
    TP(
      'Develop an AI agent with Microsoft Agent Framework',
      'Microsoft Agent Framework SDK',
      [
        `The <strong>Microsoft Agent Framework</strong> is a code-first SDK (Python and C#) for building Azure AI agents with full control over logic, tools, and hosting. Use it when declarative portal agents are insufficient — for example, custom retry policies, complex state machines, or integration with existing .NET services.`,
        `Connect the framework to your Foundry project endpoint and model deployments. Agents created through the framework can still use Foundry tools, MCP servers, and published endpoints. The SDK complements Foundry Agent Service rather than replacing it — choose portal agents for speed, Agent Framework for depth.`,
        `Example: a research team builds agent <em>literature-reviewer</em> in Python with Agent Framework, wiring custom tools that query internal bibliographic APIs and enforce a structured JSON output schema for each paper summary.`
      ],
      'Agent Framework = code-first agents in Python/C# with full control; connects to Foundry endpoints, tools, and deployments.',
      `from agent_framework.azure import AzureAIAgentClient

client = AzureAIAgentClient(endpoint=endpoint, credential=credential)
agent = client.create_agent(
    name="literature-reviewer",
    instructions="Summarize papers using available research tools.",
    model="gpt-4.1",
)`
    ),
    TP(
      'Orchestrate a multi-agent solution using the Microsoft Agent Framework',
      'Multi-agent orchestration patterns',
      [
        `The Microsoft Agent Framework supports orchestration patterns for multi-agent solutions: <strong>concurrent</strong> (agents work in parallel), <strong>sequential</strong> (pipeline — each step depends on the prior output), <strong>group chat</strong> (agents share a thread and debate), <strong>handoff</strong> (control transfers to a specialist), and <strong>Magentic</strong> (a manager agent delegates subtasks).`,
        `In Foundry Agent Service, the <strong>A2A tool</strong> lets Agent A call Agent B while A retains control — B's answer returns to A. A <strong>multi-agent workflow</strong> transfers control so Agent B continues the conversation. Pick the pattern based on how context and control should flow.`,
        `Example: a <strong>SequentialOrchestrator</strong> runs triage → billing specialist → compliance reviewer for expense disputes. Each agent receives the prior agent's structured output as input, producing an auditable chain of reasoning.`
      ],
      'Match orchestration pattern to control flow: sequential pipelines, concurrent parallel work, handoff for specialists, group chat for debate, Magentic for manager-led delegation.',
      `from agent_framework.orchestration import SequentialOrchestrator

orchestrator = SequentialOrchestrator(agents=[triage_agent, specialist_agent])
result = await orchestrator.run(task="Analyze support ticket #4821.")`
    ),
    TP(
      'Discover Azure AI Agents with A2A',
      'Agent-to-Agent (A2A) protocol',
      [
        `The <strong>Agent-to-Agent (A2A) protocol</strong> lets agents call remote agents over a standard interface across service, tenant, or team boundaries. Implementation steps: <strong>define an A2A agent</strong>, implement an <strong>agent executor</strong> that handles incoming tasks, <strong>host an A2A server</strong>, and connect clients that dispatch work to remote agents.`,
        `A2A complements in-project Foundry workflows. Use it when a specialist agent lives in another team's service but must participate in a larger task — for example, a central orchestrator agent calling a finance team's pre-approved pricing agent hosted in their subscription.`,
        `Authentication and authorization follow Entra ID patterns for cross-service calls. Trace A2A interactions alongside local agent steps in Application Insights for end-to-end observability.`,
        `Foundry Agent Service includes a generally available <strong>A2A tool</strong> (A2A protocol 1.0) that connects a Foundry agent to a remote A2A endpoint. As with the tool pattern in multi-agent solutions, the calling agent keeps control of the conversation and receives the remote agent's answer.`,
      ],
      'A2A: define agent → implement executor → host server → connect clients for cross-boundary agent collaboration.',
      `from a2a.server import A2AServer

server = A2AServer(agent_executor=my_executor)
server.start(host="0.0.0.0", port=8080)
# Clients use the A2A SDK to send tasks to remote agents`
    )
  ],
  ch3: [
    TP(
      'Develop a vision-enabled generative AI application',
      'Multimodal chat with image input',
      [
        `Vision-enabled applications pass images alongside text to a <strong>multimodal model deployment</strong>. In the chat API, message content becomes an array of parts — a text part plus an <strong>image_url</strong> (HTTPS URL or base64 data URI). The model reasons about pixels and text together for visual question answering, document photo interpretation, and accessibility alt-text generation.`,
        `Apply <strong>Azure AI Content Safety</strong> to uploaded images before processing. Watch for <strong>indirect prompt injection</strong> — malicious instructions embedded as text inside images — which Prompt Shields detects in multimodal scenarios. Enforce size limits and supported formats per model documentation.`,
        `Example: a field-service app lets technicians photograph a server rack and ask "Which blade is in slot 3?" The multimodal model describes visible labels and answers relative to the photo, grounding the response in visual evidence rather than generic knowledge.`,
        `<strong>Limits.</strong> Each image can be up to <strong>20 MB</strong>, and a request can include up to <strong>10 images</strong>. The <code>detail</code> setting (<strong>low</strong>, <strong>high</strong>, or <strong>auto</strong>) trades token cost for fine visual detail.`,
      ],
      'Send text + image_url content parts to multimodal deployments; moderate uploads and scan for indirect injection in image text.',
      `response = client.chat.completions.create(
    model="gpt-4.1",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What equipment is shown?"},
            {"type": "image_url", "image_url": {"url": image_url}},
        ],
    }],
)`
    ),
    TP(
      'Generate images with AI',
      'Text-to-image generation and inpainting',
      [
        `Deploy a <strong>GPT-image series</strong> model (for example gpt-image-1 or gpt-image-1.5) and call the <strong>images.generate</strong> API with a text prompt, size, quality, and count (<code>n</code> from 1 to 10). DALL·E 3 was retired on March 4, 2026, so new work uses GPT-image models, which return images as base64 data (<code>b64_json</code>) rather than URLs. Generation is multimodal synthesis — you describe desired content and optionally provide reference media to steer style or composition.`,
        `<strong>Inpainting</strong> edits only a selected region: supply the source image, a <strong>mask</strong> (a PNG with the same dimensions whose transparent pixels mark the area to regenerate), and a prompt describing the replacement content. Mask-based editing preserves the rest of the image — useful for product photo retouching or replacing logos while keeping layout intact.`,
        `Apply responsible AI for visuals: run image moderation across the four Content Safety categories, enforce organizational visual policy (watermarks, prohibited symbols, brand guidelines), and use content credentials where required. Example: marketing generates variant ad backgrounds via inpainting while blocking disallowed imagery before publish.`
      ],
      'Generate with a GPT-image deployment and images.generate (base64 output); refine with inpainting + masks; enforce visual Content Safety and organizational policy on all outputs.',
      `import base64

result = client.images.generate(
    model="gpt-image-1",  # your GPT-image series deployment name
    prompt="Minimalist Azure cloud icon on white background",
    size="1024x1024",
    quality="high",
    n=1,
)
image_bytes = base64.b64decode(result.data[0].b64_json)`
    ),
    TP(
      'Generate videos with Microsoft Foundry',
      'Video generation with models such as Sora 2',
      [
        `Foundry supports <strong>video generation</strong> models such as <strong>Sora 2</strong>. <strong>Deploy a video generating model</strong>, submit a text prompt plus optional reference media, and poll job status until the clip is ready — from the portal or via Python. <strong>Generate video from a prompt</strong> by describing the scene; optionally anchor style with reference frames.`,
        `<strong>Generate video in Python</strong> with the Foundry video client: create a generation job, poll <code>status</code> until completion, and download the asset to blob storage. Treat generated video like images for responsible AI — moderate content, apply watermarks or content credentials where policy requires, and define retention rules.`,
        `Example: a training team generates a ten-second drone-style overview of a data center floor plan from a text prompt for an internal onboarding video, after Content Safety review approves the output.`,
        `Video generation is <strong>asynchronous</strong>: a job moves through <strong>queued</strong>, <strong>in_progress</strong>, and then <strong>completed</strong> or <strong>failed</strong>. Sora 2 clips are <strong>4, 8, or 12 seconds</strong> long at <strong>720x1280</strong> (portrait) or <strong>1280x720</strong> (landscape).`,
      ],
      'Deploy a video model (e.g., Sora 2), generate from prompts via portal or API, and apply the same visual RAI policies as image generation.',
      `job = client.videos.generate(
    model="sora-2",
    prompt="Drone shot over a modern data center at sunset",
)
video = client.videos.retrieve(job.id)
print(video.status)`
    ),
    TP(
      'Analyze images with Content Understanding',
      'Azure AI Content Understanding image analyzers',
      [
        `<strong>Azure AI Content Understanding</strong> (in Foundry Tools) extracts visual characteristics from images and video using configurable analyzers. The <strong>prebuilt-imageSearch</strong> analyzer produces a one-paragraph image description optimized for search and retrieval. When an image contains significant text (screenshots, scanned pages), use <strong>prebuilt-documentSearch</strong> instead.`,
        `Create an analyzer in the portal or SDK, then call <strong>analyze</strong> with image bytes or a blob URL. Results include structured fields, confidence scores, and Markdown or text representations suitable for indexing. This turns images into searchable, RAG-ready content.`,
        `Example: a retail catalog pipeline analyzes product photos with prebuilt-imageSearch, stores descriptions in Azure AI Search, and enables hybrid search over both product metadata and visual descriptions.`,
        `<strong>Prebuilt analyzer families:</strong>`,
        BL([
          `<strong>RAG analyzers</strong> — prebuilt-documentSearch, prebuilt-imageSearch, prebuilt-audioSearch, prebuilt-videoSearch`,
          `<strong>Content extraction</strong> — prebuilt-read and prebuilt-layout`,
          `<strong>Base analyzers</strong> — prebuilt-document, prebuilt-image, prebuilt-audio, prebuilt-video; custom analyzers derive from one of these four`,
          `<strong>Domain-specific</strong> — for example prebuilt-invoice, prebuilt-receipt, and prebuilt-idDocument`,
        ]),
      ],
      'Use prebuilt-imageSearch for photo descriptions and prebuilt-documentSearch for text-heavy images; output feeds search indexes and RAG pipelines.',
      `from azure.ai.contentunderstanding import ContentUnderstandingClient

client = ContentUnderstandingClient(endpoint, credential)
client.begin_create_analyzer("product-images", "prebuilt-imageSearch")
result = client.analyze("product-images", image_bytes)
print(result.contents[0].markdown)`
    ),
    TP(
      'Create a multimodal analysis solution with Azure Content Understanding',
      'Multimodal analyzers for documents, audio, and video',
      [
        `Content Understanding supports multimodal pipelines that combine <strong>OCR</strong>, <strong>layout analysis</strong>, and <strong>field extraction</strong> across documents, images, audio, and video in a single analyzer. Choose <strong>single-task</strong> pipelines for focused extraction or <strong>pro-mode</strong> pipelines when you need deeper multi-step analysis.`,
        `<strong>Content extraction</strong> returns text, tables, figures, and structured Markdown preserving document layout. <strong>Field extraction</strong> returns schema-aligned key-value fields with confidence scores and grounding spans pointing to source locations — critical for auditing automated decisions.`,
        `Example: an insurance intake analyzer processes uploaded accident photos plus PDF police reports in one pipeline, outputting Markdown for RAG and typed fields (date, location, vehicle ID) with confidence scores for straight-through processing when confidence exceeds threshold.`
      ],
      'Multimodal analyzers combine OCR, layout, and field extraction; pro-mode trades simplicity for depth; outputs include Markdown, fields, confidence, and spans.',
      `result = client.analyze(
    analyzer_id="claims-multimodal",
    input={"url": blob_url},
)
for field in result.fields:
    print(field.name, field.value, field.confidence)`
    ),
    TP(
      'Create an Azure Content Understanding client application',
      'Building a Content Understanding client in Python',
      [
        `A Content Understanding client application follows a repeatable pattern: authenticate with <strong>DefaultAzureCredential</strong>, create or select an <strong>analyzer</strong>, call <strong>analyze</strong> with document bytes or a URL, then parse JSON results for fields, spans, and confidence scores.`,
        `Use <strong>spans</strong> (source locations) and confidence scores to drive human review queues — route low-confidence fields to analysts while auto-accepting high-confidence extractions. Feed Markdown output into Azure AI Search indexers for RAG ingestion with layout preserved.`,
        `Example: Contoso's invoice pipeline analyzes PDF bytes, filters fields with confidence ≥ 0.85 for ERP posting, and sends lower-confidence line items to a review portal displaying the grounded span highlighted on the original PDF.`
      ],
      'Client flow: create analyzer → analyze bytes/URL → parse fields/spans/confidence → route by confidence to automation or human review.',
      `result = client.analyze(analyzer_id, document_bytes)
data = result.as_dict()
auto_post = [f for f in data["fields"] if f["confidence"] >= 0.85]
review = [f for f in data["fields"] if f["confidence"] < 0.85]`
    )
  ],
  ch4: [
    TP(
      'Analyze text with Azure Language in Foundry Tools',
      'Azure AI Language APIs',
      [
        `<strong>Azure AI Language</strong> (in Foundry Tools) provides deterministic NLP APIs: <strong>detect language</strong>, <strong>recognize entities</strong> (people, places, organizations, quantities), and <strong>recognize PII entities</strong> for redaction pipelines. These complement generative models when you need consistent, structured output without prompt variability.`,
        `Typical pipeline: detect language → extract entities or PII → pass redacted text to a summarization model. Language APIs return typed results with offsets and confidence — directly usable in compliance workflows. Example: Contoso processes support tickets by detecting language, redacting email addresses and phone numbers, then summarizing the redacted text with GPT-4.1.`,
        `Language services integrate with Azure AI Search enrichment skills and standalone microservices. Use them before generative steps when regulations require proven, repeatable NLP behavior.`,
        `<strong>Retirement notice:</strong> on <strong>March 31, 2029</strong> Azure Language retires key phrase extraction, sentiment analysis, custom text classification, conversational language understanding (CLU), custom question answering, orchestration workflow, summarization, and entity linking. Language detection, PII detection, Text Analytics for health, and named entity recognition continue. For retiring features, plan to use Foundry models or agents.`,
      ],
      'Language APIs: detect language, recognize entities, extract PII — use for deterministic NLP before or alongside generative prompts.',
      `from azure.ai.textanalytics import TextAnalyticsClient

ta = TextAnalyticsClient(endpoint, credential)
lang = ta.detect_language(["Bonjour, j'ai un problème"])[0]
entities = ta.recognize_entities(["Contoso hired Sarah in Seattle"])[0]
pii = ta.recognize_pii_entities(["Email: user@contoso.com"])[0]`
    ),
    TP(
      'Develop a text analysis agent with the Azure Language MCP server',
      'Language MCP server for agents',
      [
        `The <strong>Azure Language MCP server</strong> exposes Language service capabilities — detect language, extract entities, extract PII — as discoverable tools an agent can call at runtime. Instead of wrapping each Language API in custom function code, connect the MCP server and the agent selects NLP tools as needed.`,
        `Agent flow example: receive user message → Language MCP detects language → PII extraction tool redacts sensitive fields → summarization model produces a safe summary for logging. MCP standardizes tool discovery across agents and projects.`,
        `Configure the MCP tool in the agent definition with server URL and authentication. Combine Language MCP tools with Content Safety and generative models for end-to-end text analysis agents.`
      ],
      'Language MCP wraps detect-language, entity extraction, and PII tools for agent use — chain them before summarization or translation steps.',
      SAMPLES.createAgentLanguageMcp
    ),
    TP(
      'Develop a speech-capable generative AI application',
      'Audio input with multimodal models',
      [
        `Some multimodal models accept <strong>audio input</strong> for reasoning — enabling spoken questions, meeting excerpts, or voice notes as context without a separate transcription step. Configure modalities such as <strong>text</strong> and <strong>audio</strong> in the chat request alongside audio content parts.`,
        `For dedicated speech workloads at scale — batch transcription, custom vocabulary, telephony integrations — pair generative models with <strong>Azure AI Speech</strong> speech-to-text (STT) and text-to-speech (TTS). Speech service handles format conversion, diarization, and custom speech models trained on domain terms.`,
        `Example: a meeting assistant transcribes audio with Speech STT, passes the transcript to GPT-4.1 for action-item extraction, and optionally reads a summary aloud with neural TTS.`
      ],
      'Multimodal models accept audio for reasoning; Azure AI Speech handles dedicated STT/TTS, custom models, and scale-out transcription.',
      `response = client.chat.completions.create(
    model="gpt-4o-audio-preview",
    modalities=["text", "audio"],
    messages=[{"role": "user", "content": audio_input}],
)`
    ),
    TP(
      'Create speech-enabled apps with Azure Speech in Microsoft Foundry Tools',
      'Azure AI Speech STT and TTS',
      [
        `<strong>Azure AI Speech</strong> provides speech-to-text and text-to-speech through the Speech SDK. Configure subscription, region, and voice for synthesis — for example <strong>en-US-JennyNeural</strong> for natural English output. <strong>SSML</strong> (Speech Synthesis Markup Language) controls pronunciation, pauses, emphasis, and speaking rate.`,
        `<strong>Custom speech models</strong> improve recognition accuracy for domain vocabulary — medical terms, product codes, internal project names — by training on labeled audio. Batch transcription jobs process recorded files; real-time recognition supports live apps and agents.`,
        `Example: a drive-through prototype uses custom speech model trained on menu items, STT to capture orders, a generative model to confirm items, and TTS to read back the order with SSML-tuned phrasing.`
      ],
      'Speech SDK for STT/TTS; custom speech models for domain vocabulary; SSML controls synthesis prosody and pronunciation.',
      `import azure.cognitiveservices.speech as speechsdk

config = speechsdk.SpeechConfig(subscription=key, region=region)
config.speech_synthesis_voice_name = "en-US-JennyNeural"
synthesizer = speechsdk.SpeechSynthesizer(speech_config=config)
result = synthesizer.speak_text_async("Your order is ready.").get()`
    ),
    TP(
      'Develop a speech agent with the Azure Speech MCP server',
      'Speech MCP tools for agents',
      [
        `The <strong>Azure Speech MCP server</strong> exposes speech-to-text and text-to-speech as agent-callable tools. Connect it like any MCP tool — the agent can transcribe user audio, reason over text, and synthesize spoken replies through tool calls rather than bespoke SDK wiring in every app.`,
        `Combine Speech MCP with a reasoning model for voice-enabled agents that listen and speak. This differs from batch transcription jobs or one-shot TTS calls — the agent decides when to invoke speech tools during a multi-step task.`,
        `Example: a warehouse voice agent uses Speech MCP STT to capture spoken bin locations, queries inventory via a function tool, and uses TTS to confirm pick instructions aloud.`,
        `<strong>Requirements.</strong> The Azure Speech MCP tool needs the Agent Service <strong>Enterprise</strong> tier, an Azure Blob Storage container with a SAS URL for audio files, and a model that supports tool calling. It doesn't support network-secured Foundry resources.`,
      ],
      'Speech MCP exposes STT and TTS as agent tools — pair with a reasoning model for voice agents that invoke speech during multi-step tasks.',
      SAMPLES.createAgentSpeechMcp
    ),
    TP(
      'Develop an Azure Speech Voice Live Agent in Microsoft Foundry',
      'Voice Live API for real-time conversations',
      [
        `The <strong>Azure Voice Live API</strong> supports real-time, low-latency <strong>speech-in/speech-out</strong> sessions for conversational agents — distinct from one-shot TTS or batch STT. The Voice Live client library maintains a live audio session where the user speaks continuously and the agent responds with synthesized speech.`,
        `Voice Live agents combine streaming recognition, model reasoning, and streaming synthesis in one pipeline optimized for interactive voice experiences — customer service hotlines, hands-free field apps, and voice copilots. Hosted agents in Foundry can integrate Voice Live for production voice modalities.`,
        `Example: a banking voice assistant opens a Voice Live session, listens for "What's my checking balance?", retrieves account data via a secured function tool, and speaks the balance with neural TTS — all under two seconds round-trip in a pilot deployment.`,
        `Voice Live is <strong>fully managed</strong> and runs over <strong>WebSockets</strong>. It adds noise suppression, echo cancellation, end-of-turn detection, avatars, and function calling, so you don't have to assemble separate STT, LLM, and TTS services yourself.`,
      ],
      'Voice Live = persistent low-latency speech-in/speech-out sessions for conversational agents, not one-shot TTS calls.',
      `from azure.ai.voicelive import VoiceLiveClient

async with VoiceLiveClient(endpoint, credential) as session:
    await session.send_audio(mic_chunk)
    reply = await session.receive_audio()
    play(reply)`
    ),
    TP(
      'Translate text and speech with Microsoft Foundry Tools',
      'Azure Translator and speech translation',
      [
        `<strong>Azure Translator</strong> (in Foundry Tools) provides high-volume, consistent text translation across broad language coverage through the Text Translation client. Use it when you need predictable throughput and standardized output — product UI localization, document batch translation, and multilingual search indexes.`,
        `<strong>Speech translation</strong> extends translation to spoken language — recognize speech in one language and output text or speech in another. LLM-powered translation flows can adapt tone and context for marketing or conversational content where strict literal translation is insufficient.`,
        `Example: Contoso's public FAQ portal detects user language with Language API, translates support articles with Translator for ten locales, and uses LLM post-editing only for languages requiring cultural adaptation.`,
        `<strong>Limits.</strong> A text translation request can carry up to <strong>50,000 characters</strong>, counted across all target languages — 10,000 characters translated into five languages uses the whole allowance. Hourly throughput depends on tier: about <strong>2 million characters per hour</strong> on F0 and <strong>40 million per hour</strong> on S1.`,
      ],
      'Translator for scalable consistent text translation; speech translation for spoken input; LLM translation when tone and context adaptation matter.',
      `from azure.ai.translation.text import TextTranslationClient

translator = TextTranslationClient(credential, region)
response = translator.translate(
    body=[{"text": "Welcome to Contoso support"}],
    to_language=["fr", "de", "es"],
)
print(response[0].translations[0].text)`
    )
  ],
  ch5: [
    TP(
      'Extract data with Azure Document Intelligence',
      'Document Intelligence prebuilt and custom models',
      [
        `<strong>Azure AI Document Intelligence</strong> (formerly Form Recognizer) extracts text, tables, and key-value pairs from documents. Test interactively in <strong>Document Intelligence Studio</strong> with sample PDFs before integrating the SDK. <strong>Prebuilt models</strong> cover common forms — invoices, receipts, identity documents, business cards — without custom training.`,
        `<strong>Custom models</strong> train on your labeled documents when layouts are organization-specific. Document Intelligence excels at structured forms and typed fields; pair it with Content Understanding when you need multimodal Markdown output for broader RAG scenarios.`,
        `Example: accounts payable sends vendor PDF invoices through the prebuilt-invoice model, extracts InvoiceTotal and DueDate fields, and posts high-confidence results to ERP while flagging low-confidence line items for review.`,
        `<strong>Limits.</strong> Files can be up to <strong>500 MB</strong> on S0 but only <strong>4 MB</strong> on F0, and documents up to <strong>2,000 pages</strong> are analyzed (F0 processes only the first two pages). Custom template models train on up to <strong>500 pages / 50 MB</strong>; custom neural models on up to <strong>50,000 pages / 1 GB</strong>.`,
      ],
      'Document Intelligence Studio + prebuilt models for standard forms; custom models for proprietary layouts; extract typed fields with confidence scores.',
      `from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import AnalyzeDocumentRequest

client = DocumentIntelligenceClient(endpoint, credential)
poller = client.begin_analyze_document(
    "prebuilt-invoice", AnalyzeDocumentRequest(bytes_source=pdf_bytes)
)
result = poller.result()
print(result.documents[0].fields["InvoiceTotal"].value)`
    ),
    TP(
      'Create a knowledge mining solution with Azure AI Search',
      'Indexer pipelines, enrichment skills, and hybrid search',
      [
        `A classic <strong>knowledge mining</strong> pipeline on Azure AI Search: an <strong>indexer</strong> pulls documents from Azure Blob Storage or SharePoint → an enrichment <strong>skillset</strong> runs AI skills (OCR, entity recognition, image analysis, embedding generation) → enriched fields land in a searchable <strong>index</strong>, optionally mirrored to a <strong>knowledge store</strong> for analytics.`,
        `For RAG and agent retrieval, query with <strong>hybrid search</strong> (keyword BM25 plus vector similarity fused with Reciprocal Rank Fusion) and add a <strong>semantic ranker</strong> to rerank the top results by language understanding. Hybrid plus semantic ranking typically delivers the best grounding relevance.`,
        `Connect enriched indexes to generative apps via retrieval pipelines or agent <strong>file_search</strong> tools. Example: Contoso indexes ten years of engineering PDFs with OCR and entity skills, enables hybrid + semantic queries, and grounds an internal copilot that cites page numbers from retrieved chunks.`,
        `<strong>Query tuning.</strong> Hybrid search merges keyword and vector results with <strong>Reciprocal Rank Fusion (RRF)</strong>. The semantic ranker reranks the top <strong>50</strong> results, so set the vector query's <code>k</code> to 50 when you combine hybrid search with semantic ranking. With <strong>integrated vectorization</strong>, send a <code>kind: "text"</code> vector query and the search service vectorizes the query text using the index's configured vectorizer.`,
      ],
      'Indexer → enrichment skillset → search index (+ optional knowledge store); hybrid + semantic ranker for RAG; connect indexes to apps and agent file_search.',
      `# Pipeline (portal, ARM/Bicep, or SDK):
# dataSource(blob) → skillset(OcrSkill, EntityRecognitionSkill, EmbeddingSkill)
#   → index(content, entities, vector_field)
# Query: hybrid + semanticConfiguration for RAG retrieval`
    )
  ]
};
