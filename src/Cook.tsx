import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Art, Wall } from './Art.tsx'
import { saveProgress, stopCooking, useCooking, useStayAwake } from './cooking.ts'
import { ACTIONS, PHASES, type Recipe } from './recipes.ts'
import { SetTimer, StepTimer, TimerDock, WallClock } from './Timers.tsx'

/** Cooking mode: one step per screen. `href` is the recipe's summary page. */
export function Cook({ recipe, href }: { recipe: Recipe; href: string }) {
  const track = useRef<HTMLDivElement>(null)
  const total = recipe.steps.length
  const { sessions, timers } = useCooking()
  const [at, setAt] = useState(() => Math.min(sessions[recipe.id]?.at ?? 0, total - 1))
  const stops = recipe.steps.map((s) => ACTIONS[s.action].bg)
  const step = recipe.steps[at]
  useStayAwake()

  useLayoutEffect(() => {
    track.current!.scrollLeft = at * track.current!.clientWidth
  }, [])
  useEffect(() => {
    saveProgress(recipe.id, { title: recipe.title, href: `${href}/cook`, at, of: total })
  }, [at])

  const go = (to: number) => {
    const el = track.current!
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: to * el.clientWidth, behavior: calm ? 'auto' : 'smooth' })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!by || e.target instanceof HTMLInputElement) return
      e.preventDefault()
      go(at + by)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [at])

  // Touch and trackpads swipe natively through scroll-snap; a mouse needs help.
  const drag = useRef<{ x: number; left: number } | null>(null)
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as Element).closest('.sheet')) return
    drag.current = { x: e.clientX, left: track.current!.scrollLeft }
    e.currentTarget.setPointerCapture(e.pointerId)
    e.currentTarget.classList.add('dragging')
  }
  const move = (e: PointerEvent) => {
    if (drag.current) track.current!.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
  }
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const moved = drag.current.x - e.clientX
    const from = Math.round(drag.current.left / track.current!.clientWidth)
    drag.current = null
    go(Math.max(0, Math.min(total - 1, from + (Math.abs(moved) > 60 ? Math.sign(moved) : 0))))
    // Snapping back on straight away would cancel the glide.
    const el = e.currentTarget
    setTimeout(() => el.classList.remove('dragging'), 500)
  }

  return (
    <main className={`cook ${timers.length ? 'timing' : ''}`}>
      <header className="cook-bar">
        <a className="btn quiet" href={href}>Exit</a>
        <WallClock />
        <span className="cook-actions">
          <button className="btn quiet" popoverTarget="ingredients">Ingredients</button>
          <button className="btn" popoverTarget="set-timer">Set a timer</button>
        </span>
      </header>
      <TimerDock recipe={recipe.id} go={go} />
      <SetTimer recipe={recipe.id} label={ACTIONS[step.action].label} />
      <div popover="auto" id="ingredients" className="pop">
        <h2>Ingredients</h2>
        <ul>{recipe.ingredients.map((item, i) => <li key={i} dir="auto">{item}</li>)}</ul>
      </div>

      <div
        className="track" ref={track}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      >
        {recipe.steps.map((s, i) => (
          <section key={i} className="slide" inert={at !== i} style={{ '--bg': ACTIONS[s.action].bg } as object}>
            <Wall id={`wall-${i}`} art={s.action} />
            <div className="stage"><Art name={s.action} moving={at === i} /></div>
            <div className="sheet">
              <div className="sheet-top">
                <h2>{PHASES[s.phase]}</h2>
                {s.minutes > 0 && <StepTimer recipe={recipe.id} step={i} label={ACTIONS[s.action].label} minutes={s.minutes} />}
              </div>
              <p dir="auto">{s.text}</p>
              {i < total - 1 && <p className="up-next" dir="auto"><b>Up next:</b> {recipe.steps[i + 1].text}</p>}
            </div>
          </section>
        ))}
      </div>

      <footer className="cook-nav">
        <button className="btn quiet" disabled={at === 0} onClick={() => go(at - 1)}>Previous</button>
        <div className="where">
          <Road stops={stops} at={at} go={go} />
          <p role="status">{PHASES[step.phase]}, step {at + 1} of {total}</p>
        </div>
        {at < total - 1 ? <button className="btn" onClick={() => go(at + 1)}>Next</button> : <a className="btn" href={href} onClick={() => stopCooking(recipe.id)}>Done</a>}
      </footer>
    </main>
  )
}

/** The journey: a winding road with one stop per step. Mouse shortcut only, the buttons do the same. */
function Road({ stops, at, go }: { stops: string[]; at: number; go: (i: number) => void }) {
  const gap = 46
  const y = (i: number) => (i % 2 ? 36 : 14)
  const d = stops.slice(1).reduce((p, _, i) => `${p}C${i * gap + 43} ${y(i)} ${i * gap + 43} ${y(i + 1)} ${(i + 1) * gap + 20} ${y(i + 1)}`, `M20 ${y(0)}`)
  return (
    <svg className="road" viewBox={`0 0 ${(stops.length - 1) * gap + 40} 50`} aria-hidden="true">
      <path d={d} />
      <path className="done" d={d} pathLength={stops.length - 1} strokeDasharray={`${at} ${stops.length}`} />
      {stops.map((color, i) => (
        <circle key={i} cx={i * gap + 20} cy={y(i)} r={i === at ? 13 : 8} fill={i <= at ? color : '#fff8e4'} onClick={() => go(i)} />
      ))}
    </svg>
  )
}
