import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addMinute, digits, left, toggle, type Timer } from './timer.ts'

const five: Timer = { id: 'a', recipe: 'r', step: 0, label: 'Boil', total: 300_000, endsAt: 1_300_000, pausedLeft: null }

test('pausing holds the time left, resuming continues from it', () => {
  const paused = toggle(five, 1_100_000)
  assert.equal(left(paused, 9_999_999), 200_000)
  const resumed = toggle(paused, 2_000_000)
  assert.equal(left(resumed, 2_050_000), 150_000)
  assert.equal(left(resumed, 5_000_000), 0)
})

test('one more minute works while running, paused and finished', () => {
  assert.equal(left(addMinute(five, 1_000_000), 1_000_000), 360_000)
  assert.equal(addMinute(five, 1_000_000).total, 360_000)
  assert.equal(left(addMinute(toggle(five, 1_100_000), 1_200_000), 1_500_000), 260_000)
  const again = addMinute(five, 1_400_000)
  assert.deepEqual([left(again, 1_400_000), again.total], [60_000, 60_000])
})

test('digits', () => {
  assert.deepEqual([0, 900, 61_000, 3_600_000, 4_805_000].map(digits), ['0:00', '0:01', '1:01', '1:00:00', '1:20:05'])
})
