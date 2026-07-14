import { useEffect, useState } from 'react'

export type MalState = 'idle' | 'thinking' | 'speaking' | 'asleep' | 'happy'

/**
 * Mal v4 — an assembled robot Malinois: every part (head, neck, torso, tail segments, each limb)
 * is its own enclosed plate with real gaps between parts, bolted together at visible rust-ringed
 * joint discs. Open muzzle with a white-toothed grin. Facing left, alert staggered stance.
 *
 * Animation rig: `.mal-thigh` hinges at the hip disc and a nested `.mal-shin` hinges at the knee,
 * so legs genuinely articulate — a slow weight-shift in idle, a trot when happy (globals.css).
 * Plates are fixed graphite gradients; accents (stripes, LEDs, glow, joint rings) ride on
 * currentColor so the rust adapts per theme.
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
        {/* ================= far legs (darker, opposite trot phase) ================= */}
        <g className="mal-leg mal-far">
          <g className="mal-thigh">
            <polygon points="24,28.7 26.8,29 25.2,37.6 22.6,37.2" fill="url(#malPlateDark)" />
            <circle cx="24" cy="37.4" r="1.2" fill="#17181d" />
            <g className="mal-shin">
              <polygon points="23,38 25.3,38.2 24.6,46 22.4,45.9" fill="url(#malPlateDark)" />
              <polygon points="21.3,46.6 25.8,46.5 25.4,49.2 20.9,49.3" fill="#17181d" />
            </g>
          </g>
        </g>
        <g className="mal-leg mal-far mal-rear">
          <g className="mal-thigh">
            <polygon points="49.5,28 52.8,28.6 53.8,36.8 50.6,36.9" fill="url(#malPlateDark)" />
            <circle cx="52.2" cy="37" r="1.2" fill="#17181d" />
            <g className="mal-shin">
              <polygon points="51.5,37.5 53.9,37.2 56.8,44.6 54.5,45.3" fill="url(#malPlateDark)" />
              <polygon points="54.8,45.8 59.4,45.5 59,48.3 54.3,48.5" fill="#17181d" />
            </g>
          </g>
        </g>

        {/* ================= tail: two gapped segments off a joint disc ================= */}
        <g className="mal-tail">
          <polygon points="52.3,21 56.3,15.8 57.7,16.9 53.7,22" fill="url(#malPlate)" />
          <polygon points="57.4,14.7 60.2,11 61.5,12.1 58.8,15.8" fill="url(#malPlateDark)" />
          <circle cx="61.3" cy="10.3" r="2.4" fill="url(#malGlow)" />
          <circle cx="61.3" cy="10.3" r="1" fill="currentColor" />
        </g>

        {/* ================= torso: one slab, facets, vents, chest LED ================= */}
        <g className="mal-body">
          <polygon points="24,24.5 44,20 52,23 50,34 28,35.5" fill="url(#malPlate)" />
          <polygon points="24,24.5 44,20 45.8,22 26.2,27" fill="url(#malPlateTop)" />
          <polygon points="28,35.5 50,34 47.5,38 32,39" fill="url(#malPlateDark)" />
          {/* rust seam */}
          <polygon points="26.3,28.8 49.4,25.7 49.7,27.1 26.6,30.3" fill="currentColor" opacity="0.75" />
          {/* vents */}
          <polygon points="38,30.5 41.5,30.1 41.7,31.2 38.2,31.6" fill="#17181d" />
          <polygon points="38.3,32.4 41.8,32 42,33.1 38.5,33.5" fill="#17181d" />
          {/* chest LED */}
          <circle className="mal-heart" cx="27.3" cy="31.8" r="2.3" fill="url(#malGlow)" />
          <circle cx="27.3" cy="31.8" r="0.9" fill="currentColor" />
          {/* tail mount disc */}
          <circle cx="50.8" cy="22.6" r="1.7" fill="url(#malPlateDark)" />
          <circle cx="50.8" cy="22.6" r="1.7" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.7" />
        </g>

        {/* ================= near legs: thigh hinged at hip, shin at knee ================= */}
        <g className="mal-leg mal-near">
          <g className="mal-thigh">
            <polygon points="28.3,28.5 32,28.8 31,38 27.8,37.6" fill="url(#malPlate)" />
            <polygon points="29,29.8 31.2,30 30.6,35.6 28.7,35.4" fill="currentColor" opacity="0.26" />
            <circle cx="29.5" cy="38.3" r="1.6" fill="url(#malPlateDark)" />
            <circle cx="29.5" cy="38.3" r="1.6" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
            <g className="mal-shin">
              <polygon points="28.6,39.3 30.8,39.5 32.5,47.5 30.3,47.6" fill="url(#malPlate)" />
              <polygon points="29.8,48.3 34.5,48.1 34,50.9 29.2,51" fill="url(#malPlateDark)" />
            </g>
          </g>
        </g>
        <g className="mal-leg mal-near mal-rear">
          <g className="mal-thigh">
            <polygon points="43.5,26.5 49.8,27.5 48,38.5 42,37" fill="url(#malPlate)" />
            <polygon points="44.6,28.4 48.2,29 47.2,35.4 43.9,34.6" fill="currentColor" opacity="0.22" />
            <circle cx="45" cy="38.2" r="1.8" fill="url(#malPlateDark)" />
            <circle cx="45" cy="38.2" r="1.8" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
            <g className="mal-shin">
              <polygon points="44.2,39.3 46.6,38.9 51,46.7 48.7,47.5" fill="url(#malPlate)" />
              <polygon points="48.6,48.1 53.8,47.8 53.3,50.6 47.9,50.8" fill="url(#malPlateDark)" />
            </g>
          </g>
        </g>

        {/* joint discs bolted OVER the near thighs */}
        <circle cx="30" cy="28.6" r="2.7" fill="url(#malPlateDark)" />
        <circle cx="30" cy="28.6" r="2.7" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.8" />
        <circle cx="30" cy="28.6" r="0.9" fill="#666b7a" />
        <circle cx="46.5" cy="27.8" r="3.4" fill="url(#malPlateDark)" />
        <circle cx="46.5" cy="27.8" r="3.4" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.85" />
        <circle cx="46.5" cy="27.8" r="1.2" fill="#666b7a" />

        {/* ================= neck: separate column with seams + head joint ================= */}
        <polygon points="21.5,16.5 26.5,15.5 28.8,23.5 23.5,24" fill="url(#malPlateDark)" />
        <polygon points="22.4,18.8 27.1,17.9 27.4,19.3 22.7,20.2" fill="#4a4e5a" />
        <polygon points="23,21.3 27.7,20.4 28,21.8 23.3,22.7" fill="#4a4e5a" />

        {/* ================= head: floats above the neck joint ================= */}
        <g className="mal-head">
          {/* ear hinge nubs + ears */}
          <rect x="13.6" y="4" width="2" height="1.6" fill="#17181d" />
          <rect x="19" y="3.6" width="2" height="1.6" fill="#17181d" />
          <g className="mal-ear mal-ear-back">
            <polygon points="12.5,4.6 15,0.4 17.5,4.2" fill="url(#malPlateDark)" />
          </g>
          <g className="mal-ear mal-ear-front">
            <polygon points="18,4.4 21,0 24.5,3.9" fill="url(#malPlate)" />
            <polygon points="19.6,3.6 21,1.5 22.6,3.4" fill="currentColor" opacity="0.5" />
          </g>
          {/* skull slab + top facet */}
          <polygon points="8,5.5 23,5 25.5,14 11,15.5" fill="url(#malPlate)" />
          <polygon points="8,5.5 23,5 23.4,6.6 8.6,7.2" fill="url(#malPlateTop)" />
          {/* visor + LED eye */}
          <polygon points="9.5,8.2 20,7.4 20.8,11 10.3,11.9" fill="#101116" />
          <circle cx="13" cy="9.6" r="2.4" fill="url(#malGlow)" opacity={ledOff ? 0 : 1} />
          <circle cx="13" cy="9.6" r="1" fill="currentColor" opacity={ledOff ? 0 : 1} />
          {ledOff && (
            <polygon points="11,9.4 15.4,9.1 15.4,10.1 11,10.4" fill="currentColor" opacity="0.45" />
          )}
          {/* upper muzzle block + nose */}
          <polygon points="3,12.6 11.5,11.9 12.2,14.2 3.6,15" fill="url(#malPlate)" />
          <polygon points="2.6,12.7 4.4,12.55 4.5,14 2.7,14.15" fill="#17181d" />
          {/* mouth cavity, smiling up toward the corner */}
          <polygon points="3.8,15.1 12.2,14.3 14.8,13 13.6,15.9 4.3,16.9" fill="#101116" />
          {/* teeth — white, hanging from the upper lip along the smile */}
          <polygon points="5,15 6.6,14.86 6.6,16.4 5,16.55" fill="#e8eaf0" />
          <polygon points="7.4,14.78 9,14.64 9,16.15 7.4,16.3" fill="#e8eaf0" />
          <polygon points="9.8,14.57 11.4,14.42 11.4,15.9 9.8,16.05" fill="#e8eaf0" />
          <polygon points="12.2,14.35 13.6,13.7 13.4,15.1 12.2,15.65" fill="#e8eaf0" />
          {/* lower jaw — its own plate, slightly open, hinged at the corner */}
          <g className="mal-jaw">
            <polygon points="4.6,17.8 13.2,16.2 14.4,17.1 12.7,18.7 5.2,19.6" fill="url(#malPlateDark)" />
            <circle cx="13.9" cy="16.6" r="1.1" fill="url(#malPlateDark)" />
            <circle cx="13.9" cy="16.6" r="1.1" fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.6" />
          </g>
          {/* cheek accent */}
          <polygon points="16,13.2 24.8,12.2 25,13.5 16.3,14.5" fill="currentColor" opacity="0.55" />
          {/* head-neck joint disc (the head visibly bolts onto the neck) */}
          <circle cx="23.6" cy="15.8" r="2" fill="url(#malPlateDark)" />
          <circle cx="23.6" cy="15.8" r="2" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.7" />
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
          <path d="M30 6 h4.5 l-4.5 4.5 h4.5" />
          <path d="M37 1.5 h3.2 l-3.2 3.2 h3.2" opacity="0.7" />
        </g>
      )}
    </svg>
  )
}
