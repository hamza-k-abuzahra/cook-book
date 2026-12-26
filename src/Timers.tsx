import type { FormEvent } from 'react'
import { changeTimer, removeTimer, startTimer, stopCooking, useCooking, useNow, type Session } from './cooking.ts'
import { addMinute, digits, left, toggle, type Timer } from './timer.ts'

/** A kitchen clock that empties as time runs out. */
const Dial = ({ part, done }: { part: number; done: boolean }) => (
  <svg className={`dial ${done ? 'moving' : ''}`} viewBox="0 0 200 200" aria-hidden="true">
    <g className="all">
      <circle cx="100" cy="100" r="96" fill="#b8324a" />
      <circle cx="100" cy="100" r="86" fill="#ee7b22" />
      <circle cx="100" cy="100" r="74" fill="#fff3d6" stroke="#4a1f1a" strokeWidth="6" />
      <circle className="dial-left" cx="100" cy="100" r="33" pathLength="1" strokeDasharray={`${part} 1`} transform="rotate(-90 100 100)" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M100 34v10" stroke="#4a1f1a" strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
      ))}
      <path d="M94 104L100 42L106 104Z" fill="#4a1f1a" stroke="#4a1f1a" strokeWidth="5" strokeLinejoin="round" transform={`rotate(${part * 360} 100 100)`} />
      <circle cx="100" cy="100" r="10" fill="#f5bd3a" stroke="#4a1f1a" strokeWidth="5" />
    </g>
  </svg>
)

const soonest = (timers: Timer[], now: number) => timers.toSorted((a, b) => left(a, now) - left(b, now))

/** Every running timer, always in view while cooking. */
export function TimerDock({ recipe, go }: { recipe: string; go: (step: number) => void }) {
  const { timers } = useCooking()
  const now = useNow()
  return (
    <ul className="dock">
      {soonest(timers, now).map((t) => {
        const rest = left(t, now)
        const step = t.recipe === recipe ? t.step : null
        return (
          <li key={t.id} className={rest ? '' : 'done'}>
            <Dial part={rest / t.total} done={!rest} />
            <div>
              {rest ? <strong>{digits(rest)}</strong> : <strong role="alert">Time's up</strong>}
              {step === null ? <span dir="auto">{t.label}</span> : <button className="link" onClick={() => go(step)}>{t.label}, step {step + 1}</button>}
            </div>
            <div className="dock-tools">
              {rest > 0 && <button onClick={() => changeTimer(t.id, toggle)}>{t.pausedLeft === null ? 'Pause' : 'Resume'}</button>}
              <button onClick={() => changeTimer(t.id, addMinute)}>+1 min</button>
              <button onClick={() => removeTimer(t.id)} aria-label={`Stop ${t.label} timer`}>Stop</button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export const WallClock = () => (
  <time className="wall-clock">{new Date(useNow()).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</time>
)

/** The step's own timer: a start button, then the time left. */
export function StepTimer({ recipe, step, label, minutes }: { recipe: string; step: number; label: string; minutes: number }) {
  const { timers } = useCooking()
  const now = useNow()
  const mine = timers.find((t) => t.recipe === recipe && t.step === step)
  if (!mine) return <button className="btn blue" onClick={() => startTimer({ recipe, step, label }, minutes)}>Start {minutes} min timer</button>
  const rest = left(mine, now)
  return <span className="badge">{rest ? `${digits(rest)} left` : "Time's up"}</span>
}

export function SetTimer({ recipe, label }: { recipe: string; label: string }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form, (e.nativeEvent as SubmitEvent).submitter)
    const minutes = Number(data.get('preset') ?? data.get('minutes'))
    if (!(minutes > 0)) return
    startTimer({ recipe, step: null, label: String(data.get('label')).trim() || label }, minutes)
    form.reset()
    form.parentElement!.hidePopover()
  }
  return (
    <div popover="auto" id="set-timer" className="pop">
      <form onSubmit={submit}>
        <h2>Set a timer</h2>
        <label className="field">What for?<input key={label} name="label" maxLength={40} defaultValue={label} dir="auto" /></label>
        {/* First in the form, so pressing Enter uses the typed minutes. */}
        <div className="own-time">
          <label className="field">Minutes<input name="minutes" type="number" min="0.5" max="600" step="0.5" inputMode="decimal" /></label>
          <button className="btn">Start</button>
        </div>
        <div className="chips" role="group" aria-label="Quick timers">
          {[1, 3, 5, 10, 15, 30].map((m) => <button key={m} className="chip" name="preset" value={m} formNoValidate>{m} min</button>)}
        </div>
      </form>
    </div>
  )
}

/** Follows the cook around the rest of the app and leads back to the stove. `here` is the recipe already on screen. */
export function NowCooking({ here }: { here: string }) {
  const { timers, sessions } = useCooking()
  const others = Object.entries(sessions).filter(([id]) => id !== here)
  return timers.length || others.length ? <Bar timers={timers} sessions={others} /> : null
}

function Bar({ timers, sessions }: { timers: Timer[]; sessions: [string, Session][] }) {
  const now = useNow()
  return (
    <aside className="now-bar" aria-label="Cooking now">
      {sessions.map(([id, s]) => (
        <p key={id}>
          <span><b dir="auto">{s.title}</b>, step {s.at + 1} of {s.of}</span>
          <a className="btn" href={s.href}>Back to cooking</a>
          <button className="link" onClick={() => stopCooking(id, true)}>End</button>
        </p>
      ))}
      {soonest(timers, now).map((t) => {
        const rest = left(t, now)
        return (
          <p key={t.id} className={rest ? '' : 'done'}>
            <Dial part={rest / t.total} done={!rest} />
            <span>{rest ? <b>{digits(rest)}</b> : <b role="alert">Time's up</b>} <span dir="auto">{t.label}</span></span>
            <button className="link" onClick={() => removeTimer(t.id)}>Stop</button>
          </p>
        )
      })}
    </aside>
  )
}
