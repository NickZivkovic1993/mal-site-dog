const { app } = require('@azure/functions')
const { Readable } = require('node:stream')
const { buildSystemPrompt } = require('../mal/prompt')
const { openStream, AsleepError } = require('../mal/providers')
const { checkAndCount, usageSnapshot } = require('../mal/limits')

// Streamed responses need this; if the platform buffers anyway, the widget still works — the
// whole answer just arrives in one chunk.
app.setup({ enableHttpStream: true })

const MAX_MESSAGE_CHARS = 500
const MAX_HISTORY = 12
const SYSTEM_PROMPT = buildSystemPrompt()

function json(status, body) {
  return { status, jsonBody: body }
}

/** Same-origin gate: when ALLOWED_ORIGINS is configured, only those origins may call the bot. */
function originAllowed(request) {
  const allowed = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)
  if (allowed.length === 0) return true // not configured yet — don't lock ourselves out in dev
  const origin = request.headers.get('origin') ?? request.headers.get('referer') ?? ''
  return allowed.some((o) => origin.startsWith(o))
}

function validMessages(body) {
  const messages = body?.messages
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_HISTORY) {
    return null
  }
  for (const m of messages) {
    if (
      !m ||
      (m.role !== 'user' && m.role !== 'assistant') ||
      typeof m.content !== 'string' ||
      m.content.length === 0 ||
      m.content.length > MAX_MESSAGE_CHARS
    ) {
      return null
    }
  }
  if (messages[messages.length - 1].role !== 'user') return null
  return messages.map((m) => ({ role: m.role, content: m.content }))
}

app.http('mal', {
  methods: ['POST'],
  authLevel: 'anonymous',
  handler: async (request, context) => {
    if (!originAllowed(request)) {
      return json(403, { error: 'forbidden' })
    }

    let body
    try {
      body = await request.json()
    } catch {
      return json(400, { error: 'Invalid request body.' })
    }

    const messages = validMessages(body)
    if (!messages) {
      return json(400, { error: 'Invalid messages.' })
    }

    const rejection = checkAndCount(request)
    if (rejection) {
      context.log(`mal: rejected (${rejection.reason}) day=${JSON.stringify(usageSnapshot())}`)
      return json(rejection.status, { reason: rejection.reason })
    }

    let opened
    try {
      opened = await openStream(SYSTEM_PROMPT, messages, context)
    } catch (err) {
      if (err instanceof AsleepError) {
        context.log(`mal: asleep (no provider) day=${JSON.stringify(usageSnapshot())}`)
        return json(503, { reason: 'asleep' })
      }
      throw err
    }

    // Anonymous counter only — never the message content.
    context.log(`mal: answering via ${opened.provider} day=${JSON.stringify(usageSnapshot())}`)

    const { first, iterator } = opened
    async function* chunks() {
      if (!first.done && first.value) yield first.value
      let next
      while (!(next = await iterator.next()).done) {
        if (next.value) yield next.value
      }
    }

    return {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'no-store',
        'x-mal-provider': opened.provider,
      },
      body: Readable.from(chunks()),
    }
  },
})
