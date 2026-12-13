'use strict';

/* "Numbers to Know" per chapter, shown on each chapter's Summary tab and built into
   content/study-spa/numbers_data.js by build.js. Every value was checked against
   the Microsoft Learn page in `source` (October 2026). Limits and dates change, so
   each row carries a caveat; re-verify before exam day. */

const S = {
  classic: 'https://learn.microsoft.com/azure/foundry-classic/agents/how-to/tools-classic/function-calling',
  deploy: 'https://learn.microsoft.com/azure/foundry/foundry-models/concepts/deployment-types',
  quota: 'https://learn.microsoft.com/azure/foundry/openai/how-to/quota',
  harm: 'https://learn.microsoft.com/azure/ai-services/content-safety/concepts/harm-categories',
  responses: 'https://learn.microsoft.com/azure/foundry/openai/how-to/responses',
  codeint: 'https://learn.microsoft.com/azure/foundry/agents/how-to/tools/code-interpreter',
  limits: 'https://learn.microsoft.com/azure/foundry/agents/concepts/limits-quotas-regions',
  func: 'https://learn.microsoft.com/azure/foundry/agents/how-to/tools/function-calling',
  workflow: 'https://learn.microsoft.com/azure/foundry/agents/concepts/workflow',
  vision: 'https://learn.microsoft.com/azure/foundry/openai/how-to/gpt-with-vision',
  image: 'https://learn.microsoft.com/azure/foundry/openai/how-to/dall-e',
  video: 'https://learn.microsoft.com/azure/foundry/openai/concepts/video-generation',
  cvMigr: 'https://learn.microsoft.com/azure/ai-services/custom-vision-service/migration-options',
  sdk: 'https://learn.microsoft.com/azure/foundry/how-to/develop/sdk-overview',
  langMigr: 'https://learn.microsoft.com/azure/ai-services/language-service/migration-studio-to-foundry',
  translator: 'https://learn.microsoft.com/azure/ai-services/translator/service-limits',
  tts: 'https://learn.microsoft.com/azure/ai-services/speech-service/text-to-speech',
  docint: 'https://learn.microsoft.com/azure/ai-services/document-intelligence/prebuilt/layout?view=doc-intel-4.0.0',
  semantic: 'https://learn.microsoft.com/azure/search/semantic-search-overview',
  hybrid: 'https://learn.microsoft.com/azure/search/hybrid-search-overview',
};

/** One row: concept, value, meaning, exam relevance, caveat, source URL. */
const N = (concept, value, meaning, exam, caveat, source) => ({ concept, value, meaning, exam, caveat, source });

const LIMITS_CHANGE = 'Service limits can change; check the source page.';

