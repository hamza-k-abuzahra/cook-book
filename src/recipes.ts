export const ACTIONS = {
  slice: { label: 'Slice', bg: '#d3dea0' },
  wash: { label: 'Wash', bg: '#b7dbd3' },
  mix: { label: 'Mix', bg: '#f3cd9f' },
  season: { label: 'Season', bg: '#efc6bb' },
  pour: { label: 'Pour', bg: '#c6d4ea' },
  knead: { label: 'Roll', bg: '#e6d0ac' },
  boil: { label: 'Boil', bg: '#a9d3dd' },
  fry: { label: 'Fry', bg: '#f3cb74' },
  bake: { label: 'Bake', bg: '#f0b5bf' },
  grill: { label: 'Grill', bg: '#e9b08d' },
  rest: { label: 'Wait', bg: '#d2c5e4' },
  serve: { label: 'Serve', bg: '#bcdcab' },
} as const
export type Action = keyof typeof ACTIONS

export const PHASES = { prep: 'Prep', cook: 'Cooking', serve: 'Serving' } as const
export type Phase = keyof typeof PHASES

export const CATEGORIES = {
  breakfast: 'Breakfast', main: 'Main course', soup: 'Soups', side: 'Sides', snack: 'Snacks', dessert: 'Desserts', drink: 'Drinks',
} as const
export type Category = keyof typeof CATEGORIES
export const CATEGORY_BG: Record<Category, string> = {
  breakfast: '#f3cb74', main: '#ec9474', soup: '#e9b08d', side: '#bdd189', snack: '#f0b5bf', dessert: '#d2c5e4', drink: '#a9d3dd',
}

export const PROTEINS = {
  chicken: 'Chicken', beef: 'Beef', lamb: 'Lamb', fish: 'Fish', veggie: 'No meat',
  shrimp: 'Shrimp', crab: 'Crab', octopus: 'Octopus', duck: 'Duck', venison: 'Venison', tofu: 'Tofu',
} as const
export type Protein = keyof typeof PROTEINS

export const CARBS = {
  rice: 'Rice', pasta: 'Pasta', bread: 'Bread', potato: 'Potato', none: 'No carbs',
  couscous: 'Couscous', noodles: 'Noodles', tortilla: 'Tortilla', corn: 'Corn', sweetpotato: 'Sweet potato', plantain: 'Plantain', pastry: 'Pastry & dough',
} as const
export type Carb = keyof typeof CARBS

/** Hidden behind the "more exotic" button until asked for. */
export const EXOTIC = new Set<string>([
  'shrimp', 'crab', 'octopus', 'duck', 'venison', 'tofu', 'couscous', 'noodles', 'tortilla', 'corn', 'sweetpotato', 'plantain', 'pastry',
])

export const DISHES = {
  pancakes: 'Pancakes', burger: 'Burger', pizza: 'Pizza', salad: 'Salad', wrap: 'Wrap', skewers: 'Skewers',
  stew: 'Stew', cake: 'Cake', cookies: 'Cookies', icecream: 'Ice cream', coffee: 'Coffee', smoothie: 'Smoothie',
} as const
/** What can stand on a recipe's plate. "auto" builds it from the meat, carbs and category. */
export const PICTURES = {
  auto: 'Automatic', ...DISHES,
  egg: 'Fried egg', soup: 'Soup', cupcake: 'Cupcake', popcorn: 'Popcorn', drink: 'Cold drink',
  ...PROTEINS, veggie: 'Broccoli', ...CARBS, none: 'Leaf',
} as const
export type Picture = keyof typeof PICTURES

export const TIMES = { quick: '30 min or less', medium: '30 to 60 min', slow: 'Over an hour' } as const
export type Time = keyof typeof TIMES

export const SOURCES = { mine: 'Made by me', shared: 'Shared with me' } as const
export type Source = keyof typeof SOURCES

export type Step = { phase: Phase; action: Action; text: string; minutes: number }
export type Recipe = {
  id: string
  title: string
  by: string
  shared: boolean
  category: Category[]
  protein: Protein[]
  carb: Carb[]
  picture: Picture
  minutes: number
  serves: number
  created: number
  ingredients: string[]
  steps: Step[]
}

export type Filters = { category: Category[]; protein: Protein[]; carb: Carb[]; time: Time[]; source: Source[] }
export const NO_FILTERS: Filters = { category: [], protein: [], carb: [], time: [], source: [] }

export const SORTS = { newest: 'Newest first', quickest: 'Quickest first', az: 'A to Z' } as const
export type Sort = keyof typeof SORTS

export const keys = <T extends object>(o: T) => Object.keys(o) as (keyof T)[]

const timeOf = (minutes: number): Time => (minutes <= 30 ? 'quick' : minutes <= 60 ? 'medium' : 'slow')
const allows = <T>(chosen: T[], values: T[]) => !chosen.length || values.some((v) => chosen.includes(v))

