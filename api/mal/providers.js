// The two free-tier brains, normalised to one interface: call(messages) → async iterable of text
// chunks. Groq first (fast, generous free tier); Gemini as failover. Both speak SSE; both are
// parsed line-by-line without SDKs — Node 20+ fetch is enough.

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
const GROQ_MODEL = 'llama-3.3-70b-versatile'

const GEMINI_MODEL = 'gemini-2.0-flash'
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:streamGenerateContent?alt=sse`

/** Split a fetch body stream into SSE `data:` payloads. */
async function* sseData(response) {
  const decoder = new TextDecoder()
  let buffer = ''
  for await (const chunk of response.body) {
    buffer += decoder.decode(chunk, { stream: true })
    let newline
    while ((newline = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, newline).trim()
      buffer = buffer.slice(newline + 1)
      if (line.startsWith('data:')) {
        const payload = line.slice(5).trim()
        if (payload && payload !== '[DONE]') yield payload
      }
    }
  }
}

async function* groqStream(system, messages, apiKey) {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${apiKey}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.7,
      max_tokens: 600,
      stream: true,
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  })

  if (!response.ok) {
    throw new ProviderError('groq', response.status)
  }

  for await (const payload of sseData(response)) {
    try {
      const delta = JSON.parse(payload).choices?.[0]?.delta?.content
      if (delta) yield delta
    } catch {
      // Ignore malformed keep-alive frames.
    }
  }
}

async function* geminiStream(system, messages, apiKey) {
  const response = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: { temperature: 0.7, maxOutputTokens: 600 },
    }),
  })

  if (!response.ok) {
    throw new ProviderError('gemini', response.status)
  }

  for await (const payload of sseData(response)) {
    try {
      const text = JSON.parse(payload).candidates?.[0]?.content?.parts?.[0]?.text
      if (text) yield text
    } catch {
      // Ignore malformed frames.
    }
  }
}

class ProviderError extends Error {
  constructor(provider, status) {
    super(`${provider} responded ${status}`)
    this.provider = provider
    this.status = status
  }
}

/**
 * Try Groq, fail over to Gemini. Returns { provider, stream } or throws AsleepError when neither
 * is usable — the caller turns that into the widget's nap.
 */
async function openStream(system, messages, context) {
  const attempts = [
    { name: 'groq', key: process.env.GROQ_API_KEY, fn: groqStream },
    { name: 'gemini', key: process.env.GEMINI_API_KEY, fn: geminiStream },
  ]

  for (const attempt of attempts) {
    if (!attempt.key) continue
    try {
      const stream = attempt.fn(system, messages, attempt.key)
      // Pull the first chunk eagerly so auth/quota failures surface here, not mid-response.
      const iterator = stream[Symbol.asyncIterator]()
      const first = await iterator.next()
      return { provider: attempt.name, first, iterator }
    } catch (err) {
      context.warn(`mal: ${attempt.name} unavailable (${err.status ?? err.message})`)
    }
  }

  throw new AsleepError()
}

class AsleepError extends Error {
  constructor() {
    super('no provider available')
  }
}

module.exports = { openStream, AsleepError }
