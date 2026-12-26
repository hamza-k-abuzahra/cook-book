import { useLayoutEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react'
import { VIEWS, type View } from './App.tsx'
import { Art, CATEGORY_ART, Dish } from './Art.tsx'
import { Choice, toggled, useMore } from './Choice.tsx'
import { browse, CARBS, CATEGORIES, CATEGORY_BG, compare, foods, keys, NO_FILTERS, parseFile, PROTEINS, SORTS, SOURCES, TIMES, type Category, type Filters, type Recipe, type Sort } from './recipes.ts'
import { download, saveRecipes } from './store.ts'

const GROUPS = {
  category: { label: 'Type', options: CATEGORIES },
  protein: { label: 'Meat', options: PROTEINS },
  carb: { label: 'Carbs', options: CARBS },
  time: { label: 'Time', options: TIMES },
  source: { label: 'From', options: SOURCES },
} as const

type Props = {
  recipes: Recipe[]
  filters: Filters
  setFilters: (f: Filters) => void
  sort: Sort
  setSort: (s: Sort) => void
  view: View
  setView: (v: View) => void
  /** Which group of six is showing, from 0. */
  leaf: number
  setLeaf: (n: number) => void
}

const PER_VIEW = 6

export function Browse({ recipes, filters, setFilters, sort, setSort, view, setView, leaf, setLeaf }: Props) {
  const shown = browse(recipes, filters, sort)
  const leaves = Math.max(1, Math.ceil(shown.length / PER_VIEW))
  const now = Math.min(leaf, leaves - 1) // filters may have left fewer pages than before
  const six = shown.slice(now * PER_VIEW, (now + 1) * PER_VIEW)
  const narrow = (f: Filters) => {
    setFilters(f)
    setLeaf(0)
  }
  const active = Object.values(filters).flat().length
  const [news, setNews] = useState('')

  async function importFile(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget
    const file = input.files?.[0]
    if (!file) return
    const incoming = parseFile(await file.text())
    input.value = '' // so the same file can be picked again
    if (!incoming.length) return setNews(`No recipes found in ${file.name}. Pick a file exported from Cooking Journey.`)
    const { fresh, changed } = compare(recipes, incoming)
    const replace =
      changed.length > 0 &&
      confirm(`Already in your cookbook, but different in this file:\n\n${changed.map((r) => r.title).join('\n')}\n\nReplace yours with the versions from the file?`)
    const added = replace ? [...fresh, ...changed] : fresh
    if (added.length && !saveRecipes(added)) return
    setNews(`${fresh.length} added, ${replace ? changed.length : 0} replaced, ${incoming.length - added.length} left as they were.`)
  }

  return (
    <main className="page">
      <header className="top-bar">
        <h1 className="logo">Cooking Journey</h1>
        <label className="btn quiet">Import<input type="file" accept=".json,application/json" onChange={importFile} /></label>
        <button className="btn quiet" disabled={!recipes.length} onClick={() => download(recipes, 'cooking-journey')}>Export all</button>
        <a className="btn" href="#/new">Add a recipe</a>
      </header>

      <div className="tools">
        <div className="switch" role="group" aria-label="View">
          {keys(VIEWS).map((v) => (
            <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{VIEWS[v]}</button>
          ))}
        </div>
        <a className="btn blue" href="#/pick">Help me choose</a>
        <label className="sort">
          Sort
          <select value={sort} onChange={(e) => {
            setSort(e.target.value as Sort)
            setLeaf(0)
          }}>
            {keys(SORTS).map((s) => <option key={s} value={s}>{SORTS[s]}</option>)}
          </select>
        </label>
      </div>

      <details className="filters">
        <summary>Filters{active > 0 && ` (${active} on)`}</summary>
        {keys(GROUPS).map((g) => (
          <FilterRow key={g} {...GROUPS[g]} value={filters[g]} onChange={(v) => narrow({ ...filters, [g]: v })} />
        ))}
      </details>
      <p className="count" role="status">
        {news && <b>{news} </b>}
        {shown.length} of {recipes.length} recipes
        {active > 0 && <button className="link" onClick={() => narrow(NO_FILTERS)}>Clear filters</button>}
      </p>

      {view === 'book' ? (
        <Book items={six} leaf={now} total={shown.length} chosen={filters.category} choose={(category) => narrow({ ...filters, category })} />
      ) : !shown.length ? (
        <div className="empty">
          <h2>{recipes.length ? 'Nothing matches' : 'Your cookbook is empty'}</h2>
          <p>{recipes.length ? 'Loosen a filter or two and look again.' : 'Write down the first dish you know by heart.'}</p>
          {!recipes.length && <a className="btn" href="#/new">Add a recipe</a>}
        </div>
      ) : view === 'list' ? (
        <ul className="list">{six.map((r) => <Row key={r.id} r={r} />)}</ul>
      ) : view === 'fridge' ? (
        <Fridge>{six.map((r) => <Plate key={r.id} r={r} />)}</Fridge>
      ) : (
        <div className="table"><ul className="cloth">{six.map((r) => <Plate key={r.id} r={r} />)}</ul></div>
      )}

      {leaves > 1 && (
        <nav className="pager" aria-label="Pages">
          <button className="btn quiet" disabled={now === 0} onClick={() => setLeaf(now - 1)}>Previous</button>
          {Array.from({ length: leaves }, (_, i) => (
            <button key={i} className="chip" aria-label={`Page ${i + 1}`} aria-current={i === now ? 'page' : undefined} onClick={() => setLeaf(i)}>{i + 1}</button>
          ))}
          <button className="btn quiet" disabled={now === leaves - 1} onClick={() => setLeaf(now + 1)}>Next</button>
        </nav>
      )}
    </main>
  )
}

type RowProps = { label: string; options: Record<string, string>; value: string[]; onChange: (v: string[]) => void }
function FilterRow({ label, options, value, onChange }: RowProps) {
  const { shown, more } = useMore(options, value)
  return (
    <div className="chips" role="group" aria-label={label}>
      <b>{label}</b>
      {shown.map((k) => (
        <button key={k} className="chip" aria-pressed={value.includes(k)} onClick={() => onChange(toggled(value, k))}>{options[k]}</button>
      ))}
      {more}
    </div>
  )
}

const facts = (r: Recipe) =>
  [r.minutes > 0 && `${r.minutes} min`, r.shared && `from ${r.by || 'a friend'}`].filter(Boolean).join(', ')

export const Tags = ({ r }: { r: Recipe }) => (
  <span className="tags">{r.category.map((c) => <span key={c} style={{ background: CATEGORY_BG[c] }}>{CATEGORIES[c]}</span>)}</span>
)

const Row = ({ r }: { r: Recipe }) => (
  <li>
    <a href={`#/recipe/${r.id}`}>
      <span className="row-art"><Dish recipe={r} /></span>
      <strong dir="auto">{r.title}</strong>
      <Tags r={r} />
      <span className="row-tags">{foods(r)}</span>
      <span className="row-facts">{facts(r)}</span>
    </a>
  </li>
)

const Plate = ({ r }: { r: Recipe }) => (
  <li>
    <a className="plate-link" href={`#/recipe/${r.id}`}>
      <Dish recipe={r} />
      <span className="note"><strong dir="auto">{r.title}</strong>{facts(r)}</span>
    </a>
  </li>
)

type Spread = { items: Recipe[]; title: string; leaf: number; total: number }

/** One side of the open book: three recipes. */
const Paper = ({ side, items, title, leaf, total }: Spread & { side: 0 | 1 }) => (
  <div className={`paper ${side ? 'right' : 'left'}`}>
    {side ? <p className="paper-count">{total} {total === 1 ? 'recipe' : 'recipes'}</p> : <h2>{title}</h2>}
    <ul>
      {items.slice(side * 3, side * 3 + 3).map((r) => (
        <li key={r.id}>
          <a href={`#/recipe/${r.id}`}>
            <span className="paper-art"><Dish recipe={r} /></span>
            <span><strong dir="auto">{r.title}</strong>{foods(r)}{foods(r) && <br />}{facts(r)}</span>
          </a>
        </li>
      ))}
    </ul>
    {!side && !total && <p>Nothing in this chapter yet. <a href="#/new">Add a recipe</a></p>}
    <span className="paper-number">{leaf * 2 + side + 1}</span>
  </div>
)

type BookProps = { items: Recipe[]; leaf: number; total: number; chosen: Category[]; choose: (c: Category[]) => void }
function Book({ items, leaf, total, chosen, choose }: BookProps) {
  const chapters = keys(CATEGORIES)
  const title = chosen.map((c) => CATEGORIES[c]).join(', ') || 'All recipes'
  const spread: Spread = { items, title, leaf, total }
  const place = (chosen.length ? chapters.indexOf(chosen[0]) + 1 : 0) * 1000 + leaf

  // When the place changes, the spread that was showing stays around for one turn of the page.
  const last = useRef({ place, spread })
  const [turn, setTurn] = useState<{ old: Spread; forward: boolean } | null>(null)
  useLayoutEffect(() => {
    if (last.current.place !== place) {
      const flips = matchMedia('(min-width: 761px) and (prefers-reduced-motion: no-preference)').matches
      setTurn(flips ? { old: last.current.spread, forward: place > last.current.place } : null)
    }
    last.current = { place, spread }
  })
  const [before, after] = turn && !turn.forward ? [spread, turn.old] : [turn?.old ?? spread, spread]

  return (
    <div className="book-shelf">
      <div className="book">
        <Paper side={0} {...before} />
        <Paper side={1} {...after} />
        {turn && (
          <div key={place} className={`turn ${turn.forward ? '' : 'back'}`} inert onAnimationEnd={(e) => e.target === e.currentTarget && setTurn(null)}>
            <Paper side={1} {...before} />
            <Paper side={0} {...after} />
          </div>
        )}
      </div>
      <div className="tabs" role="group" aria-label="Chapters">
        <button aria-pressed={!chosen.length} onClick={() => choose([])}>All</button>
        {chapters.map((c) => (
          <button key={c} style={{ background: CATEGORY_BG[c] }} aria-pressed={chosen.includes(c)} onClick={() => choose([c])}>
            <Art name={CATEGORY_ART[c]} />{CATEGORIES[c]}
          </button>
        ))}
      </div>
    </div>
  )
}

const bottle = (x: number, y: number, h: number, body: string, cap: string) => (
  <g key={x + y} stroke="#2b1b2e" strokeWidth="4" strokeLinejoin="round">
    <rect x={x + 9} y={y - h - 16} width="16" height="18" rx="4" fill={cap} />
    <path d={`M${x + 9} ${y - h}h16l9 16v${h - 16}h-34v${16 - h}z`} fill={body} />
    <rect x={x} y={y - h * 0.52} width="34" height={h * 0.3} fill="#fff8e4" />
  </g>
)

const Fridge = ({ children }: { children: ReactNode }) => (
  <div className="fridge">
    <div className="fridge-box">
      <div className="freezer"><span className="logo small-logo">Cooking Journey</span></div>
      <ul className="shelves">{children}</ul>
      <div className="drawer" aria-hidden="true">
        <Art name="veggie" /><Art name="none" /><Art name="veggie" /><Art name="none" /><Art name="veggie" />
      </div>
    </div>
    <svg className="fridge-door" viewBox="0 0 220 640" aria-hidden="true">
      <rect x="4" y="4" width="212" height="632" rx="20" fill="#e3f1ea" stroke="#2b1b2e" strokeWidth="6" />
      {bottle(34, 196, 84, '#d93a1e', '#fff8e4')}{bottle(84, 196, 64, '#e9a820', '#2b1b2e')}{bottle(142, 196, 96, '#5fa144', '#d93a1e')}
      {bottle(30, 392, 70, '#f59bb5', '#1f7a70')}{bottle(92, 392, 100, '#fff', '#5db7d6')}{bottle(148, 392, 60, '#b9743f', '#e9a820')}
      {bottle(44, 588, 110, '#f58a2c', '#5fa144')}{bottle(110, 588, 84, '#8f7cc9', '#fff8e4')}
      {[170, 366, 562].map((y) => (
        <rect key={y} x="14" y={y} width="192" height="40" rx="7" fill="#8cc7b5" fillOpacity=".88" stroke="#2b1b2e" strokeWidth="4" />
      ))}
    </svg>
  </div>
)

export function Pick({ recipes, filters, setFilters }: Pick<Props, 'recipes' | 'filters' | 'setFilters'>) {
  const [n, setN] = useState(0)
  const left = browse(recipes, filters, 'newest').length
  return (
    <main className="pick">
      <a className="btn quiet" href="#/recipes">Close</a>
      {n === 0 && (
        <Choice key="p" legend="What meat do you want?" options={PROTEINS} art={(k) => k} value={filters.protein} onChange={(protein) => setFilters({ ...filters, protein })} />
      )}
      {n === 1 && (
        <Choice key="c" legend="Which carbs go with it?" options={CARBS} art={(k) => k} value={filters.carb} onChange={(carb) => setFilters({ ...filters, carb })} />
      )}
      {n === 2 && (
        <Choice
          key="t" legend="How long have you got?" options={TIMES}
          art={(k) => ({ quick: 'fry', medium: 'boil', slow: 'bake' } as const)[k]}
          value={filters.time} onChange={(time) => setFilters({ ...filters, time })}
        />
      )}
      <p role="status">Pick as many as you like, or none for anything. <b>{left} {left === 1 ? 'recipe fits' : 'recipes fit'}.</b></p>
      <div className="pick-nav">
        {n > 0 && <button className="btn quiet" onClick={() => setN(n - 1)}>Back</button>}
        {n < 2 ? <button className="btn" onClick={() => setN(n + 1)}>Next question</button> : <a className="btn" href="#/recipes">Show my recipes</a>}
      </div>
    </main>
  )
}
