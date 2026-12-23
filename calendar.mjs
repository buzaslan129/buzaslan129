import assert from 'node:assert/strict'

// Read exactly the totals a signed-out visitor can see. No tokens or project names.
export function parseCalendar(html, through) {
  const year = through.slice(0, 4)
  const first = Date.parse(year + '-01-01')
  const length = 1 + (Date.parse(through) - first) / 86400000
  assert(Number.isInteger(length) && length >= 1 && length <= 366)

  const counts = new Map()
  for (const [, id, n] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="(contribution-day-component-\d+-\d+)"[^>]*>\s*(No|\d[\d,]*) contributions?\b/g,
  )) {
    const value = n === 'No' ? 0 : Number(n.replaceAll(',', ''))
    assert(Number.isSafeInteger(value) && value >= 0 && value <= 100000)
    assert(!counts.has(id), 'Duplicate contribution tooltip')
    counts.set(id, value)
  }

  const days = new Map()
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="\d{4}-\d\d-\d\d"[^>]*>/g)) {
    const date = cell.match(/\bdata-date="([^"]+)"/)[1]
    if (!date.startsWith(year + '-') || date > through) continue
    const id = cell.match(/\bid="(contribution-day-component-\d+-\d+)"/)?.[1]
    assert(counts.has(id) && !days.has(date), 'Invalid contribution cell on ' + date)
    days.set(date, counts.get(id))
  }
  return Array.from({ length }, (_, i) => {
    const date = new Date(first + i * 86400000).toISOString().slice(0, 10)
    assert(days.has(date), 'Missing contribution date ' + date)
    return { date, count: days.get(date) }
  })
}

export async function publicCalendar() {
  const through = new Date().toISOString().slice(0, 10)
  const url = new URL('https://github.com/users/buzaslan129/contributions')
  url.searchParams.set('from', through.slice(0, 4) + '-01-01')
  url.searchParams.set('to', through)
  const response = await fetch(url, {
    headers: { 'Accept-Language': 'en-US', 'User-Agent': 'buzaslan129-profile' },
    signal: AbortSignal.timeout(30000),
    redirect: 'error',
  })
  assert(response.ok, 'GitHub calendar HTTP ' + response.status)
  return parseCalendar(await response.text(), through)
}
