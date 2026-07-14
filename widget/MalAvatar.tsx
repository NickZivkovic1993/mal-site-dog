import { useEffect, useState } from 'react'

export type MalState = 'idle' | 'thinking' | 'speaking' | 'asleep' | 'happy'

/**
 * The robotic Malinois head: thin-stroke geometric line art matching the site's emblem style.
 * Upright pointed ears, long angular muzzle, panel seams, one sensor eye. State drives
 * micro-animations (CSS below); everything stops under prefers-reduced-motion.
 */
export function MalAvatar({ state = 'idle', className }: { state?: MalState; className?: string }) {
  // Occasional blink in idle: toggle a class every few seconds rather than a looping keyframe,
  // so the blink is a rare event instead of a metronome.
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (state !== 'idle') return
    let alive = true
    let timer: ReturnType<typeof setTimeout>
    function schedule() {
      timer = setTimeout(() => {
        if (!alive) return
        setBlink(true)
        setTimeout(() => alive && setBlink(false), 160)
        schedule()
      }, 2800 + Math.random() * 3200)
    }
    schedule()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [state])

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      data-state={state}
      className={`mal-avatar ${className ?? ''}`}
    >
      {/* Ears — tall triangles, slightly asymmetric tilt; droop when asleep */}
      <g className="mal-ear mal-ear-left">
        <path d="M14 20 L11 5 L21 15" />
        <path d="M14.5 16.5 L13 9.5" strokeWidth="1" opacity="0.55" />
      </g>
      <g className="mal-ear mal-ear-right">
        <path d="M34 20 L37 5 L27 15" />
        <path d="M33.5 16.5 L35 9.5" strokeWidth="1" opacity="0.55" />
      </g>

      <g className="mal-head">
        {/* Skull + long muzzle, angular */}
        <path d="M13 19 L13 30 L19 40 L24 43 L29 40 L35 30 L35 19 L28 15 L20 15 Z" />
        {/* Panel seams */}
        <path d="M13 27 L20 29 L28 29 L35 27" strokeWidth="1" opacity="0.55" />
        <path d="M20 29 L22 38" strokeWidth="1" opacity="0.4" />
        <path d="M28 29 L26 38" strokeWidth="1" opacity="0.4" />
        {/* Nose block */}
        <path d="M21.5 39 L24 41.5 L26.5 39 L24 37.5 Z" fill="currentColor" stroke="none" opacity="0.9" />
        {/* Sensor eyes — a lens ring with a dot; lids close on blink/asleep */}
        <g className="mal-eye mal-eye-left">
          <circle cx="18.5" cy="23" r="2.6" strokeWidth="1.2" />
          <circle
            className="mal-pupil"
            cx="18.5"
            cy="23"
            r="1"
            fill="currentColor"
            stroke="none"
            opacity={blink || state === 'asleep' ? 0 : 1}
          />
          {(blink || state === 'asleep') && <path d="M16 23 L21 23" strokeWidth="1.4" />}
        </g>
        <g className="mal-eye mal-eye-right">
          <circle cx="29.5" cy="23" r="2.6" strokeWidth="1.2" />
          <circle
            className="mal-pupil"
            cx="29.5"
            cy="23"
            r="1"
            fill="currentColor"
            stroke="none"
            opacity={blink || state === 'asleep' ? 0 : 1}
          />
          {(blink || state === 'asleep') && <path d="M27 23 L32 23" strokeWidth="1.4" />}
        </g>
      </g>

      {/* Zzz when asleep */}
      {state === 'asleep' && (
        <g className="mal-zzz" strokeWidth="1.2">
          <path d="M38 12 h4 l-4 4 h4" />
          <path d="M42 4 h3 l-3 3 h3" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}
