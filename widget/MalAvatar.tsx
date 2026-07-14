import { useEffect, useState } from 'react'

export type MalState = 'idle' | 'thinking' | 'speaking' | 'asleep' | 'happy'

/**
 * Mal v3 — a filled, plated robot Malinois (think modern quadruped robots: layered graphite
 * armor, glowing accents, joint discs), facing left in an alert stance: head high, legs
 * staggered, tail up. No line art: every part is a shaded surface.
 *
 * Graphite plate tones are fixed gradients; the rust accent (stripes, LEDs, glow) rides on
 * currentColor so it stays theme-aware via `.mal-avatar` in globals.css. Part groups (`mal-head`,
 * `mal-tail`, `mal-body`, legs) are the animation rig — servo-stepped routines per data-state.
 */
export function MalAvatar({ state = 'idle', className }: { state?: MalState; className?: string }) {
  // Irregular blink: the eye LED goes dark for a beat.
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
      viewBox="0 0 64 56"
      fill="none"
      aria-hidden
      data-state={state}
      className={`mal-avatar ${className ?? ''}`}
    >
      <defs>
        {/* Duplicate ids across instances resolve to the first, identical definition — harmless. */}
        <linearGradient id="malPlate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a4e5a" />
          <stop offset="1" stopColor="#22242b" />
        </linearGradient>
        <linearGradient id="malPlateTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#666b7a" />
          <stop offset="1" stopColor="#3a3d47" />
        </linearGradient>
        <linearGradient id="malPlateDark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#33363f" />
          <stop offset="1" stopColor="#17181d" />
        </linearGradient>
        <radialGradient id="malGlow">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.9" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g className="mal-dog" stroke="var(--mal-rim, transparent)" strokeWidth="0.6">
        {/* ---- far legs (behind the body, darker) ---- */}
        <g className="mal-leg">
          {/* far front leg steps forward so the stance reads staggered */}
          <polygon points="24.5,28.5 27.5,29 25,38 22.5,37.5" fill="url(#malPlateDark)" />
          <polygon points="23,37.5 25.5,38 25,46 22.5,46" fill="url(#malPlateDark)" />
          <polygon points="21.5,45.5 26,45.5 25.5,48.5 21,48.5" fill="#17181d" />
        </g>
        <g className="mal-leg">
          <polygon points="49,28 52.5,28.5 54,37 51,37.5" fill="url(#malPlateDark)" />
          <polygon points="51.5,37 54,36.5 57.5,44.5 55,45.5" fill="url(#malPlateDark)" />
          <polygon points="55,44 59.5,44 59,47.5 54.5,47.5" fill="#17181d" />
        </g>

        {/* ---- tail: raised, two plated segments, glowing tip ---- */}
        <g className="mal-tail">
          <polygon points="49,20.5 56,13 57.5,14.5 51.5,21.5" fill="url(#malPlate)" />
          <polygon points="55.5,13.5 60,8 61.3,9.2 57.2,14.8" fill="url(#malPlateDark)" />
          <circle cx="61" cy="8" r="2.6" fill="url(#malGlow)" />
          <circle cx="61" cy="8" r="1.1" fill="currentColor" />
        </g>

        {/* ---- torso: angled main plate, top facet, belly plate, accent seam ---- */}
        <g className="mal-body">
          <polygon points="23,23 44,18.5 52,21.5 50,33 29,34" fill="url(#malPlate)" />
          <polygon points="23,23 44,18.5 46,20.5 25.5,25.5" fill="url(#malPlateTop)" />
          <polygon points="29,34 50,33 47,37.5 32.5,37.5" fill="url(#malPlateDark)" />
          {/* rust seam along the flank */}
          <polygon points="25.5,27.5 49.5,24.5 49.8,25.9 25.8,29" fill="currentColor" opacity="0.75" />
          {/* chest light */}
          <circle className="mal-heart" cx="27.5" cy="30.5" r="2.4" fill="url(#malGlow)" />
          <circle cx="27.5" cy="30.5" r="0.9" fill="currentColor" />
          {/* hip + shoulder joint discs, rust-ringed like the reference */}
          <circle cx="47" cy="27" r="3.4" fill="url(#malPlateDark)" />
          <circle cx="47" cy="27" r="3.4" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.85" />
          <circle cx="47" cy="27" r="1.2" fill="#666b7a" />
          <circle cx="30" cy="27.5" r="2.6" fill="url(#malPlateDark)" />
          <circle cx="30" cy="27.5" r="2.6" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
        </g>

        {/* ---- near legs (in front, full tone, staggered stance) ---- */}
        <g className="mal-leg mal-leg-front">
          <polygon points="28.5,27 33,27.5 31.5,39 27.5,38.5" fill="url(#malPlate)" />
          <polygon points="29.2,28.5 31.8,28.8 30.8,36 28.6,35.8" fill="currentColor" opacity="0.28" />
          <circle cx="29.8" cy="39" r="1.7" fill="url(#malPlateDark)" />
          <polygon points="28.8,39.5 31.3,39.5 33.5,48 30.8,48" fill="url(#malPlate)" />
          <polygon points="30.5,47.5 35.5,47.5 34.8,50.8 29.8,50.8" fill="url(#malPlateDark)" />
        </g>
        <g className="mal-leg mal-leg-back">
          {/* rear thigh: big plate, bent Z lower leg like the reference */}
          <polygon points="43.5,25.5 49.5,26.5 48,38 42,36.5" fill="url(#malPlate)" />
          <polygon points="44.5,27.5 48,28.2 47,34.5 44,33.8" fill="currentColor" opacity="0.22" />
          <circle cx="45.2" cy="37.5" r="1.8" fill="url(#malPlateDark)" />
          <polygon points="44.2,38.5 46.8,38 51.5,46.5 49,47.5" fill="url(#malPlate)" />
          <polygon points="49.5,46 54.5,46 54,49.5 48.8,49.5" fill="url(#malPlateDark)" />
        </g>

        {/* ---- neck: segmented column ---- */}
        <polygon points="21.5,13 26.5,11.5 29.5,24 23.5,25.5" fill="url(#malPlateDark)" />
        <polygon points="22.6,16.5 27.3,15.2 27.7,17 23,18.3" fill="#4a4e5a" />
        <polygon points="23.4,20 28.1,18.7 28.5,20.5 23.8,21.8" fill="#4a4e5a" />

        {/* ---- head: angular wedge, visor, LED eye, Malinois ears ---- */}
        <g className="mal-head">
          {/* far ear */}
          <g className="mal-ear mal-ear-back">
            <polygon points="14,8 16.5,0.5 20,7 17,9" fill="url(#malPlateDark)" />
          </g>
          {/* near ear with rust inner */}
          <g className="mal-ear mal-ear-front">
            <polygon points="18.5,8 22,0 26,7.5 22,10" fill="url(#malPlate)" />
            <polygon points="20.5,7 22.2,2.8 24.3,6.8 22.3,8.2" fill="currentColor" opacity="0.5" />
          </g>
          {/* skull wedge + long muzzle */}
          <polygon points="4,15.5 15,6.5 25,9 26.5,16 20,21.5 8,19" fill="url(#malPlate)" />
          <polygon points="4,15.5 15,6.5 25,9 23,10.5 13.5,8.8 6,16.5" fill="url(#malPlateTop)" />
          {/* muzzle end cap + nose */}
          <polygon points="4,15.5 8,19 7,20.5 3.2,17" fill="url(#malPlateDark)" />
          <circle cx="4.6" cy="16.4" r="1" fill="#17181d" />
          {/* jaw accent stripe */}
          <polygon points="8,19 20,21.5 19.6,23 7.6,20.4" fill="currentColor" opacity="0.6" />
          {/* visor: dark glass strip across the eyes */}
          <polygon points="8.5,13.2 20,10.2 21.5,14.2 10,17" fill="#101116" />
          {/* LED eye behind the visor */}
          <circle cx="12.5" cy="14" r="2.6" fill="url(#malGlow)" opacity={ledOff ? 0 : 1} />
          <circle cx="12.5" cy="14" r="1.1" fill="currentColor" opacity={ledOff ? 0 : 1} />
          {ledOff && (
            <polygon points="10.5,14.1 15,13.7 15,14.8 10.5,15.2" fill="currentColor" opacity="0.45" />
          )}
          {/* head-neck joint disc */}
          <circle cx="23" cy="13.5" r="1.8" fill="url(#malPlateDark)" />
          <circle cx="23" cy="13.5" r="1.8" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
        </g>
      </g>

      {/* Zzz when asleep */}
      {state === 'asleep' && (
        <g
          className="mal-zzz"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M30 8 h4.5 l-4.5 4.5 h4.5" />
          <path d="M37 3 h3.2 l-3.2 3.2 h3.2" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}
