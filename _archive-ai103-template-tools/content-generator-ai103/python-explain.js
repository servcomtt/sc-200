'use strict';

const Learn = require('./foundry-learn-samples');

/** One human-readable explanation per source line (same length as split lines). */
function explainPythonLines(code) {
  const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
  const ctx = { prev: '' };
  return lines.map((line, i) => explainLine(line, i, lines, ctx));
}

function explainLine(line, index, allLines, ctx) {
  const trimmed = line.trim();
  const indent = line.match(/^\s*/)[0].length;

  const learnExp = Learn.explainLineFromLearn(line);
  if (learnExp) return learnExp;

  if (!trimmed) {
    return 'Blank line — separates logical steps for readability.';
  }

  if (trimmed.startsWith('#')) {
    return explainComment(trimmed);
  }

  if (/^from\s+/.test(trimmed)) return explainFromImport(trimmed);
  if (/^import\s+/.test(trimmed)) return explainImport(trimmed);

  if (/^class\s+/.test(trimmed)) {
    const name = trimmed.match(/^class\s+(\w+)/)?.[1] || 'class';
    return `Defines class ${name} — a reusable blueprint for objects and behavior.`;
  }

  if (/^async\s+def\s+/.test(trimmed)) {
    const name = trimmed.match(/^async\s+def\s+(\w+)/)?.[1] || 'coroutine';
    return `Defines async function ${name}() — allows non-blocking I/O (common in agent runtimes).`;
  }

  if (/^def\s+/.test(trimmed)) {
    const name = trimmed.match(/^def\s+(\w+)/)?.[1] || 'function';
    return `Defines function ${name}() — encapsulates logic the app or agent can call.`;
  }

  if (/^if\s+/.test(trimmed) || /^elif\s+/.test(trimmed) || /^else\s*:/.test(trimmed)) {
    return 'Conditional branch — runs only when the condition is true (or else branch).';
  }

  if (/^for\s+/.test(trimmed)) {
    return 'Loop — repeats the block for each item in the iterable.';
  }

  if (/^while\s+/.test(trimmed)) {
    return 'Loop — repeats while the condition remains true.';
  }

  if (/^try\s*:/.test(trimmed)) return 'Starts try block — catches errors in the following code.';
  if (/^except\s+/.test(trimmed)) return 'Handles exceptions raised in the matching try block.';
  if (/^raise\s+/.test(trimmed)) return 'Raises an error — stops execution and signals failure (e.g., blocked content).';
  if (/^return\s+/.test(trimmed)) return 'Returns a value to the caller and exits the function.';

  if (/^with\s+/.test(trimmed)) {
    return 'Context manager — ensures resources are opened and closed safely.';
  }

  if (trimmed.includes('AIProjectClient(')) {
    return 'Creates a Foundry project client — entry point for models, agents, and tools in your project.';
  }
  if (trimmed.includes('.get_openai_client()')) {
    return 'Gets an OpenAI-compatible client scoped to your Foundry project (keyless via DefaultAzureCredential).';
  }
  if (trimmed.includes('DefaultAzureCredential()')) {
    return 'Uses Microsoft Entra ID keyless auth — no API keys in code (assign Cognitive Services User on the resource).';
  }
  if (trimmed.includes('os.environ[')) {
    const key = trimmed.match(/os\.environ\[["']([^"']+)["']\]/);
    return key
      ? `Reads ${key[1]} from environment variables — keeps secrets and endpoints out of source control.`
      : 'Reads a configuration value from environment variables.';
  }
  if (trimmed.includes('endpoint=')) {
    return 'Sets the service endpoint URL (project, Content Safety, Speech, etc.).';
  }
  if (trimmed.includes('credential=')) {
    return 'Passes the credential used to obtain access tokens for Azure services.';
  }
  if (/\.responses\.create\(/.test(trimmed)) {
    return 'Calls the Foundry Responses API — unified entry point for chat, tools, and structured output.';
  }
  if (/\.chat\.completions\.create\(/.test(trimmed)) {
    return 'Calls Chat Completions — legacy text-only API (Responses API is preferred for new apps).';
  }
  if (trimmed === ')' || trimmed === '],' || trimmed === '},' || trimmed === '})') {
    return 'Closes the preceding function call, list, or dictionary argument list.';
  }
  if (/^model=/.test(trimmed)) {
    return 'Specifies the deployment or model name to invoke (e.g., gpt-4.1).';
  }
  if (/^input=/.test(trimmed) || trimmed.startsWith('input=[')) {
    return 'User/system messages or prompt text sent to the model.';
  }
  if (/temperature=/.test(trimmed)) {
    return 'Controls randomness — lower values (e.g., 0.2) give focused, repeatable answers.';
  }
  if (/top_p=/.test(trimmed)) {
    return 'Nucleus sampling — limits token choice to the top probability mass.';
  }
  if (/max_output_tokens=/.test(trimmed) || /max_tokens=/.test(trimmed)) {
    return 'Caps response length — helps control latency and cost.';
  }
  if (/tools=\[/.test(trimmed) || /"type":\s*"web_search"/.test(trimmed)) {
    return 'Declares platform tools (web search, code interpreter, file search, etc.) for the model to use.';
  }
  if (/\.agents\.create_version\(/.test(trimmed)) {
    return 'Creates a new agent version with PromptAgentDefinition (Agents v2 — Learn quickstart pattern).';
  }
  if (/PromptAgentDefinition\(/.test(trimmed)) {
    return 'Declarative agent definition object — model, instructions, and optional tools.';
  }
  if (/PROJECT_ENDPOINT\s*=/.test(trimmed)) {
    return 'Project endpoint copied from the Foundry portal (https://resource.ai.azure.com/api/projects/name).';
  }
  if (/conversations\.create\(/.test(trimmed)) {
    return 'Creates a conversation resource for multi-turn agent chat via the Responses API.';
  }
  if (/extra_body=\{/.test(trimmed)) {
    return 'Extra request fields — agent_reference routes the call through a named Foundry agent.';
  }
  if (/AgentsClient\(/.test(trimmed)) {
    return 'Creates the Foundry Agent Service client — used to define and run agents.';
  }
  if (/ContentSafetyClient\(/.test(trimmed)) {
    return 'Creates an Azure AI Content Safety client — moderates text/images before or after model calls.';
  }
  if (/AnalyzeTextOptions\(/.test(trimmed)) {
    return 'Wraps the user text to analyze for harm categories and severity scores.';
  }
  if (/analyze_text\(/.test(trimmed)) {
    return 'Sends text to Content Safety — returns severity per harm category.';
  }
  if (/AzureKeyCredential\(/.test(trimmed)) {
    return 'Authenticates with an API key (samples often use keys; production prefers keyless auth).';
  }
  if (/TextAnalyticsClient\(/.test(trimmed)) {
    return 'Client for Azure AI Language — NER, sentiment, key phrases, and more.';
  }
  if (/DocumentIntelligenceClient\(/.test(trimmed)) {
    return 'Client for Azure AI Document Intelligence — extracts text, tables, and fields from documents.';
  }
  if (/ContentUnderstandingClient\(/.test(trimmed)) {
    return 'Client for Azure AI Content Understanding — structured extraction from multimodal content.';
  }
  if (/TextTranslationClient\(/.test(trimmed)) {
    return 'Client for Azure AI Translator — translates text between languages.';
  }
  if (/VoiceLiveClient\(/.test(trimmed)) {
    return 'Client for Azure AI Voice Live — real-time speech interaction with models.';
  }
  if (/speechsdk\./.test(trimmed) || /SpeechConfig\(/.test(trimmed)) {
    return 'Azure AI Speech SDK — configures speech-to-text or text-to-speech.';
  }
  if (/SequentialOrchestrator\(/.test(trimmed)) {
    return 'Orchestrates multiple agents in sequence — output of one feeds the next.';
  }
  if (/AzureAIAgentClient\(/.test(trimmed)) {
    return 'Agent Framework client — connects your code to Foundry-hosted agents.';
  }
  if (/A2AServer\(/.test(trimmed)) {
    return 'Hosts an Agent-to-Agent (A2A) endpoint so other agents can call this one.';
  }
  if (/\.create_agent\(/.test(trimmed) || /\.agents\./.test(trimmed)) {
    return 'Agent Service API — creates or updates an agent definition in your project.';
  }
  if (/print\(/.test(trimmed)) {
    if (/output_text/.test(trimmed)) return 'Prints the model response text from a Responses API call.';
    if (/choices/.test(trimmed)) return 'Prints the model message content from Chat Completions.';
    return 'Prints output to the console — useful for debugging and learning samples.';
  }
  if (/json\.dumps\(/.test(trimmed)) {
    return 'Serializes a Python object to JSON — helpful for inspecting request payloads.';
  }
  if (/^response\s*=/.test(trimmed)) {
    return 'Stores the API response object — read fields like output_text or choices next.';
  }
  if (/^openai\s*=/.test(trimmed) || /^client\s*=/.test(trimmed)) {
    return 'Stores the client instance used for subsequent API calls.';
  }
  if (/^project\s*=/.test(trimmed)) {
    return 'Stores the Foundry project client for later calls.';
  }
  if (/^result\s*=/.test(trimmed) || /^analysis\s*=/.test(trimmed)) {
    return 'Stores the service response for further processing or validation.';
  }
  if (/^messages\s*=/.test(trimmed)) {
    return 'Builds the chat message list (system/user/assistant roles) for the model.';
  }
  if (/^request\s*=/.test(trimmed) || /^\w+\s*=\s*\{/.test(trimmed)) {
    return 'Builds a dictionary — groups related parameters (model, messages, tools, etc.).';
  }
  if (/^\s*["']role["']/.test(trimmed) || /"role":/.test(trimmed)) {
    return 'Message role — system (instructions), user (question), or assistant (reply).';
  }
  if (/^\s*["']content["']/.test(trimmed) || /"content":/.test(trimmed)) {
    return 'Message body text sent to or returned from the model.';
  }
  if (/severity\s*>=/.test(trimmed)) {
    return 'Compares Content Safety severity — Medium (4) and High (6) often trigger blocks.';
  }
  if (/for\s+\w+\s+in/.test(trimmed)) {
    return 'Iterates over a collection — processes each item in the loop body.';
  }
  if (/^\s+\w+\s*=/.test(line) && indent > 0) {
    return 'Named parameter or variable assignment inside a function call or block.';
  }
  if (trimmed.endsWith(':') && !trimmed.startsWith('#')) {
    return 'Starts a block — indented lines below belong to this statement.';
  }
  if (trimmed.endsWith(',') || trimmed.endsWith('(')) {
    return 'Continues a multi-line statement — more arguments or items follow.';
  }

  ctx.prev = trimmed;
  return `Line ${index + 1}: ${trimmed.length > 60 ? 'Part of the sample script — see surrounding lines for full context.' : 'Executes this step in the sample workflow.'}`;
}

function explainComment(text) {
  const c = text.slice(1).trim();
  if (/portal|Portal/i.test(c)) return `Comment: ${c} — portal steps when UI is easier than code.`;
  if (/conceptual|simulated|no network/i.test(c)) return `Comment: ${c} — this sample does not call live Azure services.`;
  if (/Foundry|Azure|agent|MCP|A2A|RAG/i.test(c)) return `Comment: ${c} — notes how this fits the Azure AI / Foundry workflow.`;
  return `Comment: ${c}`;
}

function explainFromImport(line) {
  if (line.includes('azure.identity')) {
    return 'Imports Microsoft Entra / Azure identity helpers (DefaultAzureCredential for keyless auth).';
  }
  if (line.includes('azure.ai.projects')) {
    return 'Imports the Foundry project SDK — AIProjectClient connects to your Foundry project.';
  }
  if (line.includes('azure.ai.agents')) {
    return 'Imports the Foundry Agent Service SDK — create and run agents programmatically.';
  }
  if (line.includes('contentsafety')) {
    return 'Imports Azure AI Content Safety — text/image moderation APIs.';
  }
  if (line.includes('textanalytics')) {
    return 'Imports Azure AI Language (Text Analytics) — NER, sentiment, key phrases.';
  }
  if (line.includes('documentintelligence')) {
    return 'Imports Azure AI Document Intelligence — OCR and structured document extraction.';
  }
  if (line.includes('contentunderstanding')) {
    return 'Imports Azure AI Content Understanding — multimodal extraction and Markdown output.';
  }
  if (line.includes('translation')) {
    return 'Imports Azure AI Translator text translation client.';
  }
  if (line.includes('voicelive')) {
    return 'Imports Azure AI Voice Live — speech + model interaction.';
  }
  if (line.includes('agent_framework')) {
    return 'Imports Microsoft Agent Framework — orchestration and Foundry agent hosting.';
  }
  if (line.includes('a2a')) {
    return 'Imports Agent-to-Agent (A2A) server types — expose agents to other agents.';
  }
  if (line.includes('openai')) {
    return 'Imports OpenAI-compatible client types used with Foundry model endpoints.';
  }
  return `Imports ${line.replace(/^from\s+/, '').split(/\s+/)[0]} — brings SDK types into scope.`;
}

function explainImport(line) {
  if (line.includes('azure.cognitiveservices.speech')) {
    return 'Imports Azure AI Speech SDK as speechsdk — speech-to-text and text-to-speech.';
  }
  if (line.includes('import os')) {
    return 'Imports os — access environment variables (e.g., PROJECT_ENDPOINT).';
  }
  if (line.includes('import json')) {
    return 'Imports json — serialize/deserialize JSON for requests and debugging.';
  }
  return `Import statement — loads module: ${line.replace(/^import\s+/, '').split(/\s+/)[0]}.`;
}

function attachCodeExplanations(items) {
  return items.map(item => {
    if (!item.code) return item;
    return { ...item, codeExplain: explainPythonLines(item.code) };
  });
}

function enrichTopicsWithCodeExplain(topics) {
  const out = {};
  for (const [ch, slides] of Object.entries(topics)) {
    out[ch] = attachCodeExplanations(slides);
  }
  return out;
}

function enrichFlashcardsWithCodeExplain(flashcards) {
  const out = {};
  for (const [ch, cards] of Object.entries(flashcards)) {
    out[ch] = attachCodeExplanations(cards);
  }
  return out;
}

module.exports = {
  explainPythonLines,
  attachCodeExplanations,
  enrichTopicsWithCodeExplain,
  enrichFlashcardsWithCodeExplain,
};
