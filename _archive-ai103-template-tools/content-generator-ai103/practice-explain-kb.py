"""Plain-text, Microsoft Learn-aligned explanations for AI-103 practice questions."""
from __future__ import annotations

import re
from typing import Iterable

URL_RE = re.compile(r'https?://\S+|www\.\S+', re.IGNORECASE)
REF_LINE_RE = re.compile(
    r'^(?:reference|references|explanation/reference|see also)\s*:?\s*.*$',
    re.IGNORECASE | re.MULTILINE,
)
BOILERPLATE_RE = re.compile(
    r'^\[Verified against Microsoft Learn\]\s*|^Explanation/Reference:\s*',
    re.IGNORECASE | re.MULTILINE,
)

# (pattern, concept, scenario tie-in when patterns match question stem)
CONCEPT_RULES: list[tuple[list[str], str, str]] = [
    ([r'synonym map', r'equivalent terms'], 
     'Azure AI Search synonym maps associate equivalent terms so a query can match documents that use different wording for the same idea.',
     'The scenario asks for equivalent-term matching during search, which synonym maps provide.',
     'Create a synonym map in Azure AI Search, attach it to the index, and map equivalent terms (for example company name variants) before running queries.',
     'Equivalent terms in search = synonym map, not suggester or custom analyzer.'),
    ([r'autocompletion', r'autocomplete', r'suggester'],
     'Search-as-you-type in Azure AI Search uses a suggester on string fields plus Autocomplete or Suggestions API calls. Set analyzers on source fields so prefix matching works.',
     'Autocompletion needs a suggester, correct analyzers, and Autocomplete API calls with suggesterName—not a synonym map or generic search endpoint alone.'),
    ([r'private link', r'private endpoint', r'public internet'],
     'Azure AI Search private endpoints keep traffic on your virtual network. A public endpoint with IP rules still exposes a public endpoint and does not satisfy a private-only connectivity requirement.',
     'Private Link places the search service on a private endpoint inside your VNet so apps like a VM can reach it without traversing the public internet.'),
    ([r'face api', r'detection model', r'sideways faces', r'blurred'],
     'The Face service detection model controls how faces are found in challenging images. Switching detection models improves recall on blur, rotation, or occlusion compared with only changing API version or using Identify instead of Detect.',
     'When detection misses blurred or rotated faces, change the detection model—not the Identify API or swapping to Computer Vision for detection.'),
    ([r'fairness', r'inclusiveness', r'responsible ai', r'equitable'],
     'Microsoft responsible AI principles include fairness (similar groups treated similarly) and inclusiveness (systems work for diverse users). Transparency covers disclosure; privacy and security cover data protection.',
     'Monitoring for equitable outcomes across locations or backgrounds maps to fairness and inclusiveness.'),
    ([r'custom vision', r'classifier', r'recall', r'precision'],
     'Custom Vision model evaluation reports precision and recall (and related metrics) so you can see false positives versus missed detections before publishing.',
     'Classifier quality review uses precision/recall style metrics from Custom Vision evaluation—not F-score alone or AUC by default in the basic workflow.'),
    ([r'neural voice', r'custom voice', r'consent', r'voice talent'],
     'Custom neural voice creation requires documented consent from the voice talent before Microsoft allows synthetic voice profile creation.',
     'Consent audio proves the speaker approved synthetic voice use; training clips alone are not sufficient without consent.'),
    ([r'named entity', r'entity recognition', r'text analytics'],
     'Azure AI Language named entity recognition (NER) finds people, places, organizations, and other entities in unstructured text.',
     'Extracting Seattle and Space Needle as entities is NER, not sentiment, key phrases, or entity linking.',
     'Call the NER endpoint on the text; the response lists entities with categories such as Location and Organization in offset order.',
     'A table of typed entities (Location, Organization) in Language/Text Analytics output means Named Entity Recognition—not key phrases or sentiment.'),
    ([r'sentiment', r'public perception', r'social media'],
     'Text Analytics sentiment analysis scores whether text is positive, negative, neutral, or mixed—useful for brand or social feedback monitoring.',
     'Measuring public perception from social messages is sentiment analysis, not Content Moderator or Form Recognizer.'),
    ([r'transparency', r'processed', r'notify users'],
     'Transparency as a responsible AI principle means users understand when and how their data is processed.',
     'Notifying users that their data was processed supports transparency.'),
    ([r'form recognizer', r'document intelligence', r'receipt', r'confidence'],
     'Document Intelligence (Form Recognizer) returns per-field confidence scores. Low confidence on any required field is a common trigger for human review.',
     'Review when extracted field confidence falls below your threshold (often 0.7), not when docType matches or an unrelated field is high confidence.'),
    ([r'cognitive search', r'throttl', r'higher tier', r'service level'],
     'Azure AI Search throttling often reflects SKU capacity limits. Moving to a higher tier increases query and indexing capacity.',
     'CMK encryption or adding indexes does not increase query throughput; upgrading tier/capacity does.'),
    ([r'ocr', r'enrichment pipeline', r'skillset', r'optical character'],
     'Knowledge mining pipelines attach Cognitive Services skills (OCR, entity detection, etc.) in a search indexer skillset. Billable Cognitive Services resources are required for enrichment beyond limited free tiers.',
     'OCR plus analytics in an indexer skillset needs a paid Cognitive Services resource attached to the skillset—not ML pipelines or free-only tiers for production enrichment.'),
    ([r'searchable', r'retrievable', r'full text search', r'messagecopy'],
     'Index fields must be searchable to participate in full-text queries and retrievable to return the stored value in results.',
     'Users search and read MessageCopy text, so enable Searchable and Retrievable on that field.'),
    ([r'text analytics', r'sentiment analysis', r'textanalytics'],
     'Sentiment analysis is a Text Analytics capability in Azure AI Language. Content Moderator focuses on harmful content detection, not general sentiment scoring.',
     'Deploy Text Analytics (Azure AI Language) for sentiment workloads.'),
    ([r'computer vision', r'getreadresult', r'ocr', r'read operation'],
     'Computer Vision Read API is asynchronous: start Read, poll operation status until succeeded, then fetch results. Polling status and retrying with delay is required.',
     'Wait for the read operation to complete by checking results status and polling before calling GetReadResult.'),
    ([r'key phrase', r'word cloud'],
     'Key phrase extraction returns salient phrases from text—ideal for word clouds or topic summaries.',
     'Word clouds from reviews use the keyPhrases Text Analytics endpoint.'),
    ([r'custom vision', r'new images', r'retrain', r'labels'],
     'Custom Vision improves by adding new images with labels to the same project and retraining; creating a separate empty model or Smart Labeler alone does not add labeled training data.',
     'Add labeled images to the existing model, retrain, then publish.'),
    ([r'regeneratekey', r'secondary subscription key'],
     'Regenerating Key2 on a Cognitive Services account resets that secondary key. It does not rotate both keys or create Key Vault secrets automatically.',
     'RegenerateKey for Key2 replaces the secondary subscription key.'),
    ([r'customer-managed key', r'\bcmk\b', r'encryption'],
     'Customer-managed keys for Azure AI Search require Azure Key Vault, increase index size, and can add query latency. CMK is unrelated to fixing query throttling.',
     'CMK implications include Key Vault dependency and performance/size impact—not throttling relief.'),
    ([r'prebuilt:receipt', r'receipts from a url', r'formrecognizer'],
     'Use the Form Recognizer (Document Intelligence) prebuilt receipt model via Analyze Receipt from URI for receipt extraction—not the training client.',
     'Prebuilt receipt extraction uses FormRecognizerClient analyze receipt from URI methods.'),
    ([r'table projection', r'knowledge store', r'skillset'],
     'Knowledge store table projections in a skillset need tableName, generatedKeyName, and source (field mappings)—not dataSourceConnection for the table node itself.',
     'Table projection JSON uses tableName, generatedKeyName, and source entries.'),
    ([r'speech studio', r'upload.*samples', r'custom voice'],
     'Speech Studio custom voice projects expect a zip of WAV clips plus a matching transcript file for consistent training data packaging.',
     'Upload a zip containing WAV files and a transcript file for custom voice training.'),
    ([r'voice options', r'text to speech', r'speech api endpoint', r'voices/list'],
     'To list available neural voices for Text-to-Speech, call the regional Speech resource voices list REST path (the cognitiveservices/voices/list route for your region).',
     'Listing TTS voices for user selection uses the standard voices list endpoint—not batch synthesis or speech-to-text model routes.'),
    ([r'translator', r'toscript', r'texttype', r'transliteration'],
     'Translator v3 translate calls need to for target language, textType=html when translating markup, and toScript=Latn for Roman transliteration alongside Greek output.',
     'Greek web translation with transliteration uses to=el, textType=html, and toScript=Latn.'),
    ([r'document-level filtering', r'group memberships', r'security trim'],
     'Secure search trims results by storing allowed group IDs on documents, reading the caller groups, and applying a filter such as search.in on group_id fields.',
     'Implement group fields on documents, fetch user group membership, and filter queries—avoid creating one index per group.'),
    ([r'content understanding', r'file1\.pdf', r'analyze by using azure'],
     'Azure AI Content Understanding supports common document and image formats such as PDF, JPEG/JPG, PNG, and DOCX for multimodal analysis workflows.',
     'Pick the option that includes PDF, JPG/JPEG, DOCX, and PNG support per Content Understanding input requirements.'),
    ([r'azure openai', r'grounding data', r'upload files', r'gpt-4'],
     'Azure OpenAI / Foundry grounding with uploaded files typically requires storage and a search or vector resource (for example Azure AI Search) to index and retrieve grounding documents.',
     'File grounding needs backing storage/search resources in addition to the model deployment.'),
    ([r'entity linking', r'music band'],
     'Entity linking connects mentions in text to known entities in a knowledge base—useful for disambiguating band names and similar phrases with minimal custom code.',
     'Band name disambiguation with minimal effort maps to entity linking in Azure AI Language.'),
    ([r'content safety', r'harm categor', r'severity'],
     'Azure AI Content Safety assigns severity scores to harm categories (such as violence or hate). High severity content is blocked under default policies.',
     'Severity 6 on a harm category is blocked by default Content Safety policy.'),
    ([r'prompt shield', r'jailbreak', r'indirect injection'],
     'Prompt Shields detect direct jailbreak attempts and indirect injection in documents or images processed by models.',
     'Hidden malicious instructions in content are indirect prompt injection, mitigated by Prompt Shields.'),
    ([r'hybrid search', r'vector search', r'semantic ranker', r'\bhnsw\b'],
     'Hybrid search combines keyword and vector retrieval; semantic ranker reranks top matches using language understanding.',
     'Requirements mentioning keyword plus semantic similarity point to hybrid/vector search with semantic ranking.'),
    ([r'managed identity', r'keyless', r'defaultazurecredential'],
     'Managed identity with Microsoft Entra ID enables keyless authentication to Azure services without storing secrets in code.',
     'Eliminate stored secrets by using managed identity and RBAC role assignments.'),
    ([r'429', r'rate limit', r'quota', r'throttl'],
     'HTTP 429 from Azure OpenAI or AI services usually indicates rate or quota limits. Increase deployment capacity and implement retry with backoff.',
     'Throttling under load is addressed by quota/capacity and retry logic—not rotating keys alone.'),
    ([r'embedding', r'rag', r'retrieval augmented'],
     'Retrieval augmented generation grounds model answers by retrieving relevant passages from an index and passing them as context before generation.',
     'Reduce hallucinations by retrieving enterprise content and passing it as grounding context.'),
    ([r'responses api', r'foundry'],
     'The Responses API is the unified Foundry entry point for model calls with platform tools such as file search and code interpreter.',
     'New Foundry apps should use Responses API for tool-augmented flows.'),
    ([r'virtual network rules', r'virtual network settings', r'only resources in vnet', r'only specific.*access'],
     'Virtual network rules on an Azure AI Language or Cognitive Services resource allow traffic only from selected subnets. Requests from outside those subnets are blocked at the service firewall.',
     'Restrict the Language resource with virtual network rules so only approved workloads on allowed subnets can call the API—minimal admin effort compared with building separate gateway paths.',
     'Open the Language resource Networking settings, add virtual network rules for the subnets that host your app, and disable public access if the scenario requires private-only callers.',
     'Only VNet/subnet callers accessing Language = virtual network rules on the service—not Application Gateway, VPN gateway, or IPsec by themselves.'),
    ([r'loggingoptout', r'persisting input data', r'prevent.*persist'],
     'The loggingOptOut query parameter tells Azure AI Language not to store customer text after analysis completes.',
     'Disable logging/persistence with loggingOptOut when sensitive text must not be retained after the API call.'),
]

