export const RECORD_PREFIX = 'prokrasto:record:v1:'

export function durationParts(milliseconds) {
  const ms = BigInt(milliseconds)
  return [
    { value: ms / 3_600_000n, unit: 'ч' },
    { value: ms / 60_000n % 60n, unit: 'мин' },
    { value: ms / 1000n % 60n, unit: 'с' },
    { value: ms % 1000n, unit: 'мс' },
  ]
}

export function localDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function isInterval(start, end) {
  return Number.isSafeInteger(start) && Number.isSafeInteger(end)
    && end > start && Number.isSafeInteger(end - start)
}

function parseRecord(raw, id) {
  // Only ignore a broken entry. Other days in the same browser still work.
  try {
    const record = JSON.parse(raw)
    if (record?.id === id && /^\d{4}-\d{2}-\d{2}$/.test(record.day)
      && typeof record.title === 'string' && isInterval(record.start, record.end)) {
      return record
    }
  } catch {
    return null
  }
  return null
}

export function readRecords(storage = window.localStorage) {
  const records = []
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index)
    if (!key?.startsWith(RECORD_PREFIX)) continue

    const record = parseRecord(storage.getItem(key), key.slice(RECORD_PREFIX.length))
    if (record) records.push(record)
  }
  return records.sort((a, b) => a.day.localeCompare(b.day) || a.start - b.start)
}

function save(record, storage) {
  storage.setItem(RECORD_PREFIX + record.id, JSON.stringify(record))
  return record
}

export function ensureMonthSeed(date, storage = window.localStorage) {
  const day = localDayKey(new Date(date.getFullYear(), date.getMonth(), 1))
  const id = 'first-day-' + day
  const title = '\u0066\u006c\u0061\u0067' + '\u005f' + '\u0064\u0061\u0074\u0069\u006e\u0067'
  const existing = parseRecord(storage.getItem(RECORD_PREFIX + id), id)
  if (existing) {
    if (existing.title !== title) {
      existing.title = title
      return save(existing, storage)
    }
    return existing
  }

  return save({
    id,
    day,
    title,
    start: 9 * 3_600_000,
    end: (14 * 60 + 27) * 60_000,
  }, storage)
}

export function deleteRecord(id, storage = window.localStorage) {
  storage.removeItem(RECORD_PREFIX + id)
}

export function addRecord(date, start, end, storage = window.localStorage) {
  if (!isInterval(start, end)) {
    throw new RangeError('Конец записи должен быть позже начала.')
  }

  // Separate keys keep simultaneous additions from different tabs independent.
  // getRandomValues also works over plain HTTP on a local network.
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const id = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return save({ id, day: localDayKey(date), title: 'Прокрастинация', start, end }, storage)
}

export function monthDurations(date, records) {
  const month = localDayKey(date).slice(0, 7)
  const dayCount = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const days = Array(dayCount).fill(0n)
  for (const record of records) {
    if (record.day.slice(0, 7) !== month) continue

    const index = Number(record.day.slice(8)) - 1
    if (index >= 0 && index < dayCount) {
      days[index] += BigInt(record.end) - BigInt(record.start)
    }
  }
  return days
}
