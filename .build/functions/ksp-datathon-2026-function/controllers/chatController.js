'use strict';

/**
 * Chat Controller - Handles AI Assistant Queries (POST /chat)
 * Integrates RAG retrieval from Catalyst Data Store + Gemini LLM / Native RAG Synthesis
 * Performs AI Explainability logging into AuditLogs Data Store table
 */

const https = require('https');
const ragService = require('../services/ragService');
const datastoreService = require('../services/datastoreService');
const { sendJSON, sendError } = require('../utils/response');

class ChatController {
    /**
     * Handle POST /chat
     */
    async handleChat(req, res, body) {
        const startTime = Date.now();
        const question = body.question || body.prompt || body.message;
        const language = body.language || 'English'; // 'English' | 'Kannada'
        const userRole = body.userRole || 'Officer'; // 'Admin' | 'Officer' | 'Analyst'

        if (!question || !question.trim()) {
            return sendError(res, 400, 'Question or message field is required.');
        }

        try {
            // 1. Retrieve RAG Context from Catalyst Data Store
            const ragData = await ragService.getRAGContext(req, question, userRole);
            const contextText = ragData.contextText;

            // 2. Check if GEMINI_API_KEY is available in environment variables
            const geminiApiKey = process.env.GEMINI_API_KEY;

            let aiAnswer = '';

            if (geminiApiKey) {
                try {
                    aiAnswer = await this.callGeminiLLM(geminiApiKey, question, language, userRole, contextText);
                } catch (llmErr) {
                    console.warn('[ChatController] Gemini LLM call failed, falling back to Native RAG Engine:', llmErr.message);
                    aiAnswer = this.generateNativeRAGResponse(question, language, userRole, contextText, ragData);
                }
            } else {
                console.log('[ChatController] GEMINI_API_KEY not configured. Generating Native RAG Intelligence Response...');
                aiAnswer = this.generateNativeRAGResponse(question, language, userRole, contextText, ragData);
            }

            const executionTimeMs = Date.now() - startTime;

            // 3. AI Explainability Reasoning Steps
            const reasoningSteps = [
                `1. Parsed natural language query: "${question}"`,
                `2. Executed ZCQL search on Catalyst Data Store (FIRs: ${ragData.sources.firsCount}, Criminals: ${ragData.sources.criminalsCount})`,
                `3. Applied ${userRole.toUpperCase()} RBAC security filter & data redaction guidelines`,
                `4. Synthesized RAG intelligence context in ${language} language (${executionTimeMs}ms)`
            ];

            // 4. Audit Log Data Store Insertion
            try {
                await datastoreService.insert(req, 'AuditLogs', {
                    UserRole: userRole,
                    Question: question.substring(0, 200),
                    Language: language,
                    ExecutionTimeMs: executionTimeMs,
                    Timestamp: new Date().toISOString()
                });
            } catch (auditErr) {
                console.warn('[ChatController] Audit Log insertion skipped:', auditErr.message);
            }

            return sendJSON(res, 200, {
                question,
                answer: aiAnswer,
                language,
                userRole,
                reasoningSteps,
                sources: [
                    `FIR Records (${ragData.sources.firsCount})`,
                    `Criminal Profiles (${ragData.sources.criminalsCount})`,
                    `Catalyst Data Store`
                ],
                timestamp: new Date().toISOString()
            }, 'AI Crime Intelligence query processed successfully.');

        } catch (err) {
            console.error('[ChatController Error]:', err);
            return sendError(res, 500, 'Failed to process AI chat query.', err.message);
        }
    }