DISTRACTOR_HINTS: list[tuple[str, str]] = [
    (r'suggester', 'A suggester powers autocomplete and suggestions, not equivalent-term expansion—that is a synonym map.'),
    (r'synonym map', 'Synonym maps expand equivalent terms in full-text search; they do not by themselves enable autocomplete.'),
    (r'custom analyzer', 'Custom analyzers change tokenization but do not replace synonym maps for equivalent terms.'),
    (r'key phrase extraction skill', 'Key phrase extraction enriches content during indexing; it does not replace synonym maps for query-time equivalents.'),
    (r'yes', 'This solution pattern does not meet the stated private connectivity or technical requirement.'),
    (r'computer vision service instead', 'Computer Vision Read is not a drop-in replacement for Face detection model selection.'),
    (r'identify method', 'Identify matches known faces; Detect finds faces in images.'),
    (r'application gateway', 'Application Gateway load-balances and secures web traffic; it does not configure subnet-level access rules on an Azure AI Language resource.'),
    (r'virtual network gateway', 'A virtual network gateway connects on-premises or peer networks via VPN or ExpressRoute—it is not the service firewall setting on Language.'),
    (r'ipsec', 'IPsec site-to-site rules connect networks but do not define which subnets may call an Azure AI Language endpoint.'),
]


