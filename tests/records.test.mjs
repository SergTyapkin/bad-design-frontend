import assert from 'node:assert/strict'
import test from 'node:test'
import {
  RECORD_PREFIX, addRecord, durationParts, ensureMonthSeed, localDayKey, monthDurations, readRecords,
} from '../src/records.js'

function memoryStorage() {
  const entries = new Map()
  return {
    get length() { return entries.size },
    key: (index) => [...entries.keys()][index],
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  }
}

test('one first-day clue survives date changes and month boundaries', () => {
  const storage = memoryStorage()
  const leapDay = new Date(2028, 1, 29, 23, 59)
  ensureMonthSeed(leapDay, storage)
  ensureMonthSeed(new Date(2028, 1, 1), storage)
  ensureMonthSeed(new Date(2028, 2, 1), storage)
  const records = readRecords(storage)
  assert.deepEqual(records.map((record) => record.day), ['2028-02-01', '2028-03-01'])
  const days = monthDurations(leapDay, records)
  assert.equal(days.length, 29)
  assert.equal(days[0], 19_620_000n)
  assert.equal(days[28], 0n)
})

test('signed endpoints and off-day intervals belong to the recording date', () => {
  const storage = memoryStorage()
  const today = new Date(2026, 11, 12, 0, 0)
  assert.equal(localDayKey(today), '2026-12-12')
  addRecord(today, -2000, 500, storage)
  addRecord(today, 86_399_000, 86_401_123, storage)
  addRecord(today, 0, 100, storage)
  assert.throws(() => addRecord(today, -100, -200, storage), RangeError)
  const days = monthDurations(today, readRecords(storage))
  assert.equal(days[11], 4723n)
  assert.equal(days[12], 0n)
  assert.equal(days[10], 0n)
  assert.deepEqual(durationParts(days[11]).map((part) => part.value), [0n, 0n, 4n, 723n])
})

test('independent writes survive a malformed record and preserve integer precision', () => {
  const storage = memoryStorage()
  const today = new Date(2026, 11, 12)
  addRecord(today, 0, Number.MAX_SAFE_INTEGER, storage)
  addRecord(today, 0, 12, storage)
  storage.setItem(RECORD_PREFIX + 'broken', '{')
  storage.setItem('another-app', '{}')
  const records = readRecords(storage)
  assert.equal(records.length, 2)
  assert.equal(monthDurations(today, records)[11], 9_007_199_254_741_003n)
})