/** What is in it, for people: "No meat" is an answer to a filter, not an ingredient. */
export const foods = (r: Recipe) =>
  [...r.protein.filter((p) => p !== 'veggie').map((p) => PROTEINS[p]), ...r.carb.filter((c) => c !== 'none').map((c) => CARBS[c])].join(', ')

export function browse(recipes: Recipe[], f: Filters, sort: Sort) {
  return recipes
    .filter(
      (r) =>
        allows(f.category, r.category) &&
        allows(f.protein, r.protein) &&
        allows(f.carb, r.carb) &&
        allows(f.time, [timeOf(r.minutes)]) &&
        allows(f.source, [r.shared ? 'shared' : 'mine']),
    )
    .sort((a, b) =>
      sort === 'az' ? a.title.localeCompare(b.title) : sort === 'quickest' ? a.minutes - b.minutes : b.created - a.created,
    )
}

// Share links carry the whole recipe, so whatever comes out of one is untrusted.
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const count = (v: unknown) => (typeof v === 'number' && v > 0 ? Math.min(Math.round(v), 9999) : 0)
const oneOf = <T extends object>(options: T, v: unknown, fallback: keyof T) =>
  typeof v === 'string' && Object.hasOwn(options, v) ? (v as keyof T) : fallback
/** "No meat" and "No carbs" only make sense alone, and stand in for an empty choice. */
export const orNone = <K>(picked: K[], none: K) => (picked.some((k) => k !== none) ? picked.filter((k) => k !== none) : [none])
// Recipes and links from the first version hold a single string here.
const someOf = <T extends object>(options: T, v: unknown, none: keyof T) =>
  orNone([...new Set((Array.isArray(v) ? v : [v]).map((k) => oneOf(options, k, none)))], none)
const list = (v: unknown) => (Array.isArray(v) ? v.slice(0, 100) : [])

export function clean(raw: unknown): Recipe | null {
  if (typeof raw !== 'object' || !raw) return null
  const r = raw as Record<string, unknown>
  const id = text(r.id, 64)
  const title = text(r.title, 120)
  const categories = [...new Set(list(r.category))].filter((c): c is Category => typeof c === 'string' && Object.hasOwn(CATEGORIES, c))
  if (!title || !/^[\w-]+$/.test(id)) return null
  return {
    id,
    title,
    by: text(r.by, 60),
    shared: r.shared === true,
    category: categories.length ? categories : ['main'],
    protein: someOf(PROTEINS, r.protein, 'veggie'),
    carb: someOf(CARBS, r.carb, 'none'),
    picture: oneOf(PICTURES, r.picture, 'auto'),
    minutes: count(r.minutes),
    serves: count(r.serves),
    created: count(r.created) && (r.created as number),
    ingredients: list(r.ingredients).map((i) => text(i, 200)).filter(Boolean),
    steps: list(r.steps)
      .map((s) => ({
        phase: oneOf(PHASES, s?.phase, 'prep'),
        action: oneOf(ACTIONS, s?.action, 'mix'),
        text: text(s?.text, 600),
        minutes: count(s?.minutes),
      }))
      .filter((s) => s.text)
      .sort((a, b) => keys(PHASES).indexOf(a.phase) - keys(PHASES).indexOf(b.phase)),
  }
}

const pipe = (data: BlobPart, through: CompressionStream | DecompressionStream) =>
  new Response(new Blob([data]).stream().pipeThrough(through))

export async function encode(recipe: Recipe) {
  const json = JSON.stringify({ ...recipe, shared: undefined, created: undefined })
  const bytes = new Uint8Array(await pipe(json, new CompressionStream('deflate-raw')).arrayBuffer())
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
}

export async function decode(code: string): Promise<Recipe | null> {
  if (code.length > 60_000) return null
  try {
    const bytes = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
    const recipe = clean(await pipe(bytes, new DecompressionStream('deflate-raw')).json())
    return recipe && { ...recipe, shared: true, created: Date.now() }
  } catch {
    return null
  }
}

/** Reads an exported file: a list of recipes or a single one. */
export function parseFile(json: string): Recipe[] {
  try {
    const found = [JSON.parse(json)].flat().map(clean).filter((r) => r !== null)
    return [...new Map(found.map((r) => [r.id, r])).values()]
  } catch {
    return []
  }
}

/** Splits an import into new recipes and ones that differ from the copy already here. */
export function compare(mine: Recipe[], incoming: Recipe[]) {
  const known = new Map(mine.map((r) => [r.id, r]))
  return {
    fresh: incoming.filter((r) => !known.has(r.id)),
    changed: incoming.filter((r) => {
      const here = known.get(r.id)
      // Someone else's copy of my own recipe must not replace the original.
      return here && !(r.shared && !here.shared) && JSON.stringify(here) !== JSON.stringify(r)
    }),
  }
}
