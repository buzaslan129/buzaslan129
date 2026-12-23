export const groups = [
  'Boş parsel',
  'Dükkân',
  'Neon apartman',
  'İş merkezi',
  'Gökdelen',
  'Heliportlu kule',
  'Mega kule',
  'Enerji kulesi',
]
export function tier(count) {
  return [1, 11, 31, 76, 151, 301, 500].filter((min) => count >= min).length
}
export function conditions(days) {
  const current = days.at(-1)
  const peak = days.reduce((best, d) => (d.count > best.count ? d : best))
  const date = current.date.slice(5)
  const festival = date === '12-31' || date === '01-01'
  const day = Date.parse(current.date) / 86400000
  const weather = festival ? 'fireworks' : ['clear', 'rain', 'mist', 'meteor', 'storm'][day % 5]
  const power = Math.min(1, Math.sqrt(current.count / Math.max(1, peak.count)))
  const weekly = days.map((_, i) =>
    days.slice(Math.max(0, i - 6), i + 1).reduce((n, d) => n + d.count, 0),
  )
  const traffic = weekly.at(-1) / Math.max(1, ...weekly)
  // Empty days keep their lots, but never pause the construction sequence.
  const buildings = days.filter((d) => d.count > 0).length
  const interval = Math.min(0.35, 10.5 / Math.max(1, buildings - 1))
  let order = 0
  const delays = days.map((d) => (d.count ? order++ * interval : 0))
  return { weather, peak, power, traffic, delays, record: current === peak && current.count > 0 }
}
