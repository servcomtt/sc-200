'use strict';

/**
 * Canonical Python samples aligned to Microsoft Learn Foundry docs:
 * - https://learn.microsoft.com/en-us/azure/foundry/what-is-foundry?tabs=python
 * - https://learn.microsoft.com/en-us/azure/foundry/quickstarts/get-started-code?tabs=python
 */

const ENDPOINT_COMMENT = '# Format: "https://resource_name.ai.azure.com/api/projects/project_name"';

const RESPONSES_CALL = `# Run a responses API call
response = openai.responses.create(
    model="gpt-5-mini",
    input="What is the size of France in square miles?",
)
print(f"Response output: {response.output_text}")`;

const PROJECT_CLIENT = `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"

# Create project and openai clients to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)
openai = project.get_openai_client()`;

const SAMPLES = {
  connectProject: `${PROJECT_CLIENT}
print("Connected to Foundry project")`,

  responsesCall: `${PROJECT_CLIENT}

${RESPONSES_CALL}`,

  chatApp: `${PROJECT_CLIENT}

# Run a responses API call with chat-style input
response = openai.responses.create(
    model="gpt-5-mini",
    input=[
        {"role": "system", "content": "You are a helpful assistant that answers general questions"},
        {"role": "user", "content": "How many PTO days do new hires receive?"},
    ],
)
print(f"Response output: {response.output_text}")`,

  chatAppHr: `${PROJECT_CLIENT}

# Run a responses API call with chat-style input
response = openai.responses.create(
    model="gpt-5-mini",
    input=[
        {"role": "system", "content": "You are Contoso HR assistant. Answer only HR policy questions."},
        {"role": "user", "content": "How many PTO days do new hires receive?"},
    ],
    temperature=0.2,
)
print(f"Response output: {response.output_text}")`,

  toolsCall: `${PROJECT_CLIENT}

# Run a responses API call with platform tools
response = openai.responses.create(
    model="gpt-5-mini",
    tools=[
        {"type": "web_search"},
        {"type": "code_interpreter"},
        {"type": "file_search", "vector_store_ids": ["YOUR_VECTOR_STORE_ID"]},
    ],
    input="Compare Q3 revenue from the uploaded spreadsheet to industry news.",
)
print(f"Response output: {response.output_text}")`,

  optimizeParams: `${PROJECT_CLIENT}

# Run a responses API call with generation parameters
response = openai.responses.create(
    model="gpt-5-mini",
    input="Summarize our refund policy in three bullet points.",
    temperature=0.2,
    top_p=0.9,
    max_output_tokens=800,
)
print(f"Response output: {response.output_text}")`,

  createAgent: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "your_agent_name"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="You are a helpful assistant that answers general questions",
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  createAgentFileSearch: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "billing-helper"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="Answer billing questions using company policy only.",
        tools=[{"type": "file_search"}],
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  createAgentFunction: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "travel-agent"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

weather_tool = {
    "type": "function",
    "function": {
        "name": "get_weather",
        "description": "Get current weather for a city",
        "parameters": {
            "type": "object",
            "properties": {"city": {"type": "string"}},
            "required": ["city"],
        },
    },
}

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="Help users plan travel using available tools.",
        tools=[weather_tool],
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  createAgentMcp: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "ops-agent"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

mcp_tool = {
    "type": "mcp",
    "server_label": "ops-tools",
    "server_url": "https://mcp.contoso.internal/mcp",
    "require_approval": "never",
}

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="Assist with operations tasks using MCP tools.",
        tools=[mcp_tool],
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  createAgentIq: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "legal-agent"
KNOWLEDGE_BASE_ID = "your_knowledge_base_id"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

iq_tool = {"type": "iq", "knowledge_base_id": KNOWLEDGE_BASE_ID}

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="Answer only from cited knowledge. Include source references.",
        tools=[iq_tool],
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  createAgentLanguageMcp: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "language-agent"
LANGUAGE_MCP_URL = "https://language-mcp.contoso.internal/mcp"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

language_mcp = {
    "type": "mcp",
    "server_label": "azure-language",
    "server_url": LANGUAGE_MCP_URL,
}

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="Analyze text using Language MCP tools before summarizing.",
        tools=[language_mcp],
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  createAgentSpeechMcp: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient
from azure.ai.projects.models import PromptAgentDefinition

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "speech-agent"
SPEECH_MCP_URL = "https://speech-mcp.contoso.internal/mcp"

# Create project client to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)

speech_mcp = {
    "type": "mcp",
    "server_label": "azure-speech",
    "server_url": SPEECH_MCP_URL,
}

# Create an agent with a model and instructions
agent = project.agents.create_version(
    agent_name=AGENT_NAME,
    definition=PromptAgentDefinition(
        model="gpt-5-mini",
        instructions="Use Speech MCP tools for voice-enabled warehouse tasks.",
        tools=[speech_mcp],
    ),
)
print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")`,

  chatWithAgent: `from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient

${ENDPOINT_COMMENT}
PROJECT_ENDPOINT = "your_project_endpoint"
AGENT_NAME = "your_agent_name"

# Create project and openai clients to call Foundry API
project = AIProjectClient(
    endpoint=PROJECT_ENDPOINT,
    credential=DefaultAzureCredential(),
)
openai = project.get_openai_client()

# Create a conversation for multi-turn chat
conversation = openai.conversations.create()

# Chat with the agent to answer questions
response = openai.responses.create(
    conversation=conversation.id,
    extra_body={"agent_reference": {"name": AGENT_NAME, "type": "agent_reference"}},
    input="What is the size of France in square miles?",
)
print(response.output_text)

# Ask a follow-up question in the same conversation
response = openai.responses.create(
    conversation=conversation.id,
    extra_body={"agent_reference": {"name": AGENT_NAME, "type": "agent_reference"}},
    input="And what is the capital city?",
)
print(response.output_text)`,
};

