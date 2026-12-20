// providers.js
// One adapter per LLM provider: Gemini, OpenAI and Claude (Anthropic).
// The agent keeps ONE provider-neutral history:
//   { role: 'user', text }
//   { role: 'assistant', text, thinking, toolCalls: [{ id, name, args }], raw }   (raw = the provider's own reply, sent back unchanged)
//   { role: 'tool', results: [{ id, name, result }] }
// Each adapter turns that history into its own request format and its reply back into
// { text, thinking, toolCalls, raw }. So every call still carries the whole conversation.

export const PROVIDERS = {
  gemini: {
    label: 'Google Gemini',
    keyHint: 'From aistudio.google.com',
    defaultModel: 'gemini-3.5-flash',
    presetModels: ['gemini-3.5-flash', 'gemini-3.7-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-pro-preview']
  },
  openai: {
    label: 'OpenAI',
    keyHint: 'From platform.openai.com/api-keys',
    defaultModel: 'gpt-6-luna',
    presetModels: ['gpt-6-luna', 'gpt-6.1-terra', 'gpt-6-astra']
  },
  anthropic: {
    label: 'Anthropic Claude',
    keyHint: 'From console.anthropic.com',
    defaultModel: 'claude-sonnet-5-5',
    presetModels: ['claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-opus-5-5']
  }
};

// ---------- Schema conversion ----------

/**
 * toJsonSchema(node): Gemini-style schema ("OBJECT", "STRING", ...) → standard JSON Schema ("object", "string", ...),
 * which is what OpenAI and Claude expect.
 *
 * Recursive walk, step by step:
 *   Base case: a value that is not an object (string, number, boolean, null) is returned unchanged.
 *   Step 1: an array → convert each element with toJsonSchema (e.g. a "required" list just comes back as is).
 *   Step 2: an object → copy every key:
 *             - key "type" holding a string → lowercase it ("ARRAY" → "array");
 *             - any other key → recurse into its value (this walks "properties", "items" and nested objects).
 *
 * Example: { type: 'ARRAY', items: { type: 'STRING' } }
 *   → "type": 'ARRAY'          → 'array'
 *   → "items": recurse({ type: 'STRING' })
 *        → "type": 'STRING'    → 'string'            → { type: 'string' }
 *   → result                   = { type: 'array', items: { type: 'string' } }
 */
export function toJsonSchema(node) {
  // Base case: nothing to walk into.
  if (node === null || typeof node !== 'object') return node;

  // Step 1: arrays → convert each element.
  if (Array.isArray(node)) return node.map((element) => toJsonSchema(element));

  // Step 2: objects → lowercase "type", recurse into everything else.
  const converted = {};
  for (const [key, value] of Object.entries(node)) {
    converted[key] = key === 'type' && typeof value === 'string' ? value.toLowerCase() : toJsonSchema(value);
  }
  return converted;
}

// ---------- Shared HTTP helper ----------

async function postJson({ url, headers, body, fetchImpl, providerLabel, model }) {
  let response;
  try {
    response = await fetchImpl(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) });
  } catch (networkError) {
    throw new Error(`Could not reach ${providerLabel} (${networkError.message}). Check the internet connection.`);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error?.message || data.message || `HTTP ${response.status}`;
    if (response.status === 401 || response.status === 403 || /api key/i.test(message)) {
      throw new Error(`${providerLabel} rejected the API key (${message}). Paste a valid key in Settings.`);
    }
    if (response.status === 404 || /model/i.test(message) && /not (found|exist)/i.test(message)) {
      throw new Error(`${providerLabel} model "${model}" was not found. Pick another model in Settings (or click "Load models").`);
    }
    if (response.status === 429) {
      // 429 means two different things: no credit left on the account (waiting won't help), or too many requests (waiting will).
      const code = data.error?.code || data.error?.type || data.error?.status || '';
      if (/insufficient_quota|billing|credit|exceeded your current quota/i.test(`${code} ${message}`)) {
        throw new Error(`${providerLabel}: no quota left on this API key (${message}). Add billing/credit to that account, or switch to another provider in Settings.`);
      }
      throw new Error(`${providerLabel} rate limit reached (${message}). Wait a minute and run again.`);
    }
    const error = new Error(`${providerLabel} error: ${message}`);
    error.status = response.status;
    throw error;
  }
  return data;
}

