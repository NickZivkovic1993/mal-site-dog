import { useEffect, useState } from 'react'

export type MalState = 'idle' | 'thinking' | 'speaking' | 'asleep' | 'happy'

/**
 * Mal, full body: a cute robotic Malinois in thin-stroke line art. Side profile facing right —
 * big head, stubby legs, segmented antenna tail. Color comes from currentColor (use an orange
 * text class at the call site); soft fills are the same color at low opacity so he reads warm.
 *
 * The dog animates robotically: servo-stepped tail wag, head bob, ear twitch, an idle breathe.
 * State switches the routine (thinking tilt, speaking nod, asleep droop + Zzz, happy bounce).
 * Everything stops under prefers-reduced-motion (see globals.css).
 */
export function MalAvatar({ state = 'idle', className }: { state?: MalState; className?: string }) {
  // Rare, irregular blink — a scheduled event, not a metronome keyframe.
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

  const eyesClosed = blink || state === 'asleep'

  return (
    <svg
      viewBox="0 0 64 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-state={state}
      className={`mal-avatar ${className ?? ''}`}
    >
      <g className="mal-dog">
        {/* Tail — segmented antenna, wags from the base */}
        <g className="mal-tail">
          <path d="M12 24 L7 17 L8 10" />
          <circle cx="8" cy="9" r="1.6" fill="currentColor" stroke="none" />
        </g>

        {/* Body — rounded block with panel seams and a heart-light */}
        <g className="mal-body">
          <rect x="10" y="22" width="26" height="15" rx="6" fill="currentColor" fillOpacity="0.08" />
          <path d="M18 22 L18 37" strokeWidth="1" opacity="0.4" />
          <path d="M28 22 L28 37" strokeWidth="1" opacity="0.4" />
          <circle className="mal-heart" cx="23" cy="29.5" r="1.6" fill="currentColor" stroke="none" opacity="0.7" />
        </g>

        {/* Legs — stubby, with little feet; back pair slightly offset */}
        <g className="mal-leg mal-leg-back">
          <path d="M14 36 L14 45 L18 45" />
          <path d="M20 37 L20 45 L24 45" opacity="0.75" />
        </g>
        <g className="mal-leg mal-leg-front">
          <path d="M30 37 L30 45 L34 45" />
          <path d="M35 36 L36 45 L40 45" opacity="0.75" />
        </g>

        {/* Head — oversized for cuteness; upright Malinois ears, short soft muzzle, big lens eye */}
        <g className="mal-head">
          {/* ears */}
          <g className="mal-ear mal-ear-back">
            <path d="M39 12 L40 3 L46 10" fill="currentColor" fillOpacity="0.08" />
          </g>
          <g className="mal-ear mal-ear-front">
            <path d="M47 11 L50 2 L55 10" fill="currentColor" fillOpacity="0.08" />
            <path d="M49.5 8 L50.5 4.5" strokeWidth="1" opacity="0.5" />
          </g>
          {/* skull + cheek */}
          <path
            d="M38 13 Q37 24 40 27 Q44 30 50 29 L58 26 Q61 24 61 20 L61 17 Q58 11 52 10 Q44 9 38 13 Z"
            fill="currentColor"
            fillOpacity="0.08"
          />
          {/* muzzle + nose + mouth */}
          <path d="M58 19 L63 20.5 Q64 22 62.5 23.5 L58 25" strokeWidth="1.6" />
          <circle cx="62.2" cy="21.8" r="1.4" fill="currentColor" stroke="none" />
          <path className="mal-mouth" d="M56 26 Q54.5 27.5 52.5 27" strokeWidth="1.4" opacity="0.8" />
          {/* panel seam */}
          <path d="M40 15 Q46 13.5 53 14.5" strokeWidth="1" opacity="0.4" />
          {/* big lens eye */}
          <g className="mal-eye">
            <circle cx="49" cy="20" r="4" strokeWidth="1.6" />
            {eyesClosed ? (
              <path d="M46 20.5 Q49 22 52 20.5" strokeWidth="1.6" />
            ) : (
              <>
                <circle cx="49.6" cy="20" r="1.8" fill="currentColor" stroke="none" />
                <circle cx="48.4" cy="18.6" r="0.7" fill="currentColor" stroke="none" opacity="0.5" />
              </>
            )}
          </g>
          {/* blush chip — the cute is intentional */}
          <path d="M42 23.5 L45 23.5" strokeWidth="1.4" opacity="0.35" />
        </g>
      </g>

      {/* Zzz when asleep */}
      {state === 'asleep' && (
        <g className="mal-zzz" strokeWidth="1.4">
          <path d="M50 8 h4.5 l-4.5 4.5 h4.5" />
          <path d="M57 2 h3.2 l-3.2 3.2 h3.2" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}
