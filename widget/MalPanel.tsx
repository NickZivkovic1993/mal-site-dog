import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { m } from 'framer-motion'
import { ExternalLink, Send, X } from 'lucide-react'
import { useLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { MalAvatar } from './MalAvatar'
import { linksFor } from './projectLinks'
import { useMalChat, type ChatMessage } from './useMalChat'

function LinkChips({ answer, labels }: { answer: string; labels: { caseStudy: string; sourceCode: string } }) {
  const links = linksFor(answer)
  if (links.length === 0) return null
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {links.map((link) => (
        <span key={link.label} className="flex gap-1.5">
          <Link
            to={link.caseStudy}
            className="rounded-full border bg-card px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
          >
            {link.label}: {labels.caseStudy} →
          </Link>
          {link.repo && (
            <a
              href={link.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border bg-card px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
            >
              {labels.sourceCode} <ExternalLink className="size-3" />
            </a>
          )}
        </span>
      ))}
    </div>
  )
}

function Bubble({ message, labels }: { message: ChatMessage; labels: { caseStudy: string; sourceCode: string } }) {
  const isUser = message.role === 'user'
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed whitespace-pre-wrap',
          isUser ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-accent/60 rounded-bl-sm',
        )}
      >
        {message.content || '…'}
        {!isUser && message.content && <LinkChips answer={message.content} labels={labels} />}
      </div>
    </div>
  )
}

export function MalPanel({ onClose }: { onClose: () => void }) {
  const { t } = useLang()
  const { messages, state, asleep, send } = useMalChat()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, state])

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const busy = state === 'thinking' || state === 'speaking'
  const chipLabels = { caseStudy: t.mal.caseStudy, sourceCode: t.mal.sourceCode }

  function submit(text: string) {
    setInput('')
    void send(text)
  }

  return (
    <m.div
      role="dialog"
      aria-label={t.mal.title}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.98 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className={cn(
        'fixed z-50 flex flex-col overflow-hidden border bg-background shadow-2xl',
        'inset-0 sm:inset-auto sm:bottom-20 sm:right-4 sm:h-[560px] sm:max-h-[calc(100vh-6rem)] sm:w-[380px] sm:rounded-2xl',
      )}
    >
      <header className="flex items-center gap-3 border-b bg-card px-4 py-3">
        <MalAvatar state={asleep ? 'asleep' : state} className="h-9 w-11 text-orange-500" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">{t.mal.title}</p>
          <p className="truncate text-xs text-muted-foreground">{t.mal.subtitle}</p>
        </div>
        <button
          onClick={onClose}
          aria-label={t.mal.close}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-accent/60 px-3.5 py-2 text-sm leading-relaxed">
              {t.mal.intro}
            </div>
          </div>
        )}
        {messages.map((message, index) => (
          <Bubble key={index} message={message} labels={chipLabels} />
        ))}
        {state === 'thinking' && (
          <div className="flex items-center gap-2 pl-1 text-xs text-muted-foreground">
            <MalAvatar state="thinking" className="h-5 w-6 text-orange-500" />
            <span className="animate-pulse">…</span>
          </div>
        )}
        {asleep && (
          <div className="rounded-xl border bg-card p-3.5 text-sm">
            <p className="font-medium">{t.mal.asleepTitle} 💤</p>
            <p className="mt-1 text-muted-foreground">{t.mal.asleepBody}</p>
            <div className="mt-2.5 flex gap-2">
              <Link
                to="/projects"
                className="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
              >
                {t.mal.asleepProjects}
              </Link>
              <Link
                to="/contact"
                className="rounded-full border px-2.5 py-1 text-xs font-medium transition-colors hover:border-primary/40 hover:text-primary"
              >
                {t.mal.asleepContact}
              </Link>
            </div>
          </div>
        )}
      </div>

      {messages.length === 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {t.mal.suggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => submit(suggestion)}
              disabled={busy}
              className="rounded-full border bg-card px-3 py-1.5 text-xs transition-colors hover:border-primary/40 hover:text-primary disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex items-center gap-2 border-t bg-card px-3 py-2.5"
        onSubmit={(event) => {
          event.preventDefault()
          submit(input)
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={t.mal.inputPlaceholder}
          maxLength={500}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label={t.mal.send}
          className="rounded-lg bg-primary p-2 text-primary-foreground transition-opacity disabled:opacity-40"
        >
          <Send className="size-3.5" />
        </button>
      </form>
    </m.div>
  )
}