def normalize_blob(*parts: str) -> str:
    return re.sub(r'\s+', ' ', ' '.join(p for p in parts if p)).lower()


def plain_option_label(text: str) -> str:
    if URL_RE.search(text):
        lower = text.lower()
        if 'voices/list' in lower or 'cognitiveservices/voices' in lower:
            return 'the regional Text-to-Speech voices list endpoint'
        if 'longaudiosynthesis' in lower or 'customvoice' in lower:
            return 'the batch or custom voice synthesis endpoint'
        if 'speechtotext' in lower:
            return 'a Speech-to-Text model endpoint'
        return 'an API endpoint URL'
    return text


def strip_urls_and_refs(text: str) -> str:
    if not text:
        return ''
    out = BOILERPLATE_RE.sub('', text)
    out = URL_RE.sub('', out)
    out = REF_LINE_RE.sub('', out)
    out = re.sub(r'\bPOST /[^\n]+', '', out)
    out = re.sub(r'\{[^}]+\}', '', out)
    out = re.sub(r'\s+', ' ', out).strip()
    # drop dangling punctuation clusters
    out = re.sub(r'\s+([,.;])', r'\1', out)
    return out.strip(' ,.;')


def first_matching_rule(blob: str) -> tuple[str, str, str, str] | None:
    for rule in CONCEPT_RULES:
        patterns, concept, scenario = rule[0], rule[1], rule[2]
        how_to = rule[3] if len(rule) > 3 else ''
        exam_tip = rule[4] if len(rule) > 4 else ''
        if any(re.search(p, blob) for p in patterns):
            return concept, scenario, how_to, exam_tip
    return None


