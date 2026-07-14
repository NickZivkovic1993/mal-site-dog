import { useEffect, useState } from 'react'
import { m, AnimatePresence } from 'framer-motion'
import { useLang } from '@/lib/i18n'
import { MalAvatar } from './MalAvatar'
import { MalPanel } from './MalPanel'
import { shouldGreet } from './useMalChat'

/**
 * Mal's front door: the floating button (bottom-right, every page) and the one-time greeting
 * bubble. Client-only — the widget mounts after hydration so SSG output stays untouched.
 */
export function MalWidget() {
  const { t } = useLang()
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [greeting, setGreeting] = useState(false)

  useEffect(() => {
    setMounted(true)
    if (!shouldGreet()) return
    const show = setTimeout(() => setGreeting(true), 8000)
    const hide = setTimeout(() => setGreeting(false), 22000)
    return () => {
      clearTimeout(show)
      clearTimeout(hide)
    }
  }, [])

  if (!mounted) return null

  return (
    <>
      <AnimatePresence>{open && <MalPanel onClose={() => setOpen(false)} />}</AnimatePresence>

      <AnimatePresence>
        {greeting && !open && (
          <m.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={() => {
              setGreeting(false)
              setOpen(true)
            }}
            className="fixed bottom-20 right-4 z-40 max-w-[240px] rounded-2xl rounded-br-sm border bg-card px-3.5 py-2.5 text-left text-sm shadow-lg"
          >
            {t.mal.greeting}
          </m.button>
        )}
      </AnimatePresence>

      {!open && (
        <button
          onClick={() => {
            setGreeting(false)
            setOpen(true)
          }}
          aria-label={t.mal.open}
          className="mal-fab fixed bottom-4 right-4 z-40 flex size-14 items-center justify-center rounded-full border bg-card shadow-lg transition-transform hover:scale-105"
        >
          <MalAvatar state="idle" className="h-9 w-11 text-orange-500" />
        </button>
      )}
    </>
  )
}