// ---------- Gemini ----------

function geminiAdapter({ apiKey, model, systemPrompt, toolDeclarations, fetchImpl }) {
  let includeThoughts = true;
  const toContents = (history) => history.map((message) => {
    if (message.role === 'user') return { role: 'user', parts: [{ text: message.text }] };
    if (message.role === 'assistant') return message.raw; // keeps Gemini's thought signatures
    return {
      role: 'user',
      parts: message.results.map((entry) => ({
        functionResponse: { name: entry.name, ...(entry.id ? { id: entry.id } : {}), response: Array.isArray(entry.result) ? { items: entry.result } : entry.result }
      }))
    };
  });

  async function request(history) {
    const body = {
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: toContents(history),
      tools: [{ functionDeclarations: toolDeclarations }],
      generationConfig: { temperature: 0.2, ...(includeThoughts ? { thinkingConfig: { includeThoughts: true } } : {}) }
    };
    return postJson({
      url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      headers: { 'x-goog-api-key': apiKey },
      body, fetchImpl, providerLabel: 'Gemini', model
    });
  }

  return {
    async call(history) {
      let data;
      try {
        data = await request(history);
      } catch (error) {
        if (!(includeThoughts && error.status === 400 && /think/i.test(error.message))) throw error;
        includeThoughts = false; // model without thinking support: retry once without it
        data = await request(history);
      }
      const candidate = data.candidates?.[0];
      if (!candidate?.content?.parts) {
        throw new Error(`Gemini returned no content (${candidate?.finishReason || data.promptFeedback?.blockReason || 'empty response'}). Try rephrasing.`);
      }
      const parts = candidate.content.parts;
      return {
        raw: candidate.content,
        thinking: parts.filter((part) => part.thought && part.text).map((part) => part.text.trim()),
        text: parts.filter((part) => part.text && !part.thought).map((part) => part.text).join('\n').trim(),
        toolCalls: parts.filter((part) => part.functionCall).map((part) => ({ id: part.functionCall.id, name: part.functionCall.name, args: part.functionCall.args || {} }))
      };
    }
  };
}

// ---------- OpenAI (Responses API) ----------

function openaiAdapter({ apiKey, model, systemPrompt, toolDeclarations, fetchImpl }) {
  const tools = toolDeclarations.map((tool) => ({ type: 'function', name: tool.name, description: tool.description, parameters: toJsonSchema(tool.parameters) }));
  let askForReasoningSummary = true;

  const toInput = (history) => history.flatMap((message) => {
    if (message.role === 'user') return [{ role: 'user', content: message.text }];
    if (message.role === 'assistant') return message.raw; // the output items exactly as returned
    return message.results.map((entry) => ({ type: 'function_call_output', call_id: entry.id, output: JSON.stringify(entry.result) }));
  });

  async function request(history) {
    const body = { model, instructions: systemPrompt, input: toInput(history), tools };
    if (askForReasoningSummary) body.reasoning = { summary: 'auto' };
    return postJson({
      url: 'https://api.openai.com/v1/responses',
      headers: { Authorization: `Bearer ${apiKey}` },
      body, fetchImpl, providerLabel: 'OpenAI', model
    });
  }

  return {
    async call(history) {
      let data;
      try {
        data = await request(history);
      } catch (error) {
        if (!(askForReasoningSummary && error.status === 400 && /reasoning/i.test(error.message))) throw error;
        askForReasoningSummary = false; // non-reasoning model: retry once without it
        data = await request(history);
      }
      const output = data.output || [];
      return {
        raw: output,
        thinking: output.filter((item) => item.type === 'reasoning').flatMap((item) => (item.summary || []).map((entry) => entry.text)).filter(Boolean),
        text: output.filter((item) => item.type === 'message')
          .flatMap((item) => item.content || []).filter((content) => content.type === 'output_text').map((content) => content.text).join('\n').trim(),
        toolCalls: output.filter((item) => item.type === 'function_call').map((item) => {
          let args = {};
          try { args = JSON.parse(item.arguments || '{}'); } catch { args = { _unparsed_arguments: item.arguments }; }
          return { id: item.call_id, name: item.name, args };
        })
      };
    }
  };
}

