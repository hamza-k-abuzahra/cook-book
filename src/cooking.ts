import { useEffect, useSyncExternalStore } from 'react'
import { digits, left, type Timer } from './timer.ts'

/** What is on the stove right now: where the cook is in each recipe, and every timer. */
export type Session = { title: string; href: string; at: number; of: number; touched: number }
type State = { timers: Timer[]; sessions: Record<string, Session> }

const KEY = 'cooking-journey:now-cooking'
const TITLE = 'Cooking Journey'
const HOUR = 3_600_000

function load(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)!) as State
    const now = Date.now()
    const sessions = Object.fromEntries(Object.entries(saved.sessions).filter(([, s]) => now - s.touched < 12 * HOUR))
    const timers = saved.timers.filter((t) => (t.pausedLeft === null ? now - t.endsAt < HOUR : t.recipe in sessions))
    return { timers, sessions }
  } catch {
    return { timers: [], sessions: {} }
  }
}

let state = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
addEventListener('storage', () => {
  state = load()
  emit()
})

function update(change: Partial<State>) {
  state = { ...state, ...change }
  now = Date.now() // a stale tick would show a fresh timer with a second too many
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage is full: everything still works until the page is closed.
  }
  emit()
}

export const useCooking = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => state,
  )

export const saveProgress = (recipe: string, s: Omit<Session, 'touched'>) =>
  update({ sessions: { ...state.sessions, [recipe]: { ...s, touched: Date.now() } } })

/** Forgets the place in the recipe. Its timers go too only when `timers` is set. */
export function stopCooking(recipe: string, timers = false) {
  const { [recipe]: _, ...sessions } = state.sessions
  update({ sessions, ...(timers && { timers: state.timers.filter((t) => t.recipe !== recipe) }) })
}

export function startTimer(t: Pick<Timer, 'recipe' | 'step' | 'label'>, minutes: number) {
  audio ??= new AudioContext() // browsers only allow sound that begins with a tap, and this is one
  audio.resume()
  const total = minutes * 60_000
  update({ timers: [...state.timers, { ...t, id: Math.random().toString(36).slice(2), total, endsAt: Date.now() + total, pausedLeft: null }] })
}
export const changeTimer = (id: string, change: (t: Timer, now: number) => Timer) =>
  update({ timers: state.timers.map((t) => (t.id === id ? change(t, Date.now()) : t)) })
export const removeTimer = (id: string) => update({ timers: state.timers.filter((t) => t.id !== id) })

let now = Date.now()
let rang = 0
let audio: AudioContext | undefined
let ticker: Worker | undefined
const ticking = new Set<() => void>()
addEventListener('pointerdown', () => audio?.resume())

function ring() {
  rang = now
  navigator.vibrate?.([200, 100, 200])
  audio ??= new AudioContext()
  if (audio.state !== 'running') return void audio.resume()
  for (const [i, pitch] of [1047, 1319, 1568].entries()) {
    const at = audio.currentTime + i * 0.16
    const tone = new OscillatorNode(audio, { type: 'triangle', frequency: pitch })
    const volume = new GainNode(audio, { gain: 0.4 })
    volume.gain.setValueAtTime(0.4, at)
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.5)
    tone.connect(volume).connect(audio.destination)
    tone.start(at)
    tone.stop(at + 0.5)
  }
}

function tick() {
  now = Date.now()
  const running = state.timers.filter((t) => t.pausedLeft === null).sort((a, b) => a.endsAt - b.endsAt)
  const next = running[0]
  document.title = next ? `${left(next, now) ? digits(left(next, now)) : "Time's up:"} ${next.label}` : TITLE
  const ringing = running.some((t) => t.endsAt <= now && now - t.endsAt < 3 * 60_000)
  if (ringing && now - rang > 1800) ring()
  ticking.forEach((l) => l())
}

// Kept outside the hook: a new function per render would resubscribe, move the time on, and render again forever.
function onTick(l: () => void) {
  ticking.add(l)
  if (!ticker) {
    // A worker, because browsers slow a page's own timers to one a minute in background tabs.
    ticker = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 500)'])))
    ticker.onmessage = tick
    now = Date.now()
  }
  return () => {
    ticking.delete(l)
    if (ticking.size) return
    ticker?.terminate()
    ticker = undefined
    document.title = TITLE
  }
}

/** The time, twice a second. Timers ring only while something on screen uses this. */
export const useNow = () => useSyncExternalStore(onTick, () => now)

// Timers survive a reload, but a closed tab cannot ring.
addEventListener('beforeunload', (e) => {
  if (state.timers.some((t) => t.pausedLeft === null && t.endsAt > Date.now())) e.preventDefault()
})

/** Keeps the screen from going dark while the calling component is mounted. */
export function useStayAwake() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined
    let gone = false
    const ask = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        lock = await navigator.wakeLock.request('screen')
        if (gone) lock.release()
      } catch {
        // Not supported, or the battery is too low.
      }
    }
    ask()
    document.addEventListener('visibilitychange', ask) // the browser drops the lock when the tab is hidden
    return () => {
      gone = true
      document.removeEventListener('visibilitychange', ask)
      lock?.release()
    }
  }, [])
}