module.exports = {
  chapters: {
    ch1: [
      N('Foundry (classic) agents retirement', 'March 31, 2027', 'Classic agents stop working; new agents use the GA Foundry Agent Service.', 'Choose the current Agent Service for new builds.', 'Applies to classic agents only.', S.classic),
      N('Batch deployment discount', 'About 50% lower cost', 'Global Batch and Data Zone Batch run asynchronous jobs cheaper than Standard.', 'Pick Batch for large offline jobs that can wait.', 'Results are not real time.', S.deploy),
      N('Rate-limit response', 'HTTP 429 + retry-after-ms', 'The deployment exceeded its TPM or RPM quota.', 'Answer: honor the header and retry with exponential backoff.', 'max_tokens counts toward the estimate.', S.quota),
      N('RPM evaluation window', '1 to 10 seconds', 'RPM is enforced over short windows, not the full minute.', 'Bursts can trigger 429 even when the per-minute total looks fine.', LIMITS_CHANGE, S.quota),
      N('Content Safety severity levels', '0, 2, 4, 6', 'Safe, Low, Medium, High. Text is scored 0–7 and trimmed by default; images return only these four.', 'Map a severity number to its label.', 'The full 8-level text scale is optional.', S.harm),
      N('Default content filter threshold', 'Medium', 'Blocks Medium and High severity on prompts and completions.', 'Know what the default blocks without configuration.', 'Thresholds are configurable per category.', S.harm),
    ],
    ch2: [
      N('Tools per agent', '128', 'Maximum number of tools attached to one agent.', 'Limit questions on agent design.', LIMITS_CHANGE, S.limits),
      N('Versions per agent', '1,000', 'Maximum stored versions of one agent.', 'Distinguish from the 128-tool limit.', LIMITS_CHANGE, S.limits),
      N('Agent file size / count / total', '512 MB / 10,000 files / 300 GB', 'Per-file size, file count, and total storage for agent files.', 'Distinguish 512 MB from Document Intelligence 500 MB.', LIMITS_CHANGE, S.limits),
      N('Tokens per vector store file', '2,000,000', 'Largest file that can be indexed for file_search.', 'Large documents may need splitting.', LIMITS_CHANGE, S.limits),
      N('Messages per thread / characters per message', '100,000 / 1,500,000', 'Conversation size limits.', 'Recognize when a design will hit thread limits.', LIMITS_CHANGE, S.limits),
      N('Agent run expiry (function calling)', '10 minutes after creation', 'Submit tool outputs before the run expires.', 'Long operations should return a status and be polled.', 'Counts total elapsed time.', S.func),
      N('Code Interpreter session', '1 hour active / 30 minutes idle', 'Default lifetime of each sandbox session; each conversation gets its own session.', 'Concurrent sessions add cost.', 'Billed in addition to tokens.', S.codeint),
      N('Stored response retention', '30 days', 'Responses API response objects are kept for 30 days by default.', 'Delete stored responses by ID when needed.', 'Default behavior only.', S.responses),
      N('Workflow designer support ends', 'December 1, 2026', 'The visual designer and in-portal workflow execution are no longer supported.', 'Prefer code-first workflows (YAML hosted agents) or Agent Framework.', 'Migration options: Agent Framework, Logic Apps, A2A.', S.workflow),
    ],
    ch3: [
      N('Images per vision request', 'Up to 10', 'Maximum images in one chat request.', 'Split larger sets across requests.', LIMITS_CHANGE, S.vision),
      N('Image size for vision input', '20 MB per image', 'Maximum size of each image.', 'Resize or compress large photos.', LIMITS_CHANGE, S.vision),
      N('Images per GPT-image request (n)', '1 to 10', 'Number of images generated per call.', 'Do not confuse with the 10-image vision input limit.', LIMITS_CHANGE, S.image),
      N('DALL-E 3 retirement', 'March 4, 2026', 'DALL-E 3 is retired; use the GPT-image series.', 'Spot outdated answers that rely on DALL-E.', 'GPT-image returns base64, not URLs.', S.image),
      N('Sora 2 clip length', '4, 8, or 12 seconds', 'Supported durations for generated video.', 'Recognize valid generation parameters.', LIMITS_CHANGE, S.video),
      N('Sora 2 resolution', '720x1280 or 1280x720', 'Portrait or landscape output sizes.', 'Recognize valid generation parameters.', LIMITS_CHANGE, S.video),
      N('Custom Vision and Image Analysis 3.2/4.0 retirement', 'September 25, 2028', 'Both services retire; plan migrations.', 'Older answers may still name Custom Vision.', 'Still supported until the date.', S.cvMigr),
    ],
    ch4: [
      N('Language Studio retirement', 'March 20, 2027', 'Language Studio features move into the Foundry portal.', 'Know where to do Language work today.', 'APIs continue; the studio portal retires.', S.langMigr),
      N('Language feature retirements', 'March 31, 2029', 'Key phrases, sentiment, custom classification, CLU, CQA, orchestration, summarization, and entity linking retire.', 'Language detection, PII, NER, and Text Analytics for health continue.', 'Plan to use Foundry models or agents for retiring features.', S.sdk),
      N('Characters per translation request', '50,000', 'Counted across all target languages.', '10,000 characters into 6 languages = 60,000, which is over the limit.', LIMITS_CHANGE, S.translator),
      N('Translator hourly throughput', 'F0 ~2M / S1 ~40M characters', 'Approximate characters per hour by tier.', 'Pick the tier for the workload volume.', LIMITS_CHANGE, S.translator),
      N('Batch synthesis threshold', 'Longer than 10 minutes', 'Use the batch synthesis API for long text to speech output.', 'Audiobooks and lectures use batch, not real-time synthesis.', 'Results are asynchronous.', S.tts),
    ],
    ch5: [
      N('Document Intelligence file size', '500 MB (S0) / 4 MB (F0)', 'Maximum input file by tier.', 'Distinguish from the 512 MB agent file limit.', LIMITS_CHANGE, S.docint),
      N('Document Intelligence pages', 'Up to 2,000 (F0: first 2 only)', 'Pages analyzed per document.', 'Free tier output looks truncated after two pages.', LIMITS_CHANGE, S.docint),
      N('Custom template model training', '500 pages / 50 MB', 'Training data limit for template models.', 'Compare with neural model limits.', LIMITS_CHANGE, S.docint),
      N('Custom neural model training', '50,000 pages / 1 GB', 'Training data limit for neural models.', 'Compare with template model limits.', LIMITS_CHANGE, S.docint),
      N('Semantic ranker input', 'Top 50 results', 'The semantic ranker reranks the top 50; set the vector k to 50.', 'Set k = 50 when combining hybrid and semantic ranking.', 'Billable feature.', S.semantic),
    ],
  },
  confused: [
    { ch: ['ch2', 'ch5'], a: '512 MB — agent file upload', b: '500 MB — Document Intelligence S0 file', tip: 'Agent files: 512 MB each. Document Intelligence input: 500 MB on S0, only 4 MB on F0.' },
    { ch: ['ch1', 'ch4'], a: 'March 20, 2027 — Language Studio retires', b: 'March 31, 2027 — classic agents retire', tip: 'Same month: studio portal on the 20th, classic agents on the 31st. Language features retire later, March 31, 2029.' },
    { ch: ['ch3'], a: '10 images — vision input per request', b: 'n = 1–10 — GPT-image outputs per request', tip: 'One is images you send in, the other is images you get back.' },
    { ch: ['ch2'], a: '10 minutes — function-calling run expiry', b: '30 minutes idle / 1 hour active — Code Interpreter session', tip: 'Run expiry is about submitting tool outputs; session limits are about the sandbox.' },
    { ch: ['ch1', 'ch4', 'ch5'], a: '50 — semantic ranker top results (k = 50)', b: '50,000 — Translator characters per request', tip: 'A ranking depth versus a character budget; Batch deployments are about 50% cheaper.' },
    { ch: ['ch3', 'ch5'], a: '4 MB — Document Intelligence F0 file', b: '20 MB — image in a vision request', tip: 'Free-tier document limit versus per-image chat input limit.' },
  ],
};
