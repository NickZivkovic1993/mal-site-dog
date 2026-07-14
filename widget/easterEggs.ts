import type { MalState } from './MalAvatar'

/**
 * Scripted dog commands. Matched client-side before anything touches the API, so the tricks work
 * even while Mal is asleep — a real dog doesn't need wifi to sit.
 */
export interface EasterEgg {
  match: RegExp
  reply: string
  state: MalState
}

export const EASTER_EGGS: EasterEgg[] = [
  {
    match: /^(mal[,!.\s]*)?sit[!.?\s]*$/i,
    reply: '*sits* …I hope you appreciate that I\'m the only part of this site with legs.',
    state: 'happy',
  },
  {
    match: /who'?s?\s+a\s+good\s+(boy|dog|malinois)/i,
    reply:
      'Statistically? Me. I have a 100% treat-acceptance rate and zero production incidents. *tail wag*',
    state: 'happy',
  },
  {
    match: /^(mal[,!.\s]*)?(fetch|fetch!)[!.?\s]*$/i,
    reply:
      "Fetch what? Give me a project name — Atlas, LedgerFlow, Bastion, the 3cKOD site — and I'll bring back the details. Sticks are a legacy format.",
    state: 'happy',
  },
  {
    match: /^(mal[,!.\s]*)?speak[!.?\s]*$/i,
    reply: 'Woof. That one was free. Further output requires a question about Nick\'s work.',
    state: 'speaking',
  },
  {
    match: /^(mal[,!.\s]*)?(play\s+dead|roll\s+over)[!.?\s]*$/i,
    reply:
      '*powers down dramatically* …rebooting. I only do that trick once per visitor; uptime matters to my performance review.',
    state: 'asleep',
  },
  {
    match: /(good\s+(boy|dog)|treat[s]?\s*(for you)?[!.?\s]*$)/i,
    reply: 'Accepted. Treats compile to loyalty. What would you like to know?',
    state: 'happy',
  },
]

export function matchEasterEgg(input: string): EasterEgg | null {
  const trimmed = input.trim()
  for (const egg of EASTER_EGGS) {
    if (egg.match.test(trimmed)) return egg
  }
  return null
}
