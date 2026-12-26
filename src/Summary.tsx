import { useState } from 'react'
import { Art, Dish, Wall } from './Art.tsx'
import { stopCooking, useCooking } from './cooking.ts'
import { Tags } from './Browse.tsx'
import { ACTIONS, encode, foods, keys, PHASES, type Recipe } from './recipes.ts'
import { deleteRecipe, download, saveRecipes } from './store.ts'

type Props = {
  recipe: Recipe
  /** Where this page lives; cooking mode is the same address plus /cook. */
  href: string
  fromLink?: boolean
  saved?: Recipe
}

export function Summary({ recipe, href, fromLink, saved }: Props) {
  const [copied, setCopied] = useState(false)
  const session = useCooking().sessions[recipe.id]

  async function share() {
    const url = `${location.origin}${location.pathname}#/shared/${await encode(recipe)}`
    // Phones get the native sheet (WhatsApp, Messages, ...); everything else copies the link.
    if (matchMedia('(pointer: coarse)').matches && 'share' in navigator) {
      try {
        return await navigator.share({ title: recipe.title, url })
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      prompt('Copy this link to share the recipe:', url)
    }
  }

  function keep() {
    if (saveRecipes([recipe])) location.hash = `#/recipe/${recipe.id}`
  }

  function remove() {
    if (!confirm(`Delete "${recipe.title}"? This cannot be undone.`) || !deleteRecipe(recipe.id)) return
    stopCooking(recipe.id, true)
    location.hash = '#/recipes'
  }

  return (
    <main className="page summary">
      <header className="top-bar">
        <a className="btn quiet" href="#/recipes">My recipes</a>
        {fromLink ? (
          saved && !saved.shared ? <span className="badge">This is your own recipe</span>
          : <button className="btn blue" onClick={keep}>{saved ? 'Update my copy' : 'Keep this recipe'}</button>
        ) : (
          <>
            <button className="btn quiet" onClick={remove}>Delete</button>
            {!recipe.shared && <a className="btn quiet" href={`#/edit/${recipe.id}`}>Edit</a>}
            <button className="btn quiet" onClick={() => download({ ...recipe, shared: true }, recipe.title)}>Export</button>
          </>
        )}
      </header>

      <section className="hero">
        <Wall id="wall-dish" art={recipe} />
        <div className="hero-art"><Dish recipe={recipe} /></div>
        <div className="hero-text">
          <Tags r={recipe} />
          <h1 dir="auto">{recipe.title}</h1>
          <p>
            {[recipe.minutes > 0 && `${recipe.minutes} min`, recipe.serves > 0 && `serves ${recipe.serves}`, recipe.by && `from ${recipe.by}`].filter(Boolean).join(', ')}
          </p>
          <p>{foods(recipe)}</p>
          <div className="hero-buttons">
            {recipe.steps.length > 0 && (
              <a className="btn big" href={`${href}/cook`}>{session ? `Continue from step ${Math.min(session.at + 1, recipe.steps.length)}` : 'Start cooking'}</a>
            )}
            <button className="btn big quiet" onClick={share}>{copied ? 'Link copied' : 'Share'}</button>
          </div>
          {session && <button className="link" onClick={() => stopCooking(recipe.id)}>Start over from step 1</button>}
        </div>
      </section>

      <div className="summary-body">
        <section className="shopping">
          <h2>Ingredients</h2>
          <ul>
            {recipe.ingredients.map((item, i) => (
              <li key={i}><label><input type="checkbox" /><span dir="auto">{item}</span></label></li>
            ))}
          </ul>
          {!recipe.ingredients.length && <p>None written down.</p>}
        </section>
        <section className="overview">
          {keys(PHASES).map((phase) => {
            const steps = recipe.steps.filter((s) => s.phase === phase)
            return steps.length > 0 && (
              <div key={phase}>
                <h2>{PHASES[phase]}</h2>
                <ol>
                  {steps.map((s, i) => (
                    <li key={i}>
                      <span className="overview-art" style={{ background: ACTIONS[s.action].bg }}><Art name={s.action} /></span>
                      <span className="overview-text" dir="auto">{s.text}</span>
                      {s.minutes > 0 && <b>{s.minutes} min</b>}
                    </li>
                  ))}
                </ol>
              </div>
            )
          })}
          {!recipe.steps.length && <p>This recipe has no steps yet.</p>}
        </section>
      </div>
    </main>
  )
}