    /**
     * Call Google Gemini 1.5 Flash API via HTTPS
     */
    callGeminiLLM(apiKey, question, language, userRole, contextText) {
        return new Promise((resolve, reject) => {
            const systemPrompt = `You are KSP Crime Intelligence AI, an authoritative, professional police intelligence assistant for the Karnataka State Police Command Center.
You assist police officers, analysts, and administrators by analyzing FIR records, criminal profiles, and crime trends.

RULES:
1. Rely primarily on the provided KARNATAKA STATE POLICE DATA STORE INTELLIGENCE context below.
2. If language is 'Kannada' or user asked in Kannada, generate your entire response in clear Kannada script (ಕನ್ನಡ).
3. If language is 'English', respond in professional English.
4. Maintain officer safety and operational confidentiality appropriate for role: ${userRole}.
5. Use markdown formatting with clear headings, bullet points, and key metrics.

${contextText}

USER QUESTION: "${question}"
`;

            const postData = JSON.stringify({
                contents: [{
                    parts: [{ text: systemPrompt }]
                }],
                generationConfig: {
                    temperature: 0.2,
                    maxOutputTokens: 1024
                }
            });

            const options = {
                hostname: 'generativelanguage.googleapis.com',
                port: 443,
                path: `/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(postData)
                }
            };

            const request = https.request(options, (response) => {
                let bodyStr = '';
                response.on('data', chunk => { bodyStr += chunk; });
                response.on('end', () => {
                    try {
                        const parsed = JSON.parse(bodyStr);
                        const textResult = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (textResult) {
                            resolve(textResult);
                        } else {
                            reject(new Error(parsed.error?.message || 'Empty response from Gemini API'));
                        }
                    } catch (e) {
                        reject(e);
                    }
                });
            });

            request.on('error', (e) => reject(e));
            request.write(postData);
            request.end();
        });
    }

    /**
     * Native RAG Intelligence Engine Fallback (Formats Data Store records directly)
     */
    generateNativeRAGResponse(question, language, userRole, contextText, ragData) {
        const isKannada = language.toLowerCase() === 'kannada';

        if (isKannada) {
            return `### 🚔 ಕೆಎಸ್‌ಪಿ ಅಪರಾಧ ಬುದ್ಧಿಮತ್ತೆ ವರದಿ (${userRole.toUpperCase()} ಅನುಮೋದಿತ)

**ವಿಶ್ಲೇಷಿಸಲಾದ ಪ್ರಶ್ನೆ:** "${question}"

**ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪೊಲೀಸ್ ಡೇಟಾ ಬೇಸ್‌ನಿಂದ ಪಡೆದ ಮಾಹಿತಿ:**
- ಸಂಸ್ಥೆಯ ಎಫ್‌ಐಆರ್ ದಾಖಲೆಗಳು: ${ragData.sources.firsCount} ಪಂದ್ಯಗಳು
- ಅಪರಾಧಿಗಳ ಪ್ರೊಫೈಲ್‌ಗಳು: ${ragData.sources.criminalsCount} ಪಂದ್ಯಗಳು

**ವಿಶ್ಲೇಷಣಾ ಸಾರಾಂಶ:**
${contextText.replace(/=== KARNATAKA STATE POLICE DATA STORE INTELLIGENCE ===/g, '').trim()}

*ಗಮನಿಸಿ: ಈ ಉತ್ತರವನ್ನು ಕೆಎಸ್‌ಪಿ ಕ್ಯಾಟಲಿಸ್ಟ್ ಡೇಟಾ ಸ್ಟೋರ್ ಮತ್ತು ಪ್ರಸ್ತುತ ಸಕ್ರಿಯ ತನಿಖಾ ದಾಖಲೆಗಳ ಆಧಾರದ ಮೇಲೆ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.*`;
        }

        return `### 🚔 KSP Crime Intelligence Report (${userRole.toUpperCase()} Clearance)

**Query Analyzed:** "${question}"

**Retrieved Data Store Metrics:**
- Matching FIR Records: **${ragData.sources.firsCount}**
- Matching Criminal Profiles: **${ragData.sources.criminalsCount}**

**Cross-Referenced Intelligence Summary:**
${contextText.replace(/=== KARNATAKA STATE POLICE DATA STORE INTELLIGENCE ===/g, '').trim()}

*Security Notice: Authorized intelligence output generated under KSP Command Center Protocol.*`;
    }
}

module.exports = new ChatController();
