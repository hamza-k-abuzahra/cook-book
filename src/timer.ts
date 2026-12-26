export type Timer = {
  id: string
  recipe: string
  /** The step it belongs to, or null for one the cook set by hand. */
  step: number | null
  label: string
  total: number
  endsAt: number
  /** Milliseconds left while paused, null while running. */
  pausedLeft: number | null
}

const MINUTE = 60_000

export const left = (t: Timer, now: number) => Math.max(0, t.pausedLeft ?? t.endsAt - now)

export const toggle = (t: Timer, now: number): Timer =>
  t.pausedLeft === null ? { ...t, pausedLeft: left(t, now) } : { ...t, pausedLeft: null, endsAt: now + t.pausedLeft }

export function addMinute(t: Timer, now: number): Timer {
  const rest = left(t, now) + MINUTE
  const total = rest === MINUTE ? MINUTE : Math.max(t.total, rest)
  return t.pausedLeft === null ? { ...t, total, endsAt: now + rest } : { ...t, total, pausedLeft: rest }
}

export function digits(ms: number) {
  const s = Math.ceil(ms / 1000)
  const two = (n: number) => String(n).padStart(2, '0')
  const m = Math.floor(s / 60)
  return m < 60 ? `${m}:${two(s % 60)}` : `${Math.floor(m / 60)}:${two(m % 60)}:${two(s % 60)}`
}
