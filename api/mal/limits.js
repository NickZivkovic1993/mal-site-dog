// Best-effort abuse control. In-memory, so counters reset on cold starts and are per-instance —
// good enough for a portfolio: the providers' own free-tier quotas are the hard backstop, and the
// widget treats any 429/503 as Mal falling asleep.

const PER_VISITOR_PER_HOUR = 20
const GLOBAL_PER_DAY = 500
const HOUR = 60 * 60 * 1000

const visitors = new Map() // ip → array of timestamps (last hour)
let day = ''
let dayCount = 0

function clientIp(request) {
  const forwarded = request.headers.get('x-forwarded-for') ?? ''
  return forwarded.split(',')[0].trim() || 'unknown'
}

/** Returns null when allowed, or a { status, reason } rejection. Counts the message when allowed. */
function checkAndCount(request) {
  const today = new Date().toISOString().slice(0, 10)
  if (today !== day) {
    day = today
    dayCount = 0
  }
  if (dayCount >= GLOBAL_PER_DAY) {
    return { status: 503, reason: 'asleep' } // daily budget spent — early nap
  }

  const ip = clientIp(request)
  const now = Date.now()
  const recent = (visitors.get(ip) ?? []).filter((t) => now - t < HOUR)
  if (recent.length >= PER_VISITOR_PER_HOUR) {
    return { status: 429, reason: 'rate-limited' }
  }

  recent.push(now)
  visitors.set(ip, recent)
  dayCount += 1

  // Keep the map from growing unbounded on a busy day.
  if (visitors.size > 5000) {
    for (const [key, stamps] of visitors) {
      if (stamps.every((t) => now - t >= HOUR)) visitors.delete(key)
    }
  }

  return null
}

function usageSnapshot() {
  return { day, dayCount }
}

module.exports = { checkAndCount, usageSnapshot }
