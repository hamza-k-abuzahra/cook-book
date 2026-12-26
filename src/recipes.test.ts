import assert from 'node:assert/strict'
import { test } from 'node:test'
import { browse, clean, compare, decode, encode, NO_FILTERS, parseFile } from './recipes.ts'
import { SEEDS } from './seeds.ts'

test('a share link round-trips the recipe, including non-Latin text', async () => {
  const mine = { ...SEEDS[0], title: 'كبسة & "rice" 🍋', shared: false }
  const code = await encode(mine)
  assert.match(code, /^[\w-]+$/)
  const got = await decode(code)
  assert.equal(got?.shared, true)
  assert.deepEqual({ ...got, shared: false, created: 0 }, { ...mine, created: 0 })
})

test('broken or hostile links are rejected or cleaned', async () => {
  assert.equal(await decode('not-a-recipe'), null)
  assert.equal(await decode('%%%'), null)
  assert.equal(clean({ id: '../x', title: 'a' }), null)
  assert.equal(clean({ id: 'a', title: ' ' }), null)
  const r = clean({ id: 'a', title: 'a', protein: 'toString', minutes: 'x', ingredients: [1, 'salt'], steps: [null, { text: 'go', action: '<b>' }] })
  assert.deepEqual(r?.protein, ['veggie'])
  assert.equal(r?.minutes, 0)
  assert.deepEqual(r?.ingredients, ['salt'])
  assert.deepEqual(r?.steps, [{ phase: 'prep', action: 'mix', text: 'go', minutes: 0 }])
})

test('filters combine across questions and widen within one', () => {
  const titles = (f: object, sort: 'az' | 'quickest' | 'newest' = 'az') => browse(SEEDS, { ...NO_FILTERS, ...f }, sort)
  assert.equal(titles({}).length, SEEDS.length)
  assert.ok(titles({ protein: ['beef', 'fish'] }).every((r) => r.protein.some((p) => ['beef', 'fish'].includes(p))))
  assert.ok(titles({ protein: ['beef'], carb: ['pasta'] }).every((r) => r.protein.includes('beef') && r.carb.includes('pasta')))
  assert.ok(titles({ time: ['quick'] }).every((r) => r.minutes <= 30))
  const mins = titles({}, 'quickest').map((r) => r.minutes)
  assert.deepEqual(mins, mins.toSorted((a, b) => a - b))
})

test('sample recipes survive cleaning unchanged', () => {
  for (const s of SEEDS) assert.deepEqual(clean(s), s)
})

test('several meats and carbs, and recipes saved before that was possible', () => {
  const make = (protein: unknown, carb: unknown) => clean({ id: 'a', title: 'a', protein, carb })!
  assert.deepEqual([make('beef', 'rice').protein, make('beef', 'rice').carb], [['beef'], ['rice']])
  assert.deepEqual(make(['duck', 'crab', 'duck', 'nope'], []).protein, ['duck', 'crab'])
  assert.deepEqual(make(['veggie', 'beef'], []).protein, ['beef'])
  assert.deepEqual(make([], []).carb, ['none'])
  const both = make(['beef', 'shrimp'], ['rice', 'corn'])
  assert.equal(browse([both], { ...NO_FILTERS, protein: ['shrimp'], carb: ['corn', 'bread'] }, 'az').length, 1)
  assert.equal(browse([both], { ...NO_FILTERS, protein: ['shrimp'], carb: ['bread'] }, 'az').length, 0)
})

test('categories: tabs filter by any of them, and older recipes count as main course', () => {
  assert.deepEqual(clean({ id: 'a', title: 'a' })!.category, ['main'])
  assert.deepEqual(clean({ id: 'a', title: 'a', category: ['drink', 'nope', 7, 'snack', 'drink'] })!.category, ['drink', 'snack'])
  const ids = browse(SEEDS, { ...NO_FILTERS, category: ['breakfast'] }, 'az').map((r) => r.id)
  assert.deepEqual(ids, ['pancakes', 'foul', 'shakshuka'])
  assert.equal(new Set(SEEDS.map((r) => r.id)).size, SEEDS.length)
})

test('import finds new and changed recipes and never overwrites my own with a shared copy', () => {
  assert.deepEqual(parseFile(JSON.stringify(SEEDS)), SEEDS)
  assert.equal(parseFile(JSON.stringify(SEEDS[0])).length, 1)
  assert.equal(parseFile(JSON.stringify([SEEDS[0], SEEDS[0], { junk: 1 }, null])).length, 1)
  assert.deepEqual(parseFile('not json'), [])
  const [mine, other] = SEEDS
  assert.deepEqual(compare(SEEDS, SEEDS), { fresh: [], changed: [] })
  assert.deepEqual(compare([mine], [mine, other]).fresh, [other])
  assert.equal(compare([mine], [{ ...mine, title: 'x' }]).changed.length, 1)
  assert.equal(compare([mine], [{ ...mine, title: 'x', shared: true }]).changed.length, 0)
})

test('a chosen picture is kept, anything unknown falls back to automatic', () => {
  const picture = (p?: unknown) => clean({ id: 'a', title: 'a', picture: p })!.picture
  assert.deepEqual([picture('pancakes'), picture('duck'), picture('slice'), picture()], ['pancakes', 'duck', 'auto', 'auto'])
})
