import { useEffect, useState } from 'react'

export type MalState = 'idle' | 'thinking' | 'speaking' | 'asleep' | 'happy'

/**
 * Mal — AIBO-style robotic Malinois in product-design line art: rounded shell segments with
 * seams, a dark visor face with an LED eye, visible shoulder/hip joint discs, blocky paws,
 * upright Malinois ears, thin antenna tail.
 *
 * Coat color and visor/LED tones come from CSS (`.mal-avatar` in globals.css) — a muted
 * rust/sienna chosen to sit next to the site's indigo primary without clashing. Animations are
 * servo-stepped dog routines keyed off data-state; all off under prefers-reduced-motion.
 */
export function MalAvatar({ state = 'idle', className }: { state?: MalState; className?: string }) {
  // Rare, irregular blink — the LED eye goes dark for a beat.
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (state === 'asleep') return
    let alive = true
    let timer: ReturnType<typeof setTimeout>
    function schedule() {
      timer = setTimeout(() => {
        if (!alive) return
        setBlink(true)
        setTimeout(() => alive && setBlink(false), 150)
        schedule()
      }, 2600 + Math.random() * 3400)
    }
    schedule()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [state])

  const ledOff = blink || state === 'asleep'

  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-state={state}
      className={`mal-avatar ${className ?? ''}`}
    >
      <g className="mal-dog">
        {/* Antenna tail, wags from the base */}
        <g className="mal-tail">
          <path d="M11 26 L5 18 L6 12" strokeWidth="1.5" />
          <circle cx="6" cy="11" r="1.4" fill="currentColor" stroke="none" />
        </g>

        {/* Body — two shell segments with a seam, chest light, back panel line */}
        <g className="mal-body">
          <rect x="9" y="24" width="21" height="14" rx="6" fill="currentColor" fillOpacity="0.07" />
          <rect x="26" y="22" width="14" height="16" rx="5" fill="currentColor" fillOpacity="0.07" />
          <path d="M29 23.5 L29 37" strokeWidth="1" opacity="0.35" />
          <path d="M12 28 L25 27" strokeWidth="1" opacity="0.35" />
          <circle className="mal-heart" cx="33" cy="28" r="1.5" fill="currentColor" stroke="none" opacity="0.7" />
        </g>

        {/* Legs — joint discs, short limbs, blocky paws; far pair dimmed */}
        <g className="mal-leg mal-leg-back">
          <path d="M20 37 L21 43" opacity="0.55" />
          <rect x="19" y="43" width="6" height="4" rx="1.5" opacity="0.55" />
          <circle cx="15" cy="35" r="2.6" strokeWidth="1.3" />
          <path d="M15 38 L14 43" />
          <rect x="11.5" y="43" width="6.5" height="4" rx="1.5" fill="currentColor" fillOpacity="0.07" />
        </g>
        <g className="mal-leg mal-leg-front">
          <path d="M30 37 L31 43" opacity="0.55" />
          <rect x="29" y="43" width="6" height="4" rx="1.5" opacity="0.55" />
          <circle cx="35" cy="36" r="2.2" strokeWidth="1.3" />
          <path d="M35 38 L36 43" />
          <rect x="33.5" y="43" width="6.5" height="4" rx="1.5" fill="currentColor" fillOpacity="0.07" />
        </g>

        {/* Neck joint */}
        <path d="M39 25 L42 22" strokeWidth="1.5" opacity="0.6" />

        {/* Head — rounded shell, dark visor with LED eye, camera-nose snout, Malinois ears */}
        <g className="mal-head">
          {/* ears: upright triangular paddles */}
          <g className="mal-ear mal-ear-back">
            <path d="M39.5 8.5 L43 1 L47 8" fill="currentColor" fillOpacity="0.1" />
          </g>
          <g className="mal-ear mal-ear-front">
            <path d="M47.5 8 L51.5 0.5 L55 8" fill="currentColor" fillOpacity="0.1" />
            <path d="M50.5 6 L51.3 3" strokeWidth="1" opacity="0.5" />
          </g>
          {/* head shell */}
          <rect x="37" y="7" width="22" height="17.5" rx="7" fill="currentColor" fillOpacity="0.07" />
          {/* neck joint disc */}
          <circle cx="41" cy="19" r="1.9" strokeWidth="1.2" opacity="0.55" />
          {/* dark visor face */}
          <rect className="mal-visor" x="44.5" y="9.5" width="12.5" height="12.5" rx="5.2" stroke="none" />
          <path d="M47 11.5 Q51 10.4 54.5 11.3" strokeWidth="1" opacity="0.3" stroke="white" />
          {/* LED eye behind the visor */}
          <circle
            className="mal-led"
            cx="52"
            cy="15"
            r="1.9"
            stroke="none"
            opacity={ledOff ? 0 : 1}
          />
          {ledOff && <path d="M50 15.4 L54 15.4" strokeWidth="1.3" opacity="0.5" stroke="white" />}
          {/* snout block + camera nose */}
          <rect x="57" y="14.5" width="6" height="7" rx="2.4" fill="currentColor" fillOpacity="0.07" />
          <circle cx="61.5" cy="18" r="1.2" fill="currentColor" stroke="none" />
        </g>
      </g>

      {/* Zzz when asleep */}
      {state === 'asleep' && (
        <g className="mal-zzz" strokeWidth="1.4">
          <path d="M46 6 h4.5 l-4.5 4.5 h4.5" />
          <path d="M53 1 h3.2 l-3.2 3.2 h3.2" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}
