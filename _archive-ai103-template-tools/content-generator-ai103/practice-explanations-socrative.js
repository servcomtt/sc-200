'use strict';
/** Beginner-friendly, Microsoft Learn-grounded explanations.
    `correct` is authored in explain-source.js and applied here by explain-apply.js;
    `wrong` and `domain` are preserved. Do not hand-edit `correct`. */
module.exports = {
  "1": {
    "correct": "<strong>✓ Correct answer: A) synonym map</strong><br>A <strong>synonym map</strong> is a small list you attach to a search index that tells Azure AI Search which words mean the same thing (for example, \"car\" and \"automobile\"). The question asks to match <em>equivalent terms</em>, which is exactly the job of a synonym map. (A suggester powers type-ahead, an analyzer changes how text is split into words, and key-phrase extraction pulls out main phrases — none of those expand equivalent terms.)",
    "wrong": "<strong>B)</strong> a suggester — A suggester powers autocomplete and suggestions, not equivalent-term expansion—that is a synonym map.<br><strong>C)</strong> a custom analyzer — Custom analyzers change tokenization but do not replace synonym maps for equivalent terms.<br><strong>D)</strong> a built-in key phrase extraction skill — Key phrase extraction enriches content during indexing; it does not replace synonym maps for query-time equivalents.",
    "domain": "Information Extraction"
  },
  "2": {
    "correct": "<strong>✓ Correct answer: B) documentResults.fields.*.confidence < 0.7</strong><br>Document Intelligence (formerly Form Recognizer) gives every field it reads a <strong>confidence score</strong> from 0 to 1 that shows how sure it is. To send shaky results to a human, you flag any field whose confidence is below your cut-off — <code>fields.*.confidence &lt; 0.7</code> means \"any field under 0.7,\" so it triggers the manual review.",
    "wrong": "<strong>A)</strong> documentResults.docType == \"prebuilt:receipt\" — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> documentResults.fields.ReceiptType.confidence &gt; 0.7 — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> documentResults.fields.MerchantName.confidence &lt; 0.7 — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "3": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>\"Without routing over the public internet\" means the connection must stay inside your private network. A <strong>public endpoint</strong> is still reachable from the internet even with extra settings, so this does <em>not</em> meet the goal. You need a private endpoint (Azure Private Link). Answer: No.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Plan & Manage AI Solutions"
  },
  "4": {
    "correct": "<strong>✓ Correct answer: D) Change the detection model.</strong><br>The Face service offers different <strong>detection models</strong>, and the newer ones are much better at finding faces that are blurry, rotated, or sideways. Switching the detection model is the supported way to catch those harder faces.",
    "wrong": "<strong>A)</strong> Use a different version of the Face API. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Use the Computer Vision service instead of the Face service. — Computer Vision Read is not a drop-in replacement for Face detection model selection.<br><strong>C)</strong> Use the Identify method instead of the Detect method. — Identify matches known faces; Detect finds faces in images.",
    "domain": "Computer Vision"
  },
  "5": {
    "correct": "<strong>✓ Correct answer: B) fairness  ·  C) inclusiveness</strong><br><strong>Fairness</strong> means the system treats similar people the same; <strong>inclusiveness</strong> means it works well for people of every background and ability. Because you're checking that results are equitable regardless of a user's location or background, those two Responsible AI principles apply.",
    "wrong": "<strong>A)</strong> transparency — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> reliability and safety — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> privacy and security — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "6": {
    "correct": "<strong>✓ Correct answer: C) a .wav or mp3 file of the voice talent consenting to the creation of a synthetic version of their voice</strong><br>Before Azure will build a synthetic (cloned) copy of a person's voice, it requires proof the person agreed. So the voice talent profile needs an audio file of the talent <strong>verbally consenting</strong> to the creation of a synthetic version of their voice.",
    "wrong": "<strong>A)</strong> a five-minute wav or mp3 file of the voce talent describing the kiosk system — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> a five-minute .flac audio file and the associated transcript as a w file — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> a .zip file that contains 10-second .wav files and the associated transcripts as .txt files — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "7": {
    "correct": "<strong>✓ Correct answer: B) Named Entity Recognition</strong><br><strong>Named Entity Recognition (NER)</strong> finds real-world things in text and labels them — people, places, dates, organizations. The output identified \"Space Needle\" (a place) and \"Seattle\" and \"last week,\" which is what NER does.",
    "wrong": "<strong>A)</strong> Sentiment Analysis — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Entity Linking — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Key Phrase Extraction — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "8": {
    "correct": "<strong>✓ Correct answer: A) Text Analytics</strong><br>Measuring how positive or negative people feel about your brand is <strong>sentiment analysis</strong>, a feature of the Text Analytics (Language) service. So Text Analytics is the right choice.",
    "wrong": "<strong>B)</strong> Content Moderator — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Computer Vision — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Form Recognizer — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "9": {
    "correct": "<strong>✓ Correct answer: A) transparency</strong><br><strong>Transparency</strong> in Responsible AI means being open with people about how the system uses their data. Telling users that their data was processed is transparency.",
    "wrong": "<strong>B)</strong> fairness — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> inclusiveness — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> reliability and safety — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "10": {
    "correct": "<strong>✓ Correct answer: A) recall  ·  D) precision</strong><br>A Custom Vision classifier reports two key metrics: <strong>precision</strong> (of the things it predicted, how many were correct) and <strong>recall</strong> (of the things it should have found, how many it caught). Those are the metrics available to review.<br><br><strong>Status note (verified October 2026):</strong> Custom Vision retires on September 25, 2028. The answer still reflects how the service works today, but for new solutions consider multimodal models or Azure Content Understanding.",
    "wrong": "<strong>B)</strong> F-score — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> weighted accuracy — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> area under the curve (AUC) — This option does not satisfy the specific requirement described in the question.",
    "domain": "Computer Vision"
  },
  "11": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>The Smart Labeler only <em>suggests</em> tags for images using tags the model already knows — it can't introduce brand-new classes on its own. To add new species you must add the labeled images and retrain, so this alone does not meet the goal. Answer: No.<br><br><strong>Status note (verified October 2026):</strong> Custom Vision retires on September 25, 2028. The answer still reflects how the service works today, but for new solutions consider multimodal models or Azure Content Understanding.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Computer Vision"
  },
  "12": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>An <strong>IP firewall rule</strong> only limits which public IP addresses can reach a still-public endpoint; the traffic still crosses the public internet. To stay off the internet you need a private endpoint. Answer: No.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Plan & Manage AI Solutions"
  },
  "13": {
    "correct": "<strong>✓ Correct answer: A) tableName  ·  B) generatedKeyName  ·  E) source</strong><br>A <strong>table projection</strong> writes AI-enriched results into Azure Table Storage. Each table node needs three things: <code>tableName</code> (what to call the table), <code>generatedKeyName</code> (the auto-created key column), and <code>source</code> (which enriched data to pull from).",
    "wrong": "<strong>C)</strong> dataSource — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> dataSourceConnection — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "14": {
    "correct": "<strong>✓ Correct answer: B) Upload a .zip file that contains a collection of audio files in the .wav format and a corresponding text transcript file.</strong><br>Custom Speech training needs the audio <em>plus</em> what was said. You upload a <strong>.zip</strong> that contains <strong>.wav</strong> audio files together with a matching <strong>transcript</strong> text file.",
    "wrong": "<strong>A)</strong> Combine the speech samples into a single audio file in the .wma format and upload the file. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Upload individual audio files in the FLAC format and manually upload a corresponding transcript in Microsoft Word format. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Upload individual audio files in the .wma format. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "15": {
    "correct": "<strong>✓ Correct answer: A) Yes</strong><br>Throttling happens when requests exceed the service's capacity. Moving to a <strong>higher pricing tier</strong> gives the search service more capacity, which lowers throttling. Answer: Yes.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "16": {
    "correct": "<strong>✓ Correct answer: D) a new Cognitive Services resource that uses the SO pricing tier</strong><br>Running OCR and text analytics inside a search skillset requires attaching a billable multi-service <strong>Azure AI (Cognitive Services) resource</strong>. The free option is capped at a tiny number of documents, so for 50,000 documents you need the Standard (S0) resource.",
    "wrong": "<strong>A)</strong> a new Computer Vision resource — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> a free (Limited enrichments) Cognitive Services resource — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> an Azure Machine Learning pipeline — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "17": {
    "correct": "<strong>✓ Correct answer: A) Searchable ard Retrievable</strong><br><strong>Searchable</strong> lets users run full-text searches on the field, and <strong>Retrievable</strong> lets the field's value be returned and shown. The requirement is to search the message text and display it, so enable both.",
    "wrong": "<strong>B)</strong> Sortable and Retrievable — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Searchable ard Facetable — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Filterable and Retrievable — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "18": {
    "correct": "<strong>✓ Correct answer: B) create_resource(\"res1\", \"TextAnalytics\", \"S0\", \"eastus\")</strong><br>Sentiment analysis is a <strong>Text Analytics</strong> feature, so <code>kind = \"TextAnalytics\"</code>. Azure pricing tiers use codes like <code>\"S0\"</code> and regions use lowercase IDs like <code>\"eastus\"</code> — which is why that exact call is correct.",
    "wrong": "<strong>A)</strong> create_resource(\"res1\", \"ContentModerator\", \"S0\", \"eastus\") — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> create_resource(\"res1\", \"ContentModerator\", \"Standard\", \"East US\") — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> create_resource(\"res1\", \"TextAnalytics\", \"Standard\", \"East US\") — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "19": {
    "correct": "<strong>✓ Correct answer: B) Add code to verify the results.Status value.  ·  D) Wrap the call to GetReadResultAsync within a loop that contains a delay.</strong><br>The Read OCR call runs <strong>asynchronously</strong>: you start it, then keep checking until it finishes. So wrap the call in a loop with a short delay and check the operation's status (results.Status) until it reports \"succeeded\" before reading the text.",
    "wrong": "<strong>A)</strong> Remove the Guid.Parse(operationId) parameter. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Add code to verify the status of the txtHeaders.Status value. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "20": {
    "correct": "<strong>✓ Correct answer: A) keyPhrases</strong><br>A word cloud is built from the most important phrases in the text. <strong>Key Phrase Extraction</strong> (the <code>keyPhrases</code> endpoint) returns exactly those main phrases.",
    "wrong": "<strong>B)</strong> sentiment — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> languages — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> entities/recognition/general — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "21": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>Creating a brand-new model and uploading only the new images throws away the classes you already trained. You should extend the existing model instead, so this does not meet the goal. Answer: No.<br><br><strong>Status note (verified October 2026):</strong> Custom Vision retires on September 25, 2028. The answer still reflects how the service works today, but for new solutions consider multimodal models or Azure Content Understanding.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Computer Vision"
  },
  "22": {
    "correct": "<strong>✓ Correct answer: A) Yes</strong><br>Adding the new images <em>and</em> labels to the existing model, retraining, and then publishing correctly teaches the classifier the new species. Answer: Yes.<br><br><strong>Status note (verified October 2026):</strong> Custom Vision retires on September 25, 2028. The answer still reflects how the service works today, but for new solutions consider multimodal models or Azure Content Understanding.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Computer Vision"
  },
  "23": {
    "correct": "<strong>✓ Correct answer: D) The secondary subscription key was reset.</strong><br><code>regenerateKey</code> with <code>\"keyName\": \"Key2\"</code> regenerates the second of the two subscription keys. So the result is that the <strong>secondary subscription key was reset</strong>.",
    "wrong": "<strong>A)</strong> A key for Azure Cognitive Services was generated in Azure Key Vault. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> A new query key was generated. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> The primary subscription key and the secondary subscription key were rotated. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "24": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>Customer-managed key (CMK) encryption only changes <em>how data is encrypted at rest</em> — it has nothing to do with query capacity, so it can't reduce throttling. Answer: No.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Information Extraction"
  },
  "25": {
    "correct": "<strong>✓ Correct answer: C) the FormRecognizerClienc client and the ScarcRecognizeReceipcsFromUri method</strong><br>Prebuilt extraction uses the <strong>FormRecognizerClient</strong> (the FormTrainingClient is only for building custom models). To read receipts from a URL with the prebuilt model, you call <strong>StartRecognizeReceiptsFromUri</strong>.",
    "wrong": "<strong>A)</strong> the FormRecognizerClienc client and the ScarcRecognizeConcencFromUri method — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> the FormTrainingClienc client and the ScarcRecognizeContentFromUri method — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> the FormTrainingClient client and the ScarcRecognizeReceipcsFromUri method — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "26": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>Adding more <strong>indexes</strong> doesn't add query-handling capacity — it just creates more data structures. Throttling is solved with replicas or a higher tier, so this does not meet the goal. Answer: No.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Information Extraction"
  },
  "27": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>The goal is a connection that never touches the public internet. A <strong>network security group (NSG)</strong> only allows or blocks network traffic — it does <em>not</em> turn a public endpoint into a private one, so traffic would still travel over the internet. Only a <strong>private endpoint</strong> meets the goal (see the private-endpoint version of this question). Answer: No.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "28": {
    "correct": "<strong>✓ Correct answer: A) create_resource(client, \"res1\", \"ComputerVision\", \"F0\", \"westus\")</strong><br>Automatically generating captions for images is a <strong>Computer Vision</strong> feature, so <code>kind = \"ComputerVision\"</code>, and a <strong>free</strong> resource uses tier <code>\"F0\"</code>. That's why that call is correct.",
    "wrong": "<strong>B)</strong> create_resource(client, \"res1\", \"CustomVision.Prediction\", \"F0\", \"westus\") — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> create_resource(client, \"res1\", \"ComputerVision\", \"S0\", \"westus\") — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> create_resource(client, \"res1\", \"CustomVision.Prediction\", \"S0\", \"westus\") — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "29": {
    "correct": "<strong>✓ Correct answer: B) Mirror Finance to an Azure SQL database.</strong><br>Azure AI Search indexers can pull from supported sources like Azure SQL, Cosmos DB, and Blob/Table storage — but <em>not</em> directly from an on-premises SQL Server. So you copy (mirror) the on-premises Finance data into an Azure SQL database that the indexer can read.",
    "wrong": "<strong>A)</strong> Configure multiple read replicas for the data in Sales. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Migrate the data in Sales to the MongoDB API. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Ingest the data in Logs into Azure Sentinel. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "30": {
    "correct": "<strong>✓ Correct answer: A) Yes</strong><br>A <strong>private endpoint</strong> places the search service inside your virtual network, so the app reaches it without ever using the public internet. Answer: Yes.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "31": {
    "correct": "<strong>✓ Correct answer: C) Regenerate the secondary admin key, change the app to use the secondary admin key, and then regenerate the primary key.</strong><br>Search services have two admin keys so you can rotate them with no downtime. If the primary is compromised: regenerate the secondary, switch the app to the secondary, then regenerate the primary — the app keeps working the whole time while both keys end up fresh.",
    "wrong": "<strong>A)</strong> Regenerate the primary admin key, change the app to use the secondary admin key, and then regenerate the secondary admin key. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Change the app to use a query key, and then regenerate the primary admin key and the secondary admin key. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Add a new query key, change the app to use the new query key, and then delete all the unused query keys. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "32": {
    "correct": "<strong>✓ Correct answer: D) Language service</strong><br>Understanding opinions in text (\"public perception\") with natural language processing is the job of the <strong>Language service</strong> (sentiment analysis). So the Language service is correct.",
    "wrong": "<strong>A)</strong> Content Moderator — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Form Recognizer — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Computer Vision — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "33": {
    "correct": "<strong>✓ Correct answer: A) a table projection</strong><br>To analyze extracted data in Power BI with the least effort, send it to a <strong>table projection</strong> — it outputs neat rows and columns that Power BI can read directly.",
    "wrong": "<strong>B)</strong> a projection group — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> an object projection — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> a file projection — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "34": {
    "correct": "<strong>✓ Correct answer: B) the uksouth tts.speech.microsoft.com voices/list endpoint</strong><br>To get the list of voices available for text-to-speech, you call the Text-to-Speech <strong>voices/list</strong> endpoint (<code>tts.speech.microsoft.com/cognitiveservices/voices/list</code>).",
    "wrong": "<strong>A)</strong> the batch or custom voice synthesis endpoint — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> an API endpoint URL — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> a Speech-to-Text model endpoint — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "35": {
    "correct": "<strong>✓ Correct answer: C) list</strong><br>A <strong>list</strong> entity is a fixed set of known values (and their synonyms), such as airport names and codes. Using a list means you don't have to provide many example utterances, which minimizes training data.",
    "wrong": "<strong>A)</strong> Pattern.any — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> machine-learning — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> regular expression — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "36": {
    "correct": "<strong>✓ Correct answer: A) raw image binary</strong><br>To avoid storing files in the cloud, send the picture itself in the request body as <strong>raw image binary</strong> (not a URL pointing to stored data, and not a JSON wrapper).",
    "wrong": "<strong>B)</strong> form URL encoded — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> JSON — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "37": {
    "correct": "<strong>✓ Correct answer: B) Keys and Endpoint</strong><br>In the Azure portal, the REST endpoint URL (and the keys) for a Language resource are shown on the <strong>Keys and Endpoint</strong> blade.",
    "wrong": "<strong>A)</strong> Identity — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Properties — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Networking — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "38": {
    "correct": "<strong>✓ Correct answer: D) Computer Vision image Analysis</strong><br><strong>Computer Vision Image Analysis</strong> can generate tags for an image and supports many languages out of the box, so it meets the multi-language requirement with the least development effort.<br><br><strong>Status note (verified October 2026):</strong> Azure AI Vision Image Analysis 3.2 and 4.0 retire on September 25, 2028. The answer is still correct for the service as it exists today; new solutions can use multimodal models or Azure Content Understanding.",
    "wrong": "<strong>A)</strong> Custom Vision image classification — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Content Moderator Image Moderation — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Custom Translator — This option does not satisfy the specific requirement described in the question.",
    "domain": "Computer Vision"
  },
  "39": {
    "correct": "<strong>✓ Correct answer: B) Named Entity Recognition</strong><br>As in the earlier example, labeling \"Space Needle,\" \"Seattle,\" and \"last week\" in text is done by <strong>Named Entity Recognition (NER)</strong>.",
    "wrong": "<strong>A)</strong> Entity Linking — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Key Phrase Extraction — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Sentiment Analysis — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "40": {
    "correct": "<strong>✓ Correct answer: A) loggingOptOut</strong><br>To stop the Language service from keeping your input after it analyzes it, set the <strong>loggingOptOut</strong> query parameter (to true). It opts your request out of data logging.",
    "wrong": "<strong>B)</strong> piiCategories — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> showStats — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Model-version — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "41": {
    "correct": "<strong>✓ Correct answer: C) the virtual network settings for ta1</strong><br>To allow only a specific virtual network to reach a Language resource, you configure that restriction on the <strong>resource itself</strong> (its virtual network / networking settings), not on the VNet. So you edit ta1's virtual network settings.",
    "wrong": "<strong>A)</strong> a network security group (NSG) for vnet1 — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Azure Firewall for vnet1 — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> a Language service container for ta1 — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "42": {
    "correct": "<strong>✓ Correct answer: B) describelmagelnStreamAsync</strong><br><strong>describeImageInStreamAsync</strong> returns a human-readable sentence describing the picture, which is ideal for users who are vision impaired (unlike read = OCR text, or analyze = raw tags).",
    "wrong": "<strong>A)</strong> readInStreamAsync — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> toglfiagelnStreaaAsync — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> analyreImageByDomainInStreamAsync — This option does not satisfy the specific requirement described in the question.",
    "domain": "Computer Vision"
  },
  "43": {
    "correct": "<strong>✓ Correct answer: A) Yes</strong><br>Adding <strong>replicas</strong> gives the search service more copies to answer queries at the same time, which reduces throttling under heavy query volume. Answer: Yes.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "44": {
    "correct": "<strong>✓ Correct answer: B) searchable, facetable, and retrievable</strong><br>Three attributes cover the three needs: <strong>searchable</strong> (users can search words in category), <strong>facetable</strong> (drill-down filtering by category), and <strong>retrievable</strong> (show category in results).",
    "wrong": "<strong>A)</strong> searchable, sortable, and retrievable — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> retrievable, filterable, and sortable — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> retrievable, facetable, and key — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "45": {
    "correct": "<strong>✓ Correct answer: A) Add a human review and approval step before making decisions that affect the staff's financial situation.</strong><br>Responsible AI's accountability/human-oversight principle says decisions that significantly affect people should have human review. Adding a <strong>human review and approval step</strong> before pay decisions meets that.",
    "wrong": "<strong>B)</strong> Include the Sentiment Analysis results when surveys return a low confidence score. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Use all the surveys, including surveys by customers who requested that their account be deleted and their data be removed. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Publish the raw survey data to a central location and provide the staff with access to the location. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "46": {
    "correct": "<strong>✓ Correct answer: B) Configure a custom subdomain.  ·  D) Create a private endpoint.</strong><br>To sign in to the Speech service with a Microsoft Entra ID token, you must <strong>configure a custom subdomain</strong> (so the token has a unique target) and <strong>create a private endpoint</strong>. Both are required for Entra token authentication.",
    "wrong": "<strong>A)</strong> Enable a virtual network service endpoint. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Request an X.509 certificate. — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Create a Conditional Access policy. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "47": {
    "correct": "<strong>✓ Correct answer: A) create_resource(\"res1\", \"ComputerVision\", \"F0\", \"westus\")</strong><br>Generating image captions is a <strong>Computer Vision</strong> capability (<code>kind=\"ComputerVision\"</code>) and a <strong>free</strong> resource uses tier <code>\"F0\"</code> — so that's the correct call.",
    "wrong": "<strong>B)</strong> create_resource(\"res1\", \"CustomVision.Prediction\", \"F0\", \"westus\") — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> create_resource(\"res1\", \"ComputerVision\", \"S0\", \"westus\") — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> create_resource(\"res1\", \"CustomVision.Prediction\", \"S0\", \"westus\") — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "48": {
    "correct": "<strong>✓ Correct answer: B) Host the Computer Vision endpoint in a container on an on-premises server.</strong><br>To keep sensitive documents off the public cloud, run the Computer Vision OCR capability in a <strong>container hosted on your own on-premises server</strong>. Containers let you run the AI locally.",
    "wrong": "<strong>A)</strong> Build an on-premises web app to query the Computer Vision endpoint. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Host an exported Open Neural Network Exchange (ONNX) model on an on-premises server. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Build an Azure web app to query the Computer Vision endpoint. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "49": {
    "correct": "<strong>✓ Correct answer: B) optical character recognition (OCR)</strong><br>To make the words inside scanned/handwritten JPEGs searchable, the skillset must run <strong>optical character recognition (OCR)</strong>, which turns the picture of text into actual searchable text.",
    "wrong": "<strong>A)</strong> image analysis — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> key phrase extraction — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> document extraction — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "50": {
    "correct": "<strong>✓ Correct answer: B) Call the face detection API repeatedly and check for changes to the FaceAttributes.HeadPose attribute.</strong><br>To prove the person on camera is real and not a photo, call face detection repeatedly and watch the <strong>HeadPose</strong> change — a live person naturally moves their head, while a still photo does not.",
    "wrong": "<strong>A)</strong> Call the face detection API and retrieve the face rectangle by using the FaceRectangle attribute. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Call the face detection API and use the FaceLandmarks attribute to calculate the distance between pupils. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Call the face detection API repeatedly and check for changes to the FaceAttributes.Accessories attribute. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Computer Vision"
  },
  "51": {
    "correct": "<strong>✓ Correct answer: A) From the Azure portal, configure parallel indexing.</strong><br>To build a large index faster, turn on <strong>parallel indexing</strong> so the indexer processes many documents at the same time, cutting the total build time.",
    "wrong": "<strong>B)</strong> From the Azure portal, configure scheduled indexing. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Configure field mappings by using the REST API. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Create a text-based indexer by using the REST API. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "52": {
    "correct": "<strong>✓ Correct answer: B) the Read API in Computer Vision</strong><br>For huge volumes of printed text inside images, the <strong>Read API in Computer Vision</strong> is the low-effort, scalable way to pull the text out (OCR).",
    "wrong": "<strong>A)</strong> Computer Vision Image Analysis — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Form Recognizer — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Azure Cognitive Service for Language — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "53": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>As before, the Smart Labeler only suggests labels for existing classes — it can't add new categories by itself. You'd need to add labeled images and retrain. Answer: No.<br><br><strong>Status note (verified October 2026):</strong> Custom Vision retires on September 25, 2028. The answer still reflects how the service works today, but for new solutions consider multimodal models or Azure Content Understanding.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Computer Vision"
  },
  "54": {
    "correct": "<strong>✓ Correct answer: C) Azure.AI.Language.Conversations</strong><br>To call a Language \"intent\" (conversational understanding) model from C#, add the <strong>Azure.AI.Language.Conversations</strong> NuGet package.",
    "wrong": "<strong>A)</strong> Universal.Microsoft.CognitiveServices.Speech — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> SpeechServicesToolkit — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Xamarin.Cognitive.Speech — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "55": {
    "correct": "<strong>✓ Correct answer: B) storageConnectionString  ·  E) objects</strong><br>A <strong>knowledge store</strong> needs a <strong>storageConnectionString</strong> (where to write) and projections. To save the posts and their sentiment as JSON documents, you use the <strong>objects</strong> projection — so those two fields.",
    "wrong": "<strong>A)</strong> storageContainer — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> files — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> tables — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "56": {
    "correct": "<strong>✓ Correct answer: B) Provide grounding content.  ·  C) Add sample request/response pairs.</strong><br>With the least effort (no retraining), you improve a chatbot by giving it <strong>grounding content</strong> (relevant facts to base answers on) and <strong>sample request/response pairs</strong> (a few examples that show the desired style). Both shape better answers via the prompt.",
    "wrong": "<strong>A)</strong> Fine-tune the model. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Retrain the language model by using your own data. — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Train a custom large language model (LLM). — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "57": {
    "correct": "<strong>✓ Correct answer: D) the endpoint URI and subscription key</strong><br>The simplest way for an app to connect to a Cognitive Services resource is the <strong>endpoint URI and the subscription key</strong> — least administrative effort (managed identity is more secure but needs more setup).",
    "wrong": "<strong>A)</strong> a system-assigned managed identity and an X.509 certificate — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> the endpoint URI and an OAuth token — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> the endpoint URI and a shared access signature (SAS) token — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "58": {
    "correct": "<strong>✓ Correct answer: C) image descriptions in Computer Vision  ·  D) image type detection in Computer Vison</strong><br>Two Computer Vision features cover the two needs: <strong>image type detection</strong> tells photo vs. drawing, and <strong>image descriptions</strong> writes the caption.<br><br><strong>Status note (verified October 2026):</strong> Azure AI Vision Image Analysis 3.2 and 4.0 retire on September 25, 2028. The answer is still correct for the service as it exists today; new solutions can use multimodal models or Azure Content Understanding. Image type detection is an Image Analysis 3.2 feature.",
    "wrong": "<strong>A)</strong> object detection in Computer Vision — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> content tags in Computer Vision — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> image classification in Custom Vision — This option does not satisfy the specific requirement described in the question.",
    "domain": "Computer Vision"
  },
  "59": {
    "correct": "<strong>✓ Correct answer: B) the subscription key, the subscription region, and the content type</strong><br>A Translator REST request needs three headers: the <strong>subscription key</strong>, the <strong>subscription region</strong> (where the resource lives), and the <strong>content type</strong>.",
    "wrong": "<strong>A)</strong> the subscription key and the client trace ID — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> the resource ID and the content language — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> the access control request, the content type, and the content length — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "60": {
    "correct": "<strong>✓ Correct answer: C) Azure Cognitive Services</strong><br>To reach several services (Decision + Language) through a single endpoint and key, create a multi-service <strong>Azure Cognitive Services (Azure AI services)</strong> resource.",
    "wrong": "<strong>A)</strong> Language — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Speech — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Content Moderator — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "61": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>As noted earlier, CMK encryption only affects how data is encrypted at rest — it does nothing for query capacity, so it can't reduce throttling. Answer: No.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Information Extraction"
  },
  "62": {
    "correct": "<strong>✓ Correct answer: C) Set the Temperature parameter for the model to 0.</strong><br><strong>Temperature</strong> controls how random the model's wording is. Setting it to <strong>0</strong> makes responses the most focused and consistent, which is what you want for accurate reservations.",
    "wrong": "<strong>A)</strong> Configure the model to include data from the travel agent's database. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Set the Top P parameter for the model to 0. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Modify the system message used by the model to specify that the answers must be accurate. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "63": {
    "correct": "<strong>✓ Correct answer: D) priming</strong><br>Giving the model a role and style up front (\"you are an assistant that explains like to a 4-year-old\") is <strong>priming</strong> — you set the context/behavior before the real question.<br><br><strong>Status note (verified October 2026):</strong> GPT-3.5 Turbo (gpt-35-turbo) versions are retired, and Azure AI Studio is now the Microsoft Foundry portal. The prompting concept tested here still applies to current models.",
    "wrong": "<strong>A)</strong> few-shot learning — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> affordance — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> chain of thought — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "64": {
    "correct": "<strong>✓ Correct answer: C) a content filter</strong><br>To stop hateful output, configure a <strong>content filter</strong> on the model. Content filters detect and block harmful categories such as hate speech in both prompts and responses.",
    "wrong": "<strong>A)</strong> the Frequency penalty parameter — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> abuse monitoring — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> the Temperature parameter — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "65": {
    "correct": "<strong>✓ Correct answer: D) virtual network rules</strong><br>To let only specific Azure services reach the Language service with the least effort, use <strong>virtual network rules</strong> (service endpoints) that permit those subnets.",
    "wrong": "<strong>A)</strong> IPsec rules — IPsec site-to-site rules connect networks but do not define which subnets may call an Azure AI Language endpoint.<br><strong>B)</strong> Azure Application Gateway — Application Gateway load-balances and secures web traffic; it does not configure subnet-level access rules on an Azure AI Language resource.<br><strong>C)</strong> a virtual network gateway — A virtual network gateway connects on-premises or peer networks via VPN or ExpressRoute—it is not the service firewall setting on Language.",
    "domain": "Text Analysis & Speech"
  },
  "66": {
    "correct": "<strong>✓ Correct answer: C) the deployment name, endpoint, and key</strong><br>To connect an app with the Azure OpenAI SDK you need three things: the <strong>deployment name</strong> (the name you gave your deployed model), the <strong>endpoint</strong>, and the <strong>key</strong>.",
    "wrong": "<strong>A)</strong> the endpoint, key, and model name — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> the deployment name, key, and model name — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> the endpoint, key, and model type — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "67": {
    "correct": "<strong>✓ Correct answer: B) azure-ai-language-conversations</strong><br>To call a Language conversational (intent) model from Python, install the <strong>azure-ai-language-conversations</strong> package.",
    "wrong": "<strong>A)</strong> azure-cognitiveservices-language-textanalytics — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> azure-mgmt-cognitiveservices — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> azure-cognitiveservices-speech — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "68": {
    "correct": "<strong>✓ Correct answer: B) the effect attribute of the voice element</strong><br>In SSML, the <strong>effect</strong> attribute on the <code>voice</code> element optimizes the audio for a specific playback scenario (such as car speakers), improving voice quality in vehicles.",
    "wrong": "<strong>A)</strong> the style attribute of the mstts:express-as element — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> the pitch attribute of the prosody element — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> the level attribute of the emphasis element — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "69": {
    "correct": "<strong>✓ Correct answer: C) invoice</strong><br>An invoice has standard fields — billing/shipping address, customer ID, amount due, due date, tax, subtotal. The prebuilt <strong>invoice</strong> model extracts exactly those with no custom training, so it's the least effort.",
    "wrong": "<strong>A)</strong> custom extraction model — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> contract — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> general document — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "70": {
    "correct": "<strong>✓ Correct answer: C) Add the additional contract format to the existing training set. Retrain the model.</strong><br>To support one more contract layout with the least effort, add samples of the new format to the <strong>existing</strong> training set and <strong>retrain</strong> the same custom model (no need to build a new one).",
    "wrong": "<strong>A)</strong> Lower the confidence score threshold of App1. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Create a new training set and add the additional contract format to the new training set. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Create and train a new custom model. — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Lower the accuracy threshold of App1. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "71": {
    "correct": "<strong>✓ Correct answer: C) embeddings</strong><br>To compare documents by meaning you turn them into number lists (vectors). An <strong>embeddings</strong> model produces those numeric vectors, which you then compare for similarity.<br><br><strong>Status note (verified October 2026):</strong> DALL-E appears only as a distractor. DALL-E 3 was retired on March 4, 2026; image generation now uses the GPT-image series.",
    "wrong": "<strong>A)</strong> GPT-3.5 — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> GPT-4 — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> DALL-E — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "72": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br>The <strong>Safety Metaprompt</strong> feature is about writing system instructions, not about testing the content filter on sample questions — so it does not meet the requirement. Answer: No. (Use \"Moderate text content\" to run such tests.)",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Generative AI & Agents"
  },
  "73": {
    "correct": "<strong>✓ Correct answer: A) Yes</strong><br><strong>Protected Material Detection</strong> in Content Safety Studio lets you submit sample content and see results in the portal, which fits \"running tests on sample questions.\" Answer: Yes.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "74": {
    "correct": "<strong>✓ Correct answer: B) Cognitive Services OpenAI Contributor</strong><br>Adding custom data sources (\"on your data\") to Azure OpenAI requires the <strong>Cognitive Services OpenAI Contributor</strong> role — the least-privilege role that allows it.",
    "wrong": "<strong>A)</strong> Search Service Contributor — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Cognitive Services Contributor — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Search Index Data Contributor — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "75": {
    "correct": "<strong>✓ Correct answer: A) Cognitive Services OpenAI User</strong><br>To view endpoints, see which models can be deployed, and generate text/images using <em>already-deployed</em> models, the least-privilege role is <strong>Cognitive Services OpenAI User</strong> (read + inference, but not management).<br><br><strong>Status note (verified October 2026):</strong> Azure OpenAI Studio is now part of the Microsoft Foundry portal; the least-privilege role logic is unchanged.",
    "wrong": "<strong>B)</strong> Cognitive Services Contributor — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Contributor — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Cognitive Services OpenAI Contributor — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "76": {
    "correct": "<strong>✓ Correct answer: C) Azure AI Content Safety Studio</strong><br>To detect sexually explicit images with the least effort, use <strong>Azure AI Content Safety Studio</strong>, which moderates image content out of the box.<br><br><strong>Status note (verified October 2026):</strong> Azure AI Studio (a distractor here) is now the Microsoft Foundry portal.",
    "wrong": "<strong>A)</strong> Visual Studio — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Vision Studio in Azure AI Vision — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Azure AI Studio — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "77": {
    "correct": "<strong>✓ Correct answer: B) No</strong><br><strong>Monitor online activity</strong> only shows usage dashboards — it isn't a way to run tests on sample questions to tune the filter. Answer: No.",
    "wrong": "<strong>A)</strong> Yes — This solution pattern does not meet the stated private connectivity or technical requirement.",
    "domain": "Generative AI & Agents"
  },
  "78": {
    "correct": "<strong>✓ Correct answer: A) File1.tsv only</strong><br>The OpenAI CLI data-preparation tool accepts tabular/JSON data. Of the files listed, only <strong>File1.tsv</strong> is in a supported format, so only it can be uploaded.",
    "wrong": "<strong>B)</strong> File2.xml only — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> File3.pdf only — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> File4.xlsx only — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File1.tsv and File4.xslx only — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "79": {
    "correct": "<strong>✓ Correct answer: D) speech-to-text in the Azure AI Speech service</strong><br>The user <em>asks</em> the question out loud, so the signal is in the <strong>audio</strong>, not the picture. <strong>Speech-to-text</strong> in Azure AI Speech turns the microphone audio into text you can scan for questions, with no model to train. Custom Vision object detection would need a custom-trained gesture model and still could not tell that a question was spoken. This item repeats Q111; the source key (A) was corrected to D so both agree.",
    "wrong": "<strong>A)</strong> object detection in Azure AI Custom Vision — would need a custom gesture model and cannot detect that a question was spoken; Custom Vision also retires on September 25, 2028.<br><strong>B)</strong> the Face service in Azure AI Vision — detects and analyzes faces, not spoken questions.<br><strong>C)</strong> language detection in Azure AI Language Service — identifies which language text is in; it needs text, not audio.",
    "domain": "Text Analysis & Speech"
  },
  "80": {
    "correct": "<strong>✓ Correct answer: C) Azure AI Content Safety</strong><br>To check all input and output for objectionable content, you first create an <strong>Azure AI Content Safety</strong> resource — it's the service that does the checking.",
    "wrong": "<strong>A)</strong> Azure Machine Leaning — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Log Analytics — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Microsoft Defender Threat Intelligence (Defender TI) — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "81": {
    "correct": "<strong>✓ Correct answer: C) File3.tiff only</strong><br>Document Intelligence only analyzes <strong>supported file formats</strong>. Based on the files in the table, only <strong>File3.tiff</strong> is a format the service accepts, so only it can be analyzed.",
    "wrong": "<strong>A)</strong> File1.pdf only — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> File2.jpg only — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> File2.jpg and File3.tiff only — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File1.pdf, File2.jpg, and File3.tiff — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "82": {
    "correct": "<strong>✓ Correct answer: D) a blacklist</strong><br>A <strong>blocklist</strong> (also called a blacklist) lets you supply your own list of offensive terms to flag, which is the lowest-effort way to catch specific obscure words.",
    "wrong": "<strong>A)</strong> a text classifier — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> text moderation — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> language detection — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "83": {
    "correct": "<strong>✓ Correct answer: A) text-embedding-ada-002</strong><br><strong>text-embedding-ada-002</strong> is the embeddings model that turns text into vectors, which you then compare with <strong>cosine similarity</strong> to find matching phrases.<br><br><strong>Status note (verified October 2026):</strong> GPT-35 Turbo appears only as a distractor; its versions are retired. The embeddings-plus-cosine-similarity concept still applies to current embedding models.",
    "wrong": "<strong>B)</strong> GPT-4 — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> GPT-35 Turbo — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> GPT-4-32k — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "84": {
    "correct": "<strong>✓ Correct answer: A) File1 and File2 only</strong><br>Training a custom extraction model needs supported document formats and enough samples. Based on the table, only <strong>File1 and File2</strong> meet those requirements, so only they can be uploaded.",
    "wrong": "<strong>B)</strong> File2, File4, and File5 only — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> File1, File2, and File4 only — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> File2 and File5 only — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File1, File2, File3, File4, and File5 — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "85": {
    "correct": "<strong>✓ Correct answer: A) Yes</strong><br><strong>Moderate text content</strong> in Content Safety Studio lets you run sample text through the filters and adjust sensitivity — exactly how you test and tune the content filter. Answer: Yes.",
    "wrong": "<strong>B)</strong> No — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "86": {
    "correct": "<strong>✓ Correct answer: D) Az cognitive services account show</strong><br><code>az cognitiveservices account show</code> returns the details of a created Azure AI services account, which identifies it in the pipeline with the least effort.",
    "wrong": "<strong>A)</strong> Az resource link — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Az account list — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Az cognitive services account network-rule — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "87": {
    "correct": "<strong>✓ Correct answer: B) Jailbreak risk detection</strong><br><strong>Jailbreak risk detection</strong> (Prompt Shields) blocks prompts that try to trick the model into ignoring its built-in safety rules. That's exactly what's needed here.",
    "wrong": "<strong>A)</strong> Protected material text detection — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Monitor online activity — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Moderate text content — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "88": {
    "correct": "<strong>✓ Correct answer: C) File3. tiff only</strong><br>As with the similar item, Document Intelligence only accepts supported formats; based on the file table, only <strong>File3.tiff</strong> qualifies.",
    "wrong": "<strong>A)</strong> File1.pdf only — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> File2.jpg only — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> File2.jpg and File3.tiff only — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File1.pdf, File2,jpg, and File3,tiff — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "89": {
    "correct": "<strong>✓ Correct answer: D) Azure Al Language custom text classification</strong><br>To sort input into categories you define yourself, use <strong>Azure AI Language custom text classification</strong> — you provide the categories and example texts, and it learns to classify new input.",
    "wrong": "<strong>A)</strong> Azure OpenAI text summarization — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Azure OpenAI text classification — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure Al Language custom named entity recognition (NER) — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "90": {
    "correct": "<strong>✓ Correct answer: B) Add // what does function F do to the prompt.</strong><br>To make the model explain code while keeping costs low, just add a short comment to the prompt like <code>// what does function F do</code>. A tiny prompt addition is far cheaper than switching to a bigger model.<br><br><strong>Status note (verified October 2026):</strong> GPT-3.5 Turbo (gpt-35-turbo) versions are retired, and Azure AI Studio is now the Microsoft Foundry portal. The prompting concept tested here still applies to current models.",
    "wrong": "<strong>A)</strong> Change the model to GPT-4-32k. — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Add function F(explanation) to the prompt. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Set the temperature parameter to 1. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "91": {
    "correct": "<strong>✓ Correct answer: B) Azure AI Services</strong><br>To use both Speech and Language through a single endpoint and key, create a multi-service <strong>Azure AI Services</strong> resource.",
    "wrong": "<strong>A)</strong> Azure AI Content Safety — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure AI Speech — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Azure AI Language — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "92": {
    "correct": "<strong>✓ Correct answer: D) Cognitive Services OpenAI Contributor</strong><br>Uploading datasets and fine-tuning models requires the <strong>Cognitive Services OpenAI Contributor</strong> role — the least-privilege role that allows fine-tuning.",
    "wrong": "<strong>A)</strong> Cognitive Services Contributor — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Contributor — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Cognitive Services OpenAI User — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "93": {
    "correct": "<strong>✓ Correct answer: B) Azure Al Foundry</strong><br>Agents built with the Agent Service live in a <strong>project in Azure AI Foundry</strong> (now the <strong>Microsoft Foundry portal</strong>). You create the project there, deploy a model, and then add speech input and output to the agent — for example with the Azure Speech tools or Voice Live. Speech Studio configures standalone speech resources, and Language Studio configures text analysis; neither creates the agent project. The source key (C, Speech Studio) was corrected to B.",
    "wrong": "<strong>A)</strong> Language Studio — configures text analysis features; it does not create Agent Service projects.<br><strong>C)</strong> Speech studio — configures standalone speech resources; speech is added to the agent after the Foundry project exists.<br><strong>D)</strong> the Azure portal — creates the underlying Azure resources, but agents are built and managed in a Foundry project.",
    "domain": "Generative AI & Agents"
  },
  "94": {
    "correct": "<strong>✓ Correct answer: A) entity linking</strong><br><strong>Entity Linking</strong> not only recognizes an entity but links it to its <strong>Wikipedia</strong> article, adding the supporting reference you need.",
    "wrong": "<strong>B)</strong> custom entity extraction recognition (NER) — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure Al Content Safety — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> key phrase extraction — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "95": {
    "correct": "<strong>✓ Correct answer: D) EntityRecognitionSkill</strong><br>The <strong>EntityRecognitionSkill</strong> detects named entities during enrichment, including <strong>locations</strong> (geographic places). So it's the built-in skill to include.",
    "wrong": "<strong>A)</strong> AzureOpenAIEmbeddingSkill — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Document Extract ionSkill — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> EntityLinkingSkill — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "96": {
    "correct": "<strong>✓ Correct answer: D) File1.pdf, File2.jpg. File3.docx, and FileS.png only</strong><br>Azure AI Content Understanding analyzes common formats — <strong>PDF, JPG, DOCX, and PNG</strong> — but not <code>.webp</code>. So the correct set is the one with those four formats (and without webp).",
    "wrong": "<strong>A)</strong> File1 .pdf and File3.docx only — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> File1.pdf, File2jpg, and File5.png only — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> File1.pdf, File2.jpg. and File3.docx only — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File1.pdf. File2.jpg, File3.docx. File4.webp, and File5.png — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "97": {
    "correct": "<strong>✓ Correct answer: B) 0.0</strong><br>Content Safety scores how harmful an image is. A plain <strong>circle</strong> contains nothing harmful, so the severity score it returns is <strong>0.0</strong>.",
    "wrong": "<strong>A)</strong> 0 — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> 7 — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> 100 — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "98": {
    "correct": "<strong>✓ Correct answer: A) Azure Al Language</strong><br>To return the <em>exact same</em> answer to a question every time with the least effort, use <strong>Azure AI Language question answering</strong> (a curated Q&A knowledge base), not a generative model that varies its wording.",
    "wrong": "<strong>B)</strong> Azure Machine Learning — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure OpenAI — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Azure Al Document Intelligence — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "99": {
    "correct": "<strong>✓ Correct answer: A) Sign in to Content Safety Studio and select Moderate text content.  ·  B) From the Azure portal, create an Azure Al Content Safety resource.</strong><br>To prototype harmful-content detection fast: first <strong>create an Azure AI Content Safety resource</strong> in the portal, then in <strong>Content Safety Studio select \"Moderate text content\"</strong> to test it.",
    "wrong": "<strong>C)</strong> From the Azure portal, create an Azure OpenAI resource. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Sign in to Azure Al Foundry and select Safety + security. — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Sign in to Content Safety Studio and select Protected material detection for text. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "100": {
    "correct": "<strong>✓ Correct answer: C) Upgrade the business card model to v3.0</strong><br>To read QR codes on business cards, <strong>upgrade the business card model to v3.0</strong> — the newer version adds that capability, which is the least-effort fix.",
    "wrong": "<strong>A)</strong> Deploy a custom model. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Implement the read model. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Implement the contract model — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "101": {
    "correct": "<strong>✓ Correct answer: C) Azure Al Vision  ·  D) Azure Al Content Safety</strong><br>To block inappropriate uploaded images you can use either <strong>Azure AI Vision</strong> or <strong>Azure AI Content Safety</strong> — both can flag adult/inappropriate images, so each is a complete solution.<br><br><strong>Status note (verified October 2026):</strong> Azure AI Vision Image Analysis 3.2 and 4.0 retire on September 25, 2028. The answer is still correct for the service as it exists today; new solutions can use multimodal models or Azure Content Understanding. Azure AI Content Safety remains the recommended service for moderating images.",
    "wrong": "<strong>A)</strong> Microsoft Defender for Cloud Apps — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Azure Al Custom Vision — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Azure Al Document Intelligence — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "102": {
    "correct": "<strong>✓ Correct answer: B) custom named entity recognition (NER)</strong><br>To find industry-specific technical terms with little effort, train a <strong>custom Named Entity Recognition (custom NER)</strong> model that learns to recognize your domain's terms.",
    "wrong": "<strong>A)</strong> key phrase extraction — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> conversational language under-standing (CLU) — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> language detection — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "103": {
    "correct": "<strong>✓ Correct answer: B) a multi label classification project</strong><br>To tag each document as book, comic, or magazine, use a <strong>custom text classification project</strong> in Language Studio (the multi-label classification project type), which learns your categories from examples.<br><br><strong>Status note (verified October 2026):</strong> Custom text classification retires on March 31, 2029, and Language Studio is retired on March 20, 2027 as its features move into the Microsoft Foundry portal.",
    "wrong": "<strong>A)</strong> a custom extraction model — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> a custom named entity recognition (NER) project — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> a multi label image classification model — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "104": {
    "correct": "<strong>✓ Correct answer: D) Azure Al Language</strong><br>To detect what language a message is written in, use <strong>Azure AI Language</strong>'s language detection feature.",
    "wrong": "<strong>A)</strong> Azure Al Speech — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Azure Al Content Safety — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure Al Translator — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "105": {
    "correct": "<strong>✓ Correct answer: C) Azure AI Content Safety</strong><br>As with the earlier item, to check all input and output for objectionable content you first create an <strong>Azure AI Content Safety</strong> resource.",
    "wrong": "<strong>A)</strong> Azure Machine Learning — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Log Analytics — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Microsoft Defender Threat intelligence (Defender TI) — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "106": {
    "correct": "<strong>✓ Correct answer: B) JSONL</strong><br>Fine-tuning training data must be in <strong>JSONL</strong> (JSON Lines) format — one prompt/completion pair per line.",
    "wrong": "<strong>A)</strong> XML — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> CSV — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> TSV — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "107": {
    "correct": "<strong>✓ Correct answer: B) Media asset management</strong><br>For sentiment analysis over a large video library with the least effort in Content Understanding, use the <strong>Media asset management</strong> template, which is built for analyzing media at scale.",
    "wrong": "<strong>A)</strong> Video shot analysis — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Advertising — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "108": {
    "correct": "<strong>✓ Correct answer: A) Azure.AI.Translation.Text</strong><br>To detect message language from code, install the <strong>Azure.AI.Translation.Text</strong> SDK package (the Translator service can also detect language).",
    "wrong": "<strong>B)</strong> Microsoft.CognitiveServices.Speech — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure.AI.Translation.Document — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Azure.AI.Translation.Speech — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "109": {
    "correct": "<strong>✓ Correct answer: D) Azure AI Translator</strong><br><strong>Azure AI Translator</strong> can detect the language of incoming text in real time, so it's a valid choice for identifying the message language.",
    "wrong": "<strong>A)</strong> Azure AI Foundry Content Safety — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Azure AI Speech — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Azure AI Language — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "110": {
    "correct": "<strong>✓ Correct answer: B) Create a private endpoint  ·  D) Certificate a custom subdomain.</strong><br>As before, using a Microsoft Entra ID token with the Speech service requires both a <strong>custom subdomain</strong> and a <strong>private endpoint</strong>.",
    "wrong": "<strong>A)</strong> Create a Conditional Access — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Request an X.509 certificate — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Enable a virtual network service endpoint. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "111": {
    "correct": "<strong>✓ Correct answer: D) speech-to-text in the Azure Al Speech service</strong><br>Listening to the user's <em>microphone</em> to catch when they ask a question is done with the least effort using <strong>speech-to-text</strong> in Azure AI Speech, which turns the audio into text you can scan.",
    "wrong": "<strong>A)</strong> object detection in Azure Al Custom Vision — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> the Face service in Azure Al Vision — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> language detection in Azure Al Language Service — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "112": {
    "correct": "<strong>✓ Correct answer: B) Add// what does function F do? to the prompt.</strong><br>As in the similar item, add a short comment such as <code>// what does function F do?</code> to the prompt. A small prompt tweak costs far less than switching to a larger model.<br><br><strong>Status note (verified October 2026):</strong> GPT-3.5 Turbo (gpt-35-turbo) versions are retired, and Azure AI Studio is now the Microsoft Foundry portal. The prompting concept tested here still applies to current models.",
    "wrong": "<strong>A)</strong> Change the model to GPT-4-32lc — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> Add function F(explanation) to the prompt. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Set the temperature parameter to 1. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Generative AI & Agents"
  },
  "113": {
    "correct": "<strong>✓ Correct answer: A) Make API queries to the autocomplete endpoint and include suggesterName in the body.  ·  B) Add a suggester that has the three product name fields as source fields.  ·  F) Set the analyzer property for the three product name variants.</strong><br>Autocomplete needs a <strong>suggester</strong>. So add a suggester whose source fields are the product-name fields, set the <strong>analyzer</strong> on those fields, and call the <strong>autocomplete</strong> endpoint passing <code>suggesterName</code> in the request.",
    "wrong": "<strong>C)</strong> Make API queries to the search endpoint and include the product name fields in the searchFields query parameter. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> Add a suggester for each of the three product name fields. — A suggester powers autocomplete and suggestions, not equivalent-term expansion—that is a synonym map.<br><strong>E)</strong> Set the searchAnalyzer property for the three product name variants. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "114": {
    "correct": "<strong>✓ Correct answer: A) The index size will increase.  ·  B) Query times will increase.  ·  F) Azure Key Vault is required.</strong><br>Customer-managed key (CMK) encryption needs <strong>Azure Key Vault</strong> to store the key, and the extra encryption makes the index <strong>larger</strong> and queries <strong>slower</strong>. So: index size increases, query times increase, and Key Vault is required.",
    "wrong": "<strong>C)</strong> A self-signed X.509 certificate is required. — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> The index size will decrease. — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Query times will decrease. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Plan & Manage AI Solutions"
  },
  "115": {
    "correct": "<strong>✓ Correct answer: A) File1  ·  C) File3  ·  F) File6</strong><br>A custom Form Recognizer model needs supported file formats and at least five samples of the same layout. Based on the table, <strong>File1, File3, and File6</strong> are valid training files.",
    "wrong": "<strong>B)</strong> File2 — This option does not satisfy the specific requirement described in the question.<br><strong>D)</strong> File4 — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File5 — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "116": {
    "correct": "<strong>✓ Correct answer: C) Retrieve the group memberships of the user.  ·  D) Add allowed groups to each index entry.  ·  F) Supply the groups as a filter for the search requests.</strong><br>For document-level security: look up the signed-in user's <strong>group memberships</strong>, store the <strong>allowed groups</strong> on each indexed document, and pass those groups as a <strong>filter</strong> on the search query so users only see what they're allowed to.",
    "wrong": "<strong>A)</strong> Send Azure AD access tokens with the search request. — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> Retrieve all the groups. — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> Create one index per group. — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  },
  "117": {
    "correct": "<strong>✓ Correct answer: C) textType=html  ·  D) to=el  ·  F) toScript=Latn</strong><br>To translate a webpage into Greek with Roman-letter transliteration, add three parameters: <code>to=el</code> (translate to Greek), <code>textType=html</code> (the content is HTML), and <code>toScript=Latn</code> (write the result in the Latin alphabet).",
    "wrong": "<strong>A)</strong> toScript=Cyrl — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> from=el — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> textType=plain — This option does not satisfy the specific requirement described in the question.",
    "domain": "Text Analysis & Speech"
  },
  "118": {
    "correct": "<strong>✓ Correct answer: D) File1.pdf, File2.jpg. File3.docx, and FileS.png only</strong><br>As with the matching item, Azure AI Content Understanding supports <strong>PDF, JPG, DOCX, and PNG</strong> but not <code>.webp</code> — so the correct answer is the four-format set without webp.",
    "wrong": "<strong>A)</strong> File1 .pdf and File3.docx only — This option does not satisfy the specific requirement described in the question.<br><strong>B)</strong> File1.pdf, File2jpg, and File5.png only — This option does not satisfy the specific requirement described in the question.<br><strong>C)</strong> File1.pdf, File2.jpg. and File3.docx only — This option does not satisfy the specific requirement described in the question.<br><strong>E)</strong> File1.pdf. File2.jpg, File3.docx. File4.webp, and File5.png — This option does not satisfy the specific requirement described in the question.",
    "domain": "Information Extraction"
  }
};
