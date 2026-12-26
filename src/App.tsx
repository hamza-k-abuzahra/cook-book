import { useEffect, useState } from 'react'
import { ArtDefs } from './Art.tsx'
import { Browse, Pick } from './Browse.tsx'
import { Cook } from './Cook.tsx'
import { Edit } from './Edit.tsx'
import { Summary } from './Summary.tsx'
import { NowCooking } from './Timers.tsx'
import { decode, NO_FILTERS, type Recipe, type Sort } from './recipes.ts'
import { useRecipes } from './store.ts'

const readHash = () => location.hash.slice(2).split('/')

export const VIEWS = { list: 'List', book: 'Book', fridge: 'Fridge', table: 'Table' } as const
export type View = keyof typeof VIEWS

export function App() {
  const [[page, arg = '', mode], setRoute] = useState(readHash)
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sort, setSort] = useState<Sort>('newest')
  const [leaf, setLeaf] = useState(0)
  const [view, setView] = useState<View>('list')
  const recipes = useRecipes()
  const recipe = recipes.find((r) => r.id === arg)
  const cooking = mode === 'cook'

  useEffect(() => {
    const go = () => {
      setRoute(readHash())
      scrollTo(0, 0)
    }
    addEventListener('hashchange', go)
    return () => removeEventListener('hashchange', go)
  }, [])

  function screen() {
    if (page === 'shared') return <Shared key={arg} code={arg} mine={recipes} cooking={cooking} />
    if (page === 'recipe' && recipe) return <RecipePage key={arg} recipe={recipe} href={`#/recipe/${arg}`} cooking={cooking} />
    if (page === 'edit' && recipe && !recipe.shared) return <Edit key={arg} recipe={recipe} />
    if (page === 'recipe' || page === 'edit') return <Missing text="That recipe is not in this cookbook." />
    if (page === 'new') return <Edit />
    if (page === 'pick') return <Pick recipes={recipes} filters={filters} setFilters={setFilters} />
    return <Browse {...{ recipes, filters, setFilters, sort, setSort, view, setView, leaf, setLeaf }} />
  }

  return (
    <>
      <ArtDefs />
      {screen()}
      {!cooking && <NowCooking here={page === 'recipe' ? arg : ''} />}
    </>
  )
}

type RecipeProps = { recipe: Recipe; href: string; cooking: boolean; fromLink?: boolean; saved?: Recipe }
const RecipePage = ({ cooking, ...rest }: RecipeProps) =>
  cooking && rest.recipe.steps.length ? <Cook recipe={rest.recipe} href={rest.href} /> : <Summary {...rest} />

function Shared({ code, mine, cooking }: { code: string; mine: Recipe[]; cooking: boolean }) {
  const [recipe, setRecipe] = useState<Recipe | null>()
  useEffect(() => {
    decode(code).then(setRecipe)
  }, [code])
  if (recipe === undefined) return null
  if (!recipe) return <Missing text="This share link is broken or incomplete. Ask for a fresh one." />
  return <RecipePage recipe={recipe} href={`#/shared/${code}`} cooking={cooking} fromLink saved={mine.find((r) => r.id === recipe.id)} />
}

const Missing = ({ text }: { text: string }) => (
  <main className="empty">
    <h1>Hmm.</h1>
    <p>{text}</p>
    <a className="btn" href="#/recipes">Go to my recipes</a>
  </main>
)
