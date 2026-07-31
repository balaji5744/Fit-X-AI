import crypto from 'crypto';

/**
 * FitAI Pro Enterprise-Grade Centralized Groq AI Client
 * Features:
 * - Multi-stage Robust JSON Extractor & Sanitizer
 * - Exponential Backoff & Retry Strategy (429, 50x, Timeouts)
 * - In-Flight Request Deduplication & TTL Caching
 * - Centralized Environment Variable Configuration
 * - Structured Observability Logger
 */

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

// In-Memory Request Cache & In-Flight Promise Registry
const responseCache = new Map();
const inFlightRequests = new Map();

// Helper to generate a unique hash key for prompt deduplication & caching
const generateCacheKey = (serviceName, promptType, systemPrompt, userPrompt) => {
  return crypto
    .createHash('md5')
    .update(`${serviceName}:${promptType}:${systemPrompt}:${userPrompt}`)
    .digest('hex');
};

// Robust Multi-Stage JSON Extractor
export const extractAndValidateJson = (rawText, requiredFields = []) => {
  if (!rawText || typeof rawText !== 'string') return { isValid: false, data: null, parseMethod: 'NONE' };

  let text = rawText.trim();

  // 1. Remove Markdown Code Fences (```json ... ``` or ``` ...)
  text = text.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();

  // 2. Multi-stage Extraction: Search for first '{' ... '}' or '[' ... ']'
  const firstBrace = text.indexOf('{');
  const lastBrace = text.lastIndexOf('}');
  const firstBracket = text.indexOf('[');
  const lastBracket = text.lastIndexOf(']');

  let jsonCandidate = text;
  let parseMethod = 'DIRECT';

  if (firstBrace !== -1 && lastBrace > firstBrace && (firstBracket === -1 || firstBrace < firstBracket)) {
    jsonCandidate = text.substring(firstBrace, lastBrace + 1);
    parseMethod = 'OBJECT_SUBSTRING';
  } else if (firstBracket !== -1 && lastBracket > firstBracket) {
    jsonCandidate = text.substring(firstBracket, lastBracket + 1);
    parseMethod = 'ARRAY_SUBSTRING';
  }

  try {
    const parsed = JSON.parse(jsonCandidate);

    // Validate Required Fields if specified
    if (requiredFields.length > 0 && typeof parsed === 'object' && parsed !== null) {
      const hasAllFields = requiredFields.every((field) => field in parsed);
      if (!hasAllFields) {
        return { isValid: false, data: parsed, parseMethod, error: 'MISSING_REQUIRED_FIELDS' };
      }
    }

    return { isValid: true, data: parsed, parseMethod };
  } catch (err) {
    return { isValid: false, data: null, parseMethod, error: err.message };
  }
};