// ---------- Claude (Anthropic Messages API) ----------

function anthropicAdapter({ apiKey, model, systemPrompt, toolDeclarations, fetchImpl }) {
  const tools = toolDeclarations.map((tool) => ({ name: tool.name, description: tool.description, input_schema: toJsonSchema(tool.parameters) }));

  const toMessages = (history) => history.map((message) => {
    if (message.role === 'user') return { role: 'user', content: message.text };
    if (message.role === 'assistant') return { role: 'assistant', content: message.raw };
    return {
      role: 'user',
      content: message.results.map((entry) => ({
        type: 'tool_result', tool_use_id: entry.id, content: JSON.stringify(entry.result), ...(entry.result?.error ? { is_error: true } : {})
      }))
    };
  });

  return {
    async call(history) {
      const data = await postJson({
        url: 'https://api.anthropic.com/v1/messages',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true' // allows calling the API straight from a web page
        },
        body: { model, max_tokens: 8000, system: systemPrompt, messages: toMessages(history), tools },
        fetchImpl, providerLabel: 'Claude', model
      });
      const content = data.content || [];
      return {
        raw: content,
        thinking: content.filter((block) => block.type === 'thinking' && block.thinking).map((block) => block.thinking),
        text: content.filter((block) => block.type === 'text').map((block) => block.text).join('\n').trim(),
        toolCalls: content.filter((block) => block.type === 'tool_use').map((block) => ({ id: block.id, name: block.name, args: block.input || {} }))
      };
    }
  };
}

export function createProvider(options) {
  if (options.provider === 'openai') return openaiAdapter(options);
  if (options.provider === 'anthropic') return anthropicAdapter(options);
  if (options.provider === 'gemini') return geminiAdapter(options);
  throw new Error(`Unknown provider "${options.provider}". Choose Gemini, OpenAI or Claude in Settings.`);
}

// ---------- Live model lists ----------

export async function listModels({ provider, apiKey, fetchImpl = fetch }) {
  if (!apiKey) throw new Error('Paste the API key first.');
  let response;
  if (provider === 'gemini') {
    response = await fetchImpl('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': apiKey } });
  } else if (provider === 'openai') {
    response = await fetchImpl('https://api.openai.com/v1/models', { headers: { Authorization: `Bearer ${apiKey}` } });
  } else {
    response = await fetchImpl('https://api.anthropic.com/v1/models?limit=100', {
      headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }
    });
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error?.message || `HTTP ${response.status}`);

  if (provider === 'gemini') {
    return (data.models || [])
      .filter((entry) => (entry.supportedGenerationMethods || []).includes('generateContent'))
      .map((entry) => entry.name.replace(/^models\//, ''))
      .filter((name) => /^gemini/.test(name) && !/(tts|image|audio|live|embedding|transcribe)/.test(name));
  }
  if (provider === 'openai') {
    return (data.data || []).map((entry) => entry.id)
      .filter((id) => /^(gpt|o\d|chat)/.test(id) && !/(audio|realtime|transcribe|tts|image|search|embedding)/.test(id))
      .sort();
  }
  return (data.data || []).map((entry) => entry.id);
}
