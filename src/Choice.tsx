import { useState } from 'react'
import { Art, Dish, type ArtName, type Plated } from './Art.tsx'
import { EXOTIC, keys } from './recipes.ts'

type Props<K extends string> = {
  legend: string
  options: Record<K, string>
  art: (k: K) => ArtName | Plated
  value: K[]
  onChange: (v: K[]) => void
  /** Pick exactly one instead of any number. */
  single?: boolean
  /** Options kept behind a button, and what that button says. */
  extra?: Set<string>
  moreLabel?: string
}

export const toggled = <K,>(list: K[], k: K) => (list.includes(k) ? list.filter((v) => v !== k) : [...list, k])

/** The options to show, and the button that reveals the extra ones. Chosen options always stay visible. */
export function useMore<K extends string>(options: Record<K, string>, value: K[], extra = EXOTIC, moreLabel = 'More exotic options') {
  const [open, setOpen] = useState(false)
  const all = keys(options)
  return {
    shown: all.filter((k) => open || !extra.has(k) || value.includes(k)),
    more: all.some((k) => extra.has(k)) && (
      <button type="button" className="chip more" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? 'Show fewer' : moreLabel}
      </button>
    ),
  }
}

/** Picture tiles backed by real checkboxes, or radios when `single`. */
export function Choice<K extends string>({ legend, options, art, value, onChange, single, extra, moreLabel }: Props<K>) {
  const { shown, more } = useMore(options, value, extra, moreLabel)
  const picture = (k: K) => {
    const a = art(k)
    return typeof a === 'string' ? <Art name={a} /> : <Dish recipe={a} />
  }
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      {shown.map((k) => (
        <label key={k} className="tile">
          <input type={single ? 'radio' : 'checkbox'} name={legend} checked={value.includes(k)} onChange={() => onChange(single ? [k] : toggled(value, k))} />
          {picture(k)}
          <span>{options[k]}</span>
        </label>
      ))}
      {more}
    </fieldset>
  )
}