def explain_how_to_apply(
    question: str,
    correct_letters: Iterable[str],
    opt_map: dict[str, str],
    blob: str,
) -> str:
    matched = first_matching_rule(blob)
    if matched and matched[2]:
        return matched[2]
    labels = [plain_option_label(opt_map.get(l, l)) for l in correct_letters]
    if len(labels) == 1:
        return (
            f'Configure or call {labels[0]} in the Azure portal, SDK, or REST API so the solution '
            f'meets every constraint in the question stem, then verify with a test request from the intended client.'
        )
    joined = ' and '.join(labels)
    return (
        f'Implement {joined} together—each part addresses a separate requirement in the prompt. '
        f'Skipping either piece leaves the solution incomplete.'
    )


def explain_exam_tip(blob: str) -> str:
    matched = first_matching_rule(blob)
    if matched and matched[3]:
        return matched[3]
    return (
        'On the exam, underline the constraint words (private only, minimize effort, least privilege, '
        'do not store in cloud) and match them to the Azure feature designed for that exact job—not a nearby service.'
    )


def distractor_reason(option_text: str, blob: str) -> str:
    opt = option_text.lower()
    for pattern, reason in DISTRACTOR_HINTS:
        if re.search(pattern, opt):
            return reason
    return 'This option does not satisfy the specific requirement described in the question.'


