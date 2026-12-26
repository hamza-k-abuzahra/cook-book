import { useSyncExternalStore } from 'react'
import { clean, type Recipe } from './recipes.ts'
import { SEEDS } from './seeds.ts'

const KEY = 'cooking-journey:recipes'

/** Samples saved before categories and pictures existed get theirs from the current sample. */
function sampleExtras(id: unknown) {
  const sample = SEEDS.find((s) => s.id === id)
  return sample && { category: sample.category, picture: sample.picture }
}

function load(): Recipe[] {
  const raw = localStorage.getItem(KEY)
  if (raw === null) return SEEDS
  try {
    const saved = JSON.parse(raw)
    if (Array.isArray(saved)) return saved.map((r) => clean({ ...sampleExtras(r?.id), ...r })).filter((r) => r !== null)
  } catch {
    // handled below
  }
  localStorage.setItem(`${KEY}:unreadable`, raw) // keep a copy, the next save overwrites KEY
  return []
}

const SAMPLES_KEY = 'cooking-journey:samples'

/** Samples 7 onwards came later. They join an existing cookbook once, so a deleted one stays deleted. */
function addLaterSamples() {
  if (localStorage.getItem(SAMPLES_KEY)) return
  try {
    const raw = localStorage.getItem(KEY)
    if (raw !== null) {
      const saved = JSON.parse(raw) as Partial<Recipe>[]
      const later = SEEDS.slice(6).filter((s) => !saved.some((r) => r.id === s.id))
      localStorage.setItem(KEY, JSON.stringify([...saved, ...later]))
    }
    localStorage.setItem(SAMPLES_KEY, 'added')
  } catch {
    // Unreadable or full storage: load() deals with it, and this tries again next time.
  }
}

addLaterSamples()
let recipes = load()
const listeners = new Set<() => void>()
const refresh = () => {
  recipes = load()
  listeners.forEach((l) => l())
}
addEventListener('storage', refresh)

export const useRecipes = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => recipes,
  )

/** Re-reads storage first so a second open tab is not overwritten. */
function write(change: (all: Recipe[]) => Recipe[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(change(load())))
  } catch {
    alert('This browser is out of storage space, so the change was not saved.')
    return false
  }
  refresh()
  return true
}

export const saveRecipes = (list: Recipe[]) =>
  write((all) => [...list, ...all.filter((x) => !list.some((r) => r.id === x.id))])
export const deleteRecipe = (id: string) => write((all) => all.filter((x) => x.id !== id))

export function download(data: Recipe | Recipe[], name: string) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  link.download = `${name}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