/** Exact Learn-aligned explanations keyed by trimmed line text. */
const LINE_EXPLAIN = {
  'from azure.identity import DefaultAzureCredential': 'Imports DefaultAzureCredential — sign in with `az login` before running scripts (Microsoft Entra keyless auth).',
  'from azure.ai.projects import AIProjectClient': 'Imports AIProjectClient from azure-ai-projects 2.x (Foundry projects new API).',
  'from azure.ai.projects.models import PromptAgentDefinition': 'Imports PromptAgentDefinition — declarative agent definition for project.agents.create_version().',
  [ENDPOINT_COMMENT]: 'Documents the project endpoint format copied from the Foundry portal welcome screen.',
  'PROJECT_ENDPOINT = "your_project_endpoint"': 'Set to your project endpoint (environment variable or literal from the portal).',
  'AGENT_NAME = "your_agent_name"': 'Agent name used when creating or referencing an agent version.',
  '# Create project and openai clients to call Foundry API': 'Creates the project client and OpenAI-compatible client for Responses API calls.',
  '# Create project client to call Foundry API': 'Creates the project client used for agent administration APIs.',
  'project = AIProjectClient(': 'Instantiates AIProjectClient with your project endpoint and credential.',
  '    endpoint=PROJECT_ENDPOINT,': 'Project endpoint URL for your Foundry resource and project.',
  '    credential=DefaultAzureCredential(),': 'Uses DefaultAzureCredential for token-based auth (scope https://ai.azure.com/.default).',
  ')': 'Closes the AIProjectClient constructor call.',
  'openai = project.get_openai_client()': 'Returns an OpenAI-compatible client scoped to your Foundry project.',
  '# Run a responses API call': 'Calls the Responses API — unified entry point for models and Agents v2.',
  '# Run a responses API call with chat-style input': 'Responses API call with role-based messages (system + user).',
  '# Run a responses API call with platform tools': 'Responses API call with built-in platform tools attached.',
  '# Run a responses API call with generation parameters': 'Responses API call tuning temperature, top_p, and max_output_tokens.',
  'response = openai.responses.create(': 'Starts a Responses API request through the project OpenAI client.',
  '    model="gpt-5-mini",': 'Model deployment name (Learn quickstart uses gpt-5-mini; supports Foundry direct models).',
  '    input="What is the size of France in square miles?",': 'Prompt text sent to the model (string input form from Learn quickstart).',
  '    input=[\n        {"role": "system", "content": "You are a helpful assistant that answers general questions"},\n        {"role": "user", "content": "How many PTO days do new hires receive?"},\n    ],': 'Chat-style input array with system instructions and user question (Learn quickstart pattern).',
  '    tools=[\n        {"type": "web_search"},\n        {"type": "code_interpreter"},\n        {"type": "file_search", "vector_store_ids": ["YOUR_VECTOR_STORE_ID"]},\n    ],': 'Platform tools array — web_search, code_interpreter, and file_search with vector store IDs.',
  '    input=[\n        {"role": "system", "content": "You are Contoso HR assistant. Answer only HR policy questions."},\n        {"role": "user", "content": "How many PTO days do new hires receive?"},\n    ],': 'Chat-style input with Contoso HR system prompt and employee question.',
  '    input="Compare Q3 revenue from the uploaded spreadsheet to industry news.",': 'User task combining file_search and web_search for financial analysis.',
  'AGENT_NAME = "billing-helper"': 'Stable agent name for the billing policy assistant.',
  'AGENT_NAME = "travel-agent"': 'Stable agent name for the travel planning assistant.',
  'AGENT_NAME = "ops-agent"': 'Stable agent name for the operations MCP agent.',
  'AGENT_NAME = "legal-agent"': 'Stable agent name for the legal IQ knowledge agent.',
  'AGENT_NAME = "language-agent"': 'Stable agent name for the Language MCP text analysis agent.',
  'AGENT_NAME = "speech-agent"': 'Stable agent name for the Speech MCP voice agent.',
  'KNOWLEDGE_BASE_ID = "your_knowledge_base_id"': 'Foundry IQ knowledge base identifier from the portal.',
  'LANGUAGE_MCP_URL = "https://language-mcp.contoso.internal/mcp"': 'URL of the Azure Language MCP server.',
  'SPEECH_MCP_URL = "https://speech-mcp.contoso.internal/mcp"': 'URL of the Azure Speech MCP server.',
  'weather_tool = {': 'Defines a custom function tool schema the agent can request at runtime.',
  'mcp_tool = {': 'Defines an MCP tool connection — server_label and server_url for discoverable tools.',
  'iq_tool = {"type": "iq", "knowledge_base_id": KNOWLEDGE_BASE_ID}': 'Foundry IQ tool binding the agent to a knowledge base.',
  'language_mcp = {': 'MCP tool definition pointing at the Azure Language MCP server.',
  'speech_mcp = {': 'MCP tool definition pointing at the Azure Speech MCP server.',
  '        instructions="Answer billing questions using company policy only.",': 'System instructions scoped to billing policy content.',
  '        instructions="Help users plan travel using available tools.",': 'System instructions for travel planning with function tools.',
  '        instructions="Assist with operations tasks using MCP tools.",': 'System instructions for operations workflows via MCP.',
  '        instructions="Answer only from cited knowledge. Include source references.",': 'System instructions requiring citation-backed IQ answers.',
  '        instructions="Analyze text using Language MCP tools before summarizing.",': 'System instructions to chain Language MCP before summarization.',
  '        instructions="Use Speech MCP tools for voice-enabled warehouse tasks.",': 'System instructions for voice agents using Speech MCP.',
  '        tools=[{"type": "file_search"}],': 'Attaches file_search platform tool to the agent definition.',
  '        tools=[weather_tool],': 'Attaches the custom get_weather function tool to the agent.',
  '        tools=[mcp_tool],': 'Attaches the MCP server tools to the agent definition.',
  '        tools=[iq_tool],': 'Attaches Foundry IQ knowledge retrieval to the agent.',
  '        tools=[language_mcp],': 'Attaches Azure Language MCP tools to the agent.',
  '        tools=[speech_mcp],': 'Attaches Azure Speech MCP tools to the agent.',
  '    "server_label": "ops-tools",': 'Human-readable label for the MCP server in tool traces.',
  '    "server_url": "https://mcp.contoso.internal/mcp",': 'HTTPS endpoint of the MCP server exposing discoverable tools.',
  '    "require_approval": "never",': 'MCP approval policy — never prompts before invoking server tools.',
  '    "server_label": "azure-language",': 'Label identifying the Azure Language MCP server.',
  '    "server_url": LANGUAGE_MCP_URL,': 'Resolves to the Language MCP server URL constant.',
  '    "server_label": "azure-speech",': 'Label identifying the Azure Speech MCP server.',
  '    "server_url": SPEECH_MCP_URL,': 'Resolves to the Speech MCP server URL constant.',
  '    input="Summarize our refund policy in three bullet points.",': 'User prompt for a focused, low-temperature summary.',
  '    temperature=0.2,': 'Lower temperature for more deterministic, focused output.',
  '    top_p=0.9,': 'Nucleus sampling parameter limiting token selection probability mass.',
  '    max_output_tokens=800,': 'Caps completion length to control latency and cost.',
  'print(f"Response output: {response.output_text}")': 'Prints model output_text — same pattern as Learn quickstart.',
  'print(response.output_text)': 'Prints the model or agent response text from output_text.',
  'print("Connected to Foundry project")': 'Confirms project client and credential succeeded (local check).',
  '# Create an agent with a model and instructions': 'Creates a versioned agent with PromptAgentDefinition (Agents v2).',
  'agent = project.agents.create_version(': 'Creates a new agent version in the Foundry project.',
  '    agent_name=AGENT_NAME,': 'Stable agent name within the project.',
  '    definition=PromptAgentDefinition(': 'Declarative prompt-based agent definition object.',
  '        model="gpt-5-mini",': 'Model deployment for the agent (supports all Foundry direct models).',
  '        instructions="You are a helpful assistant that answers general questions",': 'System instructions defining agent behavior across turns.',
  'print(f"Agent created (id: {agent.id}, name: {agent.name}, version: {agent.version})")': 'Prints agent id, name, and version after creation (Learn quickstart output).',
  '# Create a conversation for multi-turn chat': 'Creates a conversation resource to preserve history across turns.',
  'conversation = openai.conversations.create()': 'Instantiates an empty conversation for multi-turn agent chat.',
  '# Chat with the agent to answer questions': 'First agent turn using agent_reference in extra_body.',
  '    conversation=conversation.id,': 'Associates the response with the conversation for history.',
  '    extra_body={"agent_reference": {"name": AGENT_NAME, "type": "agent_reference"}},': 'Routes the request through the named agent (Agents v2 / Responses API).',
  '    input="What is the size of France in square miles?",': 'User question for the agent (Learn quickstart example).',
  '# Ask a follow-up question in the same conversation': 'Second turn reuses conversation.id so the agent retains context.',
  '    input="And what is the capital city?",': 'Follow-up question demonstrating multi-turn memory.',
};

function explainLineFromLearn(line) {
  const trimmed = line.trim();
  if (LINE_EXPLAIN[trimmed]) return LINE_EXPLAIN[trimmed];
  if (LINE_EXPLAIN[line]) return LINE_EXPLAIN[line];
  const inputMatch = trimmed.match(/^input=(.+),$/);
  if (inputMatch) {
    return `Prompt text sent to the model (${inputMatch[1]}) — Responses API string input form from Learn quickstart.`;
  }
  return null;
}

function responsesWithInput(input) {
  return `${PROJECT_CLIENT}

# Run a responses API call
response = openai.responses.create(
    model="gpt-5-mini",
    input=${JSON.stringify(input)},
)
print(f"Response output: {response.output_text}")`;
}

module.exports = { SAMPLES, LINE_EXPLAIN, ENDPOINT_COMMENT, explainLineFromLearn, responsesWithInput, PROJECT_CLIENT };