def explain_correct_option(question: str, option_text: str, blob: str) -> str:
    opt_blob = normalize_blob(question, option_text)
    matched = first_matching_rule(opt_blob) or first_matching_rule(blob)
    if matched:
        return matched[0]
    cleaned = strip_urls_and_refs(option_text)
    if len(cleaned) > 20:
        return f'{cleaned} directly addresses the requirement in this scenario.'
    return 'This choice matches the Azure service feature or configuration required by the question.'


def explain_scenario(question: str, correct_letters: Iterable[str], opt_map: dict[str, str], blob: str) -> str:
    matched = first_matching_rule(blob)
    if matched:
        return matched[1]
    answers = ', '.join(opt_map.get(l, l) for l in correct_letters)
    return f'Given the scenario constraints, {answers} best satisfies the stated requirement.'


def build_learn_explanation(
    question: str,
    opts: list[tuple[str, str]],
    ans: str,
    raw_exp: str,
    topic: str,
    esc,
) -> dict:
    opt_map = dict(opts)
    correct_letters = list(ans)
    blob = normalize_blob(question, *(t for _, t in opts))
    domain_map = {
        'Foundry Platform & Models': 'Plan & Manage AI Solutions',
        'Deployment, Security & Cost': 'Plan & Manage AI Solutions',
        'Responsible AI': 'Plan & Manage AI Solutions',
        'Generative AI & RAG': 'Generative AI & Agents',
        'Agents & Orchestration': 'Generative AI & Agents',
        'Computer Vision': 'Computer Vision',
        'Text, Speech & Language': 'Text Analysis & Speech',
        'Information Extraction & Search': 'Information Extraction',
    }
    domain = domain_map.get(topic, topic)

    if len(correct_letters) == 1:
        letter = correct_letters[0]
        opt_text = plain_option_label(opt_map.get(letter, ''))
        lead = f'{letter}) {esc(opt_text)} is the correct answer.'
    elif len(correct_letters) == 2:
        a, b = correct_letters
        lead = (
            f'{a}) {esc(plain_option_label(opt_map.get(a, "")))} and '
            f'{b}) {esc(plain_option_label(opt_map.get(b, "")))} are the correct answers.'
        )
    else:
        parts = [f'{letter}) {esc(plain_option_label(opt_map.get(letter, "")))}' for letter in correct_letters]
        lead = ', '.join(parts) + ' are the correct answers.'

    concept_parts = []
    for letter in correct_letters:
        concept_parts.append(f'{letter}: {explain_correct_option(question, opt_map.get(letter, ""), blob)}')
    concept = ' '.join(concept_parts)

    scenario = explain_scenario(question, correct_letters, opt_map, blob)
    how_to = explain_how_to_apply(question, correct_letters, opt_map, blob)
    exam_tip = explain_exam_tip(blob)
    supplemental = strip_urls_and_refs(raw_exp)
    if supplemental and len(supplemental) > 40:
        # keep only first 2 sentences of supplemental to avoid dump
        sentences = re.split(r'(?<=[.!?])\s+', supplemental)
        extra = ' '.join(sentences[:2]).strip()
        if extra and extra.lower() not in concept.lower():
            scenario = f'{scenario} {extra}'

    correct_html = (
        f'<strong>{lead}</strong>'
        f'<br><strong>Concept:</strong> {esc(concept)}'
        f'<br><strong>Why correct here:</strong> {esc(scenario)}'
        f'<br><strong>How to apply:</strong> {esc(how_to)}'
        f'<br><strong>Exam tip:</strong> {esc(exam_tip)}'
    )

    wrong_parts = []
    for letter, text in opts:
        if letter in correct_letters:
            continue
        reason = distractor_reason(text, blob)
        wrong_parts.append(
            f'<strong>{letter})</strong> {esc(plain_option_label(text))} — {esc(reason)}'
        )

    return {
        'correct': correct_html,
        'wrong': '<br>'.join(wrong_parts),
        'domain': domain,
    }
