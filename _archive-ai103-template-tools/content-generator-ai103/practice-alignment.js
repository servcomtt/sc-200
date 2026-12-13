'use strict';

/** Keep in sync with scripts/import-socrative-practice.py alignment rules. */

const LEGACY_EXCLUDE = [
  /qna\s*maker/i, /qnamaker/i, /qnadialog/i, /qnadto/i, /createkbdto/i, /qnamakerclient/i,
  /qnamakeroptions/i, /provision the qna/i,
  /bot framework/i, /botframework/i, /azure bot service/i, /bot channels registration/i,
  /bot builder/i, /bot composer/i, /bot emulator/i, /bot framework cli/i, /microsoft bot framework/i,
  /\bdispatch\b/i, /chatdown/i, /activity handler/i, /adaptive dialog/i, /\bngrok\b/i,
  /\bluis\b/i, /language understanding portal/i, /language understanding model/i,
  /language understanding service/i, /luisrecognizer/i, /\.lu file/i,
  /conversational language understanding/i,
  /question answering in azure cognitive service/i, /custom question answering/i,
  /question answering project/i,
  /\bcortana\b/i, /video indexer/i, /video analyzer for media/i, /azure video analyzer/i,
  /anomaly detector/i, /identify anomalies/i, /\banomalies\b/i, /personalizer/i,
  /immersive reader/i, /ink recognizer/i, /iot hub/i, /predictive maintenance/i,
  /engine sensor/i, /sensor data/i, /timeseries/i, /time series/i,
  /text moderation api/i, /azure bot resource/i, /deploy the bot to azure/i,
  /data warehouse/i, /stream analytics/i, /azure blob storage/i, /key\/value model/i,
  /data manipulation language/i, /\bdml\b/i, /shared folder on a windows server/i,
  /orchestrator workflow/i,
  /show-all-intents/i,
  /prediction endpoint query/i,
];

const LEGACY_BOT_CONTEXT = [
  /bot framework/i, /azure bot/i, /qna/i, /question answering/i, /language understanding/i,
  /dispatch/i, /direct line/i, /bot emulator/i, /bot composer/i,
];

const AI103_INCLUDE = [
  /microsoft foundry/i, /foundry project/i, /foundry agent/i, /\bfoundry\b/i,
  /responses api/i, /azure openai/i, /\bgpt/i, /openai/i,
  /content safety/i, /content understanding/i, /document intelligence/i,
  /form recognizer/i, /azure ai search/i, /cognitive search/i, /semantic ranker/i,
  /vector search/i, /hybrid search/i, /\brag\b/i, /embedding/i,
  /managed identity/i, /private endpoint/i, /\brbac\b/i, /prompt shield/i,
  /jailbreak/i, /prompt injection/i, /responsible ai/i,
  /computer vision/i, /custom vision/i, /face api/i, /face detection/i, /detect faces/i,
  /speech/i, /translator/i, /text analytics/i, /sentiment/i, /entity/i,
  /key phrase/i, /\bocr\b/i, /function calling/i, /\bmcp\b/i, /multi-agent/i,
  /groundedness/i, /key vault/i, /application insights/i,
  /deployment/i, /quota/i, /rate limit/i, /fine-tun/i, /dall-?e/i,
  /azure ai language/i, /language service/i, /cognitive services/i, /ai services/i,
  /content filter/i, /harm categor/i, /prebuilt-/i, /\bindexer\b/i, /skillset/i,
  /synonym map/i, /suggester/i, /knowledge mining/i, /knowledge store/i,
  /neural voice/i, /custom voice/i, /video analysis/i,
];

const MODERN_CHATBOT_SIGNALS = [
  /azure openai/i, /openai/i, /\bgpt/i, /foundry/i, /\brag\b/i, /embedding/i,
];

function questionBlob(q) {
  return [q.q, ...(q.opts || []).map((o) => o[1])].join(' ');
}

function isLegacyAi102(blob) {
  if (LEGACY_EXCLUDE.some((r) => r.test(blob))) return true;
  if (/chatbot|\bbot\b/i.test(blob)) {
    if (LEGACY_BOT_CONTEXT.some((r) => r.test(blob))) return true;
    if (!MODERN_CHATBOT_SIGNALS.some((r) => r.test(blob))) return true;
  }
  return false;
}

function alignsWithAi103(q) {
  const blob = questionBlob(q);
  if (isLegacyAi102(blob)) return false;
  return AI103_INCLUDE.some((r) => r.test(blob));
}

module.exports = { alignsWithAi103, isLegacyAi102, questionBlob };
