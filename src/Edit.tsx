import { useState, type FormEvent } from 'react'
import { Art, CATEGORY_ART } from './Art.tsx'
import { Choice } from './Choice.tsx'
import { ACTIONS, CARBS, CATEGORIES, clean, DISHES, keys, orNone, PHASES, PICTURES, PROTEINS, type Action, type Carb, type Category, type Phase, type Picture, type Protein, type Recipe, type Step } from './recipes.ts'
import { saveRecipes } from './store.ts'

type Draft = Step & { key: number }
let nextKey = 0
const MORE_PICTURES = new Set<string>(keys(PICTURES).filter((k) => k !== 'auto' && !(k in DISHES)))
const FIRST_ACTION: Record<Phase, Action> = { prep: 'slice', cook: 'fry', serve: 'serve' }
// The newest pick is last: choosing "No meat" clears the rest, choosing a meat clears "No meat".
const only = <K,>(picked: K[], none: K) => (picked.at(-1) === none ? [none] : orNone(picked, none))
const blank = (phase: Phase): Draft => ({ key: nextKey++, phase, action: FIRST_ACTION[phase], text: '', minutes: 0 })

export function Edit({ recipe }: { recipe?: Recipe }) {
  const [category, setCategory] = useState<Category[]>(recipe?.category ?? [])
  const [protein, setProtein] = useState<Protein[]>(recipe?.protein ?? ['veggie'])
  const [carb, setCarb] = useState<Carb[]>(recipe?.carb ?? ['none'])
  const [picture, setPicture] = useState<Picture>(recipe?.picture ?? 'auto')
  const [steps, setSteps] = useState<Draft[]>(() => recipe?.steps.map((s) => ({ ...s, key: nextKey++ })) ?? keys(PHASES).map(blank))

  const change = (key: number, part: Partial<Step>) => setSteps(steps.map((s) => (s.key === key ? { ...s, ...part } : s)))
  const moveUp = (key: number) => {
    const i = steps.findIndex((s) => s.key === key)
    const above = steps.findLastIndex((s, n) => n < i && s.phase === steps[i].phase)
    const next = [...steps]
    ;[next[above], next[i]] = [next[i], next[above]]
    setSteps(next)
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const next = clean({
      id: recipe?.id ?? crypto.getRandomValues(new Uint32Array(2)).join('-'),
      title: form.get('title'),
      by: form.get('by'),
      category,
      protein,
      carb,
      picture,
      minutes: Number(form.get('minutes')),
      serves: Number(form.get('serves')),
      created: recipe?.created ?? Date.now(),
      ingredients: String(form.get('ingredients')).split('\n'),
      steps,
    })
    if (!next) return alert('Give the recipe a name first.')
    if (saveRecipes([next])) location.hash = `#/recipe/${next.id}`
  }

  return (
    <main className="page edit">
      <h1>{recipe ? 'Edit recipe' : 'New recipe'}</h1>
      <form onSubmit={submit}>
        <label className="field">What is it called?<input name="title" required maxLength={120} pattern=".*\S.*" title="Give the recipe a name" defaultValue={recipe?.title} dir="auto" /></label>
        <div className="fields">
          <label className="field">Total minutes<input name="minutes" type="number" min="1" max="9999" required defaultValue={recipe?.minutes || 30} /></label>
          <label className="field">Serves<input name="serves" type="number" min="1" max="999" required defaultValue={recipe?.serves || 2} /></label>
          <label className="field">Your name, shown when you share<input name="by" maxLength={60} defaultValue={recipe?.by} placeholder="Optional" dir="auto" /></label>
        </div>
        <Choice legend="What kind of recipe is it?" options={CATEGORIES} art={(k) => CATEGORY_ART[k]} value={category} onChange={setCategory} />
        <Choice legend="Meat, as many as you like" options={PROTEINS} art={(k) => k} value={protein} onChange={(p) => setProtein(only(p, 'veggie'))} />
        <Choice legend="Carbs, as many as you like" options={CARBS} art={(k) => k} value={carb} onChange={(c) => setCarb(only(c, 'none'))} />
        <Choice
          single legend="Picture" options={PICTURES} extra={MORE_PICTURES} moreLabel="More pictures" value={[picture]} onChange={([p]) => setPicture(p)}
          art={(k) => (k === 'auto' ? { category: category.length ? category : ['main'], protein, carb, picture: 'auto' } : k)}
        />
        <label className="field">Ingredients, one per line
          <textarea name="ingredients" rows={7} defaultValue={recipe?.ingredients.join('\n')} dir="auto" placeholder={'2 onions\n300 g rice\nSalt'} />
        </label>

        {keys(PHASES).map((phase) => {
          const mine = steps.filter((s) => s.phase === phase)
          return (
            <section key={phase} className="phase">
              <h2>{PHASES[phase]}</h2>
              {mine.map((s, i) => (
                <div key={s.key} className="step" style={{ background: ACTIONS[s.action].bg }}>
                  <details className="action" name="action">
                    <summary aria-label={`Picture: ${ACTIONS[s.action].label}. Change`}><Art name={s.action} moving /><span>{ACTIONS[s.action].label}</span></summary>
                    <div className="action-menu">
                      {keys(ACTIONS).map((a) => (
                        <button key={a} type="button" aria-pressed={a === s.action} onClick={(e) => {
                          change(s.key, { action: a })
                          e.currentTarget.closest('details')!.open = false
                        }}>
                          <Art name={a} />{ACTIONS[a].label}
                        </button>
                      ))}
                    </div>
                  </details>
                  <textarea aria-label={`${PHASES[phase]} step ${i + 1}`} rows={3} maxLength={600} value={s.text} onChange={(e) => change(s.key, { text: e.target.value })} placeholder="What happens in this step?" dir="auto" />
                  <div className="step-tools">
                    <label>Minutes <input type="number" min="0" max="9999" value={s.minutes || ''} onChange={(e) => change(s.key, { minutes: Number(e.target.value) })} /></label>
                    {i > 0 && <button type="button" className="link" onClick={() => moveUp(s.key)}>Move up</button>}
                    <button type="button" className="link" onClick={() => setSteps(steps.filter((x) => x.key !== s.key))}>Remove</button>
                  </div>
                </div>
              ))}
              <button type="button" className="btn quiet" onClick={() => setSteps([...steps, blank(phase)])}>Add a {PHASES[phase].toLowerCase()} step</button>
            </section>
          )
        })}

        <div className="save">
          <a className="btn quiet" href={recipe ? `#/recipe/${recipe.id}` : '#/recipes'}>Cancel</a>
          <button className="btn">Save recipe</button>
        </div>
      </form>
    </main>
  )
}