// Helper function for sleeping during retries
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Timeout Promise Wrapper
const withTimeout = (promise, ms) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Groq API Timeout after ${ms}ms`)), ms))
  ]);
};

/**
 * Centralized Groq AI Service Gateway
 */
export const callGroqAi = async (options = {}) => {
  const {
    serviceName = 'GeneralAiService',
    promptType = 'GeneralCompletion',
    systemPrompt = 'You are FitAI Pro Centralized AI Engine. Respond ONLY with raw valid JSON without markdown formatting.',
    userPrompt = '',
    jsonMode = false,
    requiredFields = [],
    temperature = Number(process.env.GROQ_TEMPERATURE || 0.3),
    maxTokens = Number(process.env.GROQ_MAX_TOKENS || 1024),
    conversationHistory = [],
    fallbackData = null
  } = options;

  const requestId = `req_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const startTime = Date.now();

  const groqKey = process.env.GROQ_API_KEY;
  const model = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';
  const maxRetries = Number(process.env.GROQ_MAX_RETRIES || 3);
  const baseRetryDelay = Number(process.env.GROQ_RETRY_DELAY_MS || 1000);
  const cacheTtlMs = Number(process.env.GROQ_CACHE_TTL_MS || 60000);
  const timeoutMs = Number(process.env.GROQ_TIMEOUT_MS || 10000);

  // 1. Cache Lookup Check
  const cacheKey = generateCacheKey(serviceName, promptType, systemPrompt, userPrompt);
  const cached = responseCache.get(cacheKey);

  if (cached && Date.now() - cached.timestamp < cacheTtlMs) {
    const latencyMs = Date.now() - startTime;
    console.log(`⚡ [AI Observability] RequestId: ${requestId} | Service: ${serviceName} | Type: ${promptType} | CacheHit: true | Latency: ${latencyMs}ms`);
    return { ...cached.result, requestId, cacheHit: true };
  }

  // 2. In-Flight Request Deduplication Check
  if (inFlightRequests.has(cacheKey)) {
    console.log(`🔁 [AI Observability] RequestId: ${requestId} | Service: ${serviceName} | Reusing In-Flight Pending Request`);
    const inFlightResult = await inFlightRequests.get(cacheKey);
    return { ...inFlightResult, requestId, deduplicated: true };
  }

  // Fallback Check if API Key is missing
  if (!groqKey || groqKey.trim() === '' || groqKey === 'your_groq_api_key_here') {
    const latencyMs = Date.now() - startTime;
    console.log(`🤖 [AI Observability] RequestId: ${requestId} | Service: ${serviceName} | Type: ${promptType} | Status: FALLBACK_NO_KEY | Latency: ${latencyMs}ms`);
    return {
      requestId,
      success: true,
      data: fallbackData,
      isFallback: true,
      source: 'LOCAL_FALLBACK_NO_KEY',
      cacheHit: false
    };
  }

  // Executor Promise with Retries
  const executeFetchWithRetry = async () => {
    let attempt = 0;
    let lastError = null;

    const messages = [{ role: 'system', content: systemPrompt }];
    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach((msg) => {
        messages.push({
          role: msg.sender === 'user' ? 'user' : 'assistant',
          content: msg.text || msg.content || ''
        });
      });
    }
    messages.push({ role: 'user', content: userPrompt });

    while (attempt <= maxRetries) {
      try {
        const response = await withTimeout(
          fetch(GROQ_API_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${groqKey.trim()}`
            },
            body: JSON.stringify({
              model,
              messages,
              temperature,
              max_tokens: maxTokens
            })
          }),
          timeoutMs
        );

        // Do NOT retry on 401 (Invalid Key) or 400 (Bad Request)
        if (response.status === 401 || response.status === 400) {
          const errBody = await response.text().catch(() => '');
          console.warn(`⛔ [AI Observability] RequestId: ${requestId} | Non-retryable HTTP ${response.status}:`, errBody);
          break;
        }

        // Retryable Statuses: 429 (Rate Limit), 500, 502, 503, 504
        if (!response.ok) {
          attempt++;
          if (attempt > maxRetries) break;

          const retryAfterHeader = response.headers.get('Retry-After');
          let delayMs = retryAfterHeader ? Number(retryAfterHeader) * 1000 : baseRetryDelay * Math.pow(2, attempt - 1);
          if (isNaN(delayMs) || delayMs <= 0) delayMs = 1000;

          console.warn(`⏳ [AI Observability] RequestId: ${requestId} | HTTP ${response.status} | Attempt ${attempt}/${maxRetries} | Retrying in ${delayMs}ms...`);
          await sleep(delayMs);
          continue;
        }

        const resJson = await response.json();
        const rawContent = resJson.choices[0]?.message?.content || '';
        const usage = resJson.usage || {};
        const latencyMs = Date.now() - startTime;

        if (jsonMode) {
          const parseResult = extractAndValidateJson(rawContent, requiredFields);

          if (parseResult.isValid) {
            console.log(`✅ [AI Observability] RequestId: ${requestId} | Service: ${serviceName} | Type: ${promptType} | Latency: ${latencyMs}ms | Tokens: ${usage.total_tokens || 'N/A'} | ParseMethod: ${parseResult.parseMethod} | Status: SUCCESS`);
            return {
              requestId,
              success: true,
              data: parseResult.data,
              rawText: rawContent,
              isFallback: false,
              source: 'GROQ_API',
              usage,
              retries: attempt
            };
          } else {
            console.warn(`⚠️ [AI Observability] RequestId: ${requestId} | JSON Parsing Warning (${parseResult.error}), raw: "${rawContent.substring(0, 100)}..."`);
          }
        } else {
          console.log(`✅ [AI Observability] RequestId: ${requestId} | Service: ${serviceName} | Type: ${promptType} | Latency: ${latencyMs}ms | Tokens: ${usage.total_tokens || 'N/A'} | Status: SUCCESS`);
          return {
            requestId,
            success: true,
            data: rawContent,
            rawText: rawContent,
            isFallback: false,
            source: 'GROQ_API',
            usage,
            retries: attempt
          };
        }

        break;
      } catch (err) {
        attempt++;
        lastError = err;
        if (attempt > maxRetries) break;

        const delayMs = baseRetryDelay * Math.pow(2, attempt - 1);
        console.warn(`⏳ [AI Observability] RequestId: ${requestId} | Network/Timeout Error (${err.message}) | Attempt ${attempt}/${maxRetries} | Retrying in ${delayMs}ms...`);
        await sleep(delayMs);
      }
    }

    const totalLatencyMs = Date.now() - startTime;
    console.warn(`🤖 [AI Observability] RequestId: ${requestId} | Service: ${serviceName} | Status: FALLBACK_USED | Total Latency: ${totalLatencyMs}ms`);

    return {
      requestId,
      success: true,
      data: fallbackData,
      isFallback: true,
      source: 'LOCAL_FALLBACK_ENGINE',
      retries: attempt
    };
  };

  // Register Promise in In-Flight Registry
  const fetchPromise = executeFetchWithRetry();
  inFlightRequests.set(cacheKey, fetchPromise);

  try {
    const result = await fetchPromise;
    if (!result.isFallback) {
      responseCache.set(cacheKey, { timestamp: Date.now(), result });
    }
    return result;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
};
