import { useCallback, useEffect, useRef, useState } from 'react'
import type { MalState } from './MalAvatar'
import { matchEasterEgg } from './easterEggs'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

const SESSION_KEY = 'mal-chat'
const GREETING_KEY = 'mal-greeted'
const API_URL = `${import.meta.env.VITE_API_BASE ?? ''}/api/mal`
const MAX_HISTORY_SENT = 12

function loadHistory(): ChatMessage[] {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? '[]') as ChatMessage[]
  } catch {
    return []
  }
}

export function useMalChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [state, setState] = useState<MalState>('idle')
  const [asleep, setAsleep] = useState(false)
  const stateResetTimer = useRef<ReturnType<typeof setTimeout>>()

  // History survives navigation within the visit, not across visits (sessionStorage).
  useEffect(() => {
    setMessages(loadHistory())
  }, [])
  useEffect(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages))
    } catch {
      // Storage full or blocked — the chat just won't persist.
    }
  }, [messages])

  const settleTo = useCallback((temporary: MalState, after = 2500) => {
    setState(temporary)
    clearTimeout(stateResetTimer.current)
    stateResetTimer.current = setTimeout(() => setState('idle'), after)
  }, [])

  const send = useCallback(
    async (raw: string) => {
      const content = raw.trim().slice(0, 500)
      if (!content || state === 'thinking' || state === 'speaking') return

      // Dog commands are handled on-device — they work even while the API naps.
      const egg = matchEasterEgg(content)
      if (egg) {
        setMessages((prev) => [
          ...prev,
          { role: 'user', content },
          { role: 'assistant', content: egg.reply },
        ])
        settleTo(egg.state, 3000)
        return
      }

      const history = [...messages, { role: 'user' as const, content }]
      setMessages(history)
      setState('thinking')

      try {
        const response = await fetch(API_URL, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ messages: history.slice(-MAX_HISTORY_SENT) }),
        })

        if (response.status === 429 || response.status === 503 || !response.ok || !response.body) {
          setAsleep(true)
          setState('asleep')
          return
        }

        // Stream the reply into the last message as chunks arrive. If the platform buffered the
        // response, this still works — the whole answer lands in one read.
        setState('speaking')
        setMessages((prev) => [...prev, { role: 'assistant', content: '' }])
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          const chunk = decoder.decode(value, { stream: true })
          if (!chunk) continue
          setMessages((prev) => {
            const next = [...prev]
            next[next.length - 1] = {
              role: 'assistant',
              content: next[next.length - 1].content + chunk,
            }
            return next
          })
        }
        setAsleep(false)
        settleTo('idle', 0)
      } catch {
        setAsleep(true)
        setState('asleep')
      }
    },
    [messages, settleTo, state],
  )

  return { messages, state, asleep, send }
}

/** One-time greeting bubble: true exactly once per browser, then remembered forever. */
export function shouldGreet(): boolean {
  try {
    if (localStorage.getItem(GREETING_KEY)) return false
    localStorage.setItem(GREETING_KEY, '1')
    return true
  } catch {
    return false
  }
}
