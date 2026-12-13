'use strict';

const { SAMPLES, responsesWithInput } = require('./foundry-learn-samples');

/** @typedef {{ lesson: string, term: string, def: string, knowledge: string, code?: string }} LessonFlashcard */

/** @param {string} lesson @param {string} term @param {string} def @param {string} knowledge @param {string} [code] */
const FC = (lesson, term, def, knowledge, code) => {
  const card = { lesson, term, def, knowledge };
  if (code) card.code = code;
  return card;
};

/** One flashcard per Microsoft Learn module — term, knowledge, and Python where the lesson uses code. */
module.exports = {
  ch1: [
    FC(
      'Plan and prepare to develop AI solutions on Azure',
      'Connect to a Foundry project',
      'Use the Foundry SDK with DefaultAzureCredential and your project endpoint — no API keys in code.',
      'Foundry unifies models, agents, and tools under one PaaS. Upgrade Azure OpenAI resources to Foundry to keep endpoints and keys. Projects organize agents, evaluations, and files.',
      SAMPLES.connectProject
    ),
    FC(
      'Select, deploy, and evaluate Microsoft Foundry models',
      'Call a deployed model',
      'Create or use a model deployment, then invoke it through the Foundry project SDK with Microsoft Entra ID keyless auth.',
      'Use the catalog and benchmarks to pick a model. GPT-5 balances capability; GPT-4.1 balances cost; Phi-4 suits on-device/SLM scenarios. Assign Cognitive Services User on the Foundry resource; evaluate latency, quality, and cost before production.',
      responsesWithInput('Hello!')
    ),
    FC(
      'Implement a responsible generative AI solution in Microsoft Foundry',
      'Block harmful content with Content Safety',
      'Analyze text before and after the model runs; block or review by severity score across four harm categories.',
      'Plan → map harms → measure → mitigate → manage. Prompt Shields catch jailbreak and indirect injection. Groundedness detection flags unsupported answers. Default policy blocks severity Medium (4) and above.',
      `from azure.ai.contentsafety import ContentSafetyClient
from azure.ai.contentsafety.models import AnalyzeTextOptions, TextCategory
from azure.core.credentials import AzureKeyCredential

client = ContentSafetyClient(endpoint, AzureKeyCredential(key))
request = AnalyzeTextOptions(text=user_prompt)
result = client.analyze_text(request)
for item in result.categories_analysis:
    if item.severity >= 4:
        raise ValueError("Blocked: " + item.category.name)`
    )
  ],
  ch2: [
    FC(
      'Develop a generative AI chat app with Microsoft Foundry',
      'Responses API chat',
      'The Responses API is the unified entry point for generative apps — prefer it over legacy Chat Completions for new work.',
      'Configure endpoint + credential, send input messages, read output text. Connect the app to a Foundry project. Lower temperature for deterministic compliance summaries.',
      SAMPLES.chatAppHr
    ),
    FC(
      'Develop generative AI apps that use tools',
      'Attach platform tools',
      'Built-in tools extend the model: code_interpreter, web_search, file_search, and custom functions.',
      'The runtime picks tools per step, executes them, and returns results to the model. Function tools need schemas defined via SDK/REST (not editable in portal).',
      SAMPLES.toolsCall
    ),
    FC(
      'Optimize generative AI model performance with Microsoft Foundry',
      'Tune prompts and parameters',
      'Combine prompt engineering, RAG grounding, and optional fine-tuning; lower temperature for focused output.',
      'Prompt-only is fastest to iterate. RAG grounds answers in your data. Fine-tuning enforces consistent tone/format when prompts alone fail. Compare strategies before scaling.',
      SAMPLES.optimizeParams
    ),
    FC(
      'Develop AI agents with Microsoft Foundry and Visual Studio Code',
      'Create a Foundry agent',
      'An agent = model + instructions + tools. Create via AIProjectClient + create_version or the Foundry portal; test in VS Code with the Foundry extension.',
      'Hosted agents run your code on a managed runtime; declarative agents are prompt-based. Publish versioned endpoints to Teams or M365 when ready.',
      SAMPLES.createAgentFileSearch
    ),
    FC(
      'Integrate custom tools into your agent',
      'Function calling schema',
      'Define name, description, and JSON parameters; the model requests calls and your app executes them.',
      'Submit tool outputs before the 10-minute run expires. OpenAPI tools and Azure Functions are alternatives to inline function schemas.',
      SAMPLES.createAgentFunction
    ),
    FC(
      'Integrate MCP Tools with Azure AI Agents',
      'Connect an MCP server',
      'Model Context Protocol servers expose discoverable tools agents call at runtime.',
      'MCP standardizes tool discovery vs hard-coding every API. Foundry agents can attach MCP servers alongside built-in tools.',
      SAMPLES.createAgentMcp
    ),
    FC(
      'Build knowledge-enhanced AI agents with Foundry IQ',
      'Ground with Foundry IQ',
      'Configure data sources, build a knowledge base, and let the agent retrieve citation-backed passages.',
      'Foundry IQ automates chunking, vectorization, and retrieval compared to hand-built Search indexers. Answers should include citations to source content.',
      SAMPLES.createAgentIq
    ),
    FC(
      'Integrate your agent with Microsoft 365',
      'Publish to Teams',
      'Publish agents from Foundry to Teams/M365 Copilot; use M365 Agents Toolkit for advanced scenarios.',
      'Work IQ lets agents access M365 data with user permissions. Test integrated agents in Teams before broad rollout.',
      `# After agent is tested in Foundry portal:
# Publish → Microsoft Teams → select channel/app
# Advanced: use Microsoft 365 Agents Toolkit in VS Code
# Work IQ connector grants scoped M365 data access`
    ),
    FC(
      'Build agent-driven workflows using Microsoft Foundry',
      'Foundry workflows',
      'Orchestrate agents, tools, and approval gates visually or in code; Power Fx adds conditional logic.',
      'Workflows differ from a single agent loop — they coordinate multiple steps and human approvals as durable processes.',
      `# SDK (conceptual): define workflow with agent + approval steps
from azure.ai.projects import AIProjectClient

workflow = client.agents.create_workflow(
    name="escalation-flow",
    steps=[{"agent_id": agent.id}, {"approval": "manager"}],
)`
    ),
    FC(
      'Develop an AI agent with Microsoft Agent Framework',
      'Agent Framework SDK',
      'Microsoft Agent Framework provides a code-first way to build Azure AI agents with tools in Python or C#.',
      'Use when you need full control over agent logic beyond declarative portal agents. Connects to Foundry project endpoint and deployments.',
      `from agent_framework.azure import AzureAIAgentClient

client = AzureAIAgentClient(endpoint=endpoint, credential=credential)
agent = client.create_agent(
    name="researcher",
    instructions="Research topics using available tools.",
    model="gpt-4.1",
)`
    ),
    FC(
      'Orchestrate a multi-agent solution using the Microsoft Agent Framework',
      'Orchestration patterns',
      'Patterns: concurrent, sequential, group chat, handoff, and Magentic (manager-led).',
      'Handoff transfers control to another agent; A2A tool keeps the caller in control. Pick the pattern by how context and control should flow.',
      `from agent_framework.orchestration import SequentialOrchestrator

orchestrator = SequentialOrchestrator(agents=[triage_agent, specialist_agent])
result = await orchestrator.run(task="Analyze this support ticket.")`
    ),
    FC(
      'Discover Azure AI Agents with A2A',
      'A2A remote agent',
      'Define an agent, implement an executor, host an A2A server, and connect clients over the A2A protocol.',
      'Use A2A when the specialist agent lives in another service or boundary. Complements in-project workflows and the A2A tool in Foundry Agent Service.',
      `# Host side: implement agent executor + A2A server
from a2a.server import A2AServer

server = A2AServer(agent_executor=my_executor)
server.start(host="0.0.0.0", port=8080)
# Client: connect with A2A client SDK and send tasks`
    )
  ],
  ch3: [
    FC(
      'Develop a vision-enabled generative AI application',
      'Vision chat with image input',
      'Pass image URLs or base64 content alongside text to a multimodal deployment.',
      'Apply Content Safety on uploads. Watch for indirect prompt injection via text embedded in images.',
      `response = client.chat.completions.create(
    model="gpt-4.1",
    messages=[{
        "role": "user",
        "content": [
            {"type": "text", "text": "What is in this image?"},
            {"type": "image_url", "image_url": {"url": image_url}},
        ],
    }],
)`
    ),
    FC(
      'Generate images with AI',
      'Image generation API',
      'Call an image deployment with a text prompt and optional size/style parameters.',
      'Inpainting uses a mask to edit only part of an image. Enforce visual policy: watermarks, prohibited symbols, content moderation.',
      `result = client.images.generate(
    model="gpt-image-1",  # GPT-image series deployment (DALL-E 3 retired March 4, 2026)
    prompt="A minimalist Azure cloud icon on white",
    size="1024x1024",
    n=1,
)
image_b64 = result.data[0].b64_json  # GPT-image models return base64, not URLs`
    ),
    FC(
      'Generate videos with Microsoft Foundry',
      'Video generation (e.g., Sora 2)',
      'Deploy a video model and submit a prompt plus optional reference media from Python.',
      'Same RAI policies as images — moderate output, apply watermarks/content credentials where required.',
      `job = client.videos.generate(
    model="sora-2",
    prompt="A drone shot over a modern data center",
)
video = client.videos.retrieve(job.id)
print(video.status)`
    ),
    FC(
      'Analyze images with Content Understanding',
      'prebuilt-imageSearch analyzer',
      'Use Content Understanding analyzers for one-paragraph image descriptions; prebuilt-documentSearch when the image contains text.',
      'Configure analyzers in Foundry Tools. Results include structured fields and confidence scores.',
      `from azure.ai.contentunderstanding import ContentUnderstandingClient

client = ContentUnderstandingClient(endpoint, credential)
analyzer = client.begin_create_analyzer("img-analyzer", "prebuilt-imageSearch")
result = client.analyze("img-analyzer", image_bytes)
print(result.contents[0].markdown)`
    ),
    FC(
      'Create a multimodal analysis solution with Azure Content Understanding',
      'Multimodal analyzer pipeline',
      'Combine OCR, layout, and field extraction for documents, images, audio, and video in one analyzer.',
      'Single-task vs pro-mode pipelines trade simplicity for depth. Output Markdown preserves layout for RAG.',
      `result = client.analyze(
    analyzer_id="multimodal-analyzer",
    input={"url": blob_url},
)
for field in result.fields:
    print(field.name, field.value, field.confidence)`
    ),
    FC(
      'Create an Azure Content Understanding client application',
      'Analyze content in Python',
      'Create an analyzer, call analyze with bytes or URL, parse fields/spans/confidence from JSON.',
      'Use spans and confidence scores for auditing. Feed Markdown output into search indexes for RAG ingestion.',
      `import json
result = client.analyze(analyzer_id, document_bytes)
data = result.as_dict()
high_conf = [f for f in data["fields"] if f["confidence"] >= 0.85]
print(json.dumps(high_conf, indent=2))`
    )
  ],
  ch4: [
    FC(
      'Analyze text with Azure Language in Foundry Tools',
      'Detect language and entities',
      'Azure AI Language provides detect-language, NER, and PII extraction APIs in Foundry Tools.',
      'Use structured Language APIs before generative prompts when you need deterministic NLP. PII extraction supports redaction pipelines.',
      `from azure.ai.textanalytics import TextAnalyticsClient

ta = TextAnalyticsClient(endpoint, credential)
lang = ta.detect_language(["Bonjour le monde"])[0]
entities = ta.recognize_entities(["Contoso hired Sarah in Seattle"])[0]
pii = ta.recognize_pii_entities(["Email: user@contoso.com"])[0]`
    ),
    FC(
      'Develop a text analysis agent with the Azure Language MCP server',
      'Language MCP tools',
      'The Language MCP server wraps detect-language, entities, and PII as agent-callable tools.',
      'Agents can chain Language tools before summarization or translation. MCP enables discoverable NLP tools without custom wrappers.',
      SAMPLES.createAgentLanguageMcp
    ),
    FC(
      'Develop a speech-capable generative AI application',
      'Speech-capable model',
      'Some multimodal models accept audio input for reasoning; pair with Azure AI Speech for STT/TTS pipelines.',
      'Speech-capable models enable audio understanding; Speech service handles dedicated transcription and synthesis at scale.',
      `response = client.chat.completions.create(
    model="gpt-4o-audio-preview",
    modalities=["text", "audio"],
    messages=[{"role": "user", "content": audio_input}],
)`
    ),
    FC(
      'Create speech-enabled apps with Azure Speech in Microsoft Foundry Tools',
      'Speech STT and TTS',
      'Use Speech SDK for speech-to-text and text-to-speech; configure voice, format, and SSML for natural output.',
      'Custom speech models improve domain vocabulary recognition. SSML controls pronunciation, pauses, and emphasis.',
      `import azure.cognitiveservices.speech as speechsdk

speech_config = speechsdk.SpeechConfig(subscription=key, region=region)
speech_config.speech_synthesis_voice_name = "en-US-JennyNeural"
synthesizer = speechsdk.SpeechSynthesizer(speech_config=speech_config)
result = synthesizer.speak_text_async("Hello from Azure Speech.").get()`
    ),
    FC(
      'Develop a speech agent with the Azure Speech MCP server',
      'Speech MCP for agents',
      'Expose STT/TTS through the Speech MCP server so agents can speak and listen via tools.',
      'Combine Speech MCP with a reasoning model for voice agents. Distinct from batch transcription jobs.',
      SAMPLES.createAgentSpeechMcp
    ),
    FC(
      'Develop an Azure Speech Voice Live Agent in Microsoft Foundry',
      'Voice Live API',
      'Real-time speech-in/speech-out sessions with low latency using the Voice Live client library.',
      'Voice Live agents differ from one-shot TTS — they maintain a live audio session for conversational agents.',
      `from azure.ai.voicelive import VoiceLiveClient

async with VoiceLiveClient(endpoint, credential) as session:
    await session.send_audio(mic_chunk)
    reply = await session.receive_audio()
    play(reply)`
    ),
    FC(
      'Translate text and speech with Microsoft Foundry Tools',
      'Translator API',
      'Azure Translator for high-volume consistent text translation; Speech translation for spoken language.',
      'Use Translator for scale and consistency; LLM translation when you need tone/style adaptation.',
      `from azure.ai.translation.text import TextTranslationClient

translator = TextTranslationClient(credential, region)
response = translator.translate(
    body=[{"text": "Welcome to Contoso"}],
    to_language=["fr", "de"],
)
print(response[0].translations[0].text)`
    )
  ],
  ch5: [
    FC(
      'Extract data with Azure Document Intelligence',
      'Analyze documents',
      'Document Intelligence extracts text, tables, and key-values via prebuilt or custom models; test in Document Intelligence Studio.',
      'Prebuilt models cover invoices, receipts, IDs. Custom models train on your layouts. Complements Content Understanding for forms vs multimodal RAG.',
      `from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import AnalyzeDocumentRequest

client = DocumentIntelligenceClient(endpoint, credential)
poller = client.begin_analyze_document(
    "prebuilt-invoice", AnalyzeDocumentRequest(bytes_source=pdf_bytes)
)
result = poller.result()
print(result.documents[0].fields["InvoiceTotal"].value)`
    ),
    FC(
      'Create a knowledge mining solution with Azure AI Search',
      'Indexer + enrichment skills',
      'Indexer extracts blobs/SharePoint → AI skills enrich (OCR, entities) → searchable index + optional knowledge store.',
      'Hybrid + semantic ranker improves RAG grounding. Connect enriched indexes to agent file_search and classic RAG apps.',
      `# Conceptual Search indexer pipeline (ARM/Bicep or portal):
# dataSource → skillset(OcrSkill, EntityRecognitionSkill)
#   → index(fields: content, keyPhrases, vector)
# Query with hybrid + semantic ranker for RAG retrieval`
    )
  ]
};
