import { tier, conditions } from './docs/districts.mjs'

const mod = (n, d) => ((n % d) + d) % d
const n = (a) => +a.toFixed(2)
const draw = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')
const logo =
  'M-20 -16L-30 -22Q-36 -25 -36 -32V-65Q-36 -72 -30 -75L-6 -89Q0 -92 6 -89L30 -75Q36 -72 36 -65V-32Q36 -25 30 -22L20 -16M0 -24V-34'
export function metropolis(days) {
  const { weather, peak, power, traffic: flow, record } = conditions(days)
  const energy = []
  function building(i, h, x, y, tint) {
    const { date, count } = days[i]
    const kind = tier(count)
    let trim = '',
      crown = ''
    if (kind === 1) {
      trim =
        '<path d="M17 ' +
        n(11 - h) +
        'l22 -1 -2 5 -22 1Z" fill="' +
        tint +
        '"/><path d="M18 ' +
        n(13 - h) +
        'l18 -1" stroke="#fff" stroke-dasharray="2 3" stroke-width="3"/>'
    } else if (kind === 2) {
      for (let dy = 10; dy < h - 5; dy += 12)
        trim +=
          '<path d="M15 ' +
          n(13 - dy) +
          'l24 -1.5" stroke="#090c31" stroke-width="2.6"/><path d="M15 ' +
          n(12 - dy) +
          'l24 -1.5" stroke="' +
          tint +
          '"/>'
    } else if (kind === 3) {
      trim =
        '<path d="M20 11v-' +
        n(h - 2) +
        'M29 10v-' +
        n(h - 2) +
        '" stroke="#97baff" stroke-width="1.5" opacity=".72"/>'
      crown = '<path d="M9 4V-3L26 -4V6L16 9Z" fill="#242246" stroke="' + tint + '"/>'
    } else if (kind === 4) {
      crown =
        '<path d="M5 2L9 -15 23 -18 32 5 17 10Z" fill="#241b4e" stroke="' +
        tint +
        '" stroke-width="1.6"/><path d="M18 6L17 -18" stroke="#ffdfec" stroke-width="2"/>'
    } else if (kind === 5) {
      // Raised landing deck, projected along the same two axes as the roof.
      crown =
        '<path d="M1 -4L17.6 9.4 37.6 8V12L17.6 13.4 1 0Z" fill="#0a0d32"/>' +
        '<path d="M1 -4L21 -5.3 37.6 8 17.6 9.4Z" fill="#151837" stroke="' + tint + '"/>' +
        '<path d="M4 -1.6L15 7.2M21 9.2L34 8.3" stroke="#d4faff" stroke-width="1.2"/>' +
        '<g transform="matrix(1 -.066 .78 .63 19.3 2)" fill="none">' +
        '<circle r="7" stroke="#94f9ff" stroke-width="1.45" stroke-dasharray="8 3"/>' +
        '<path d="M-9 -6V-9H-6M6 -9H9V-6M9 6V9H6M-6 9H-9V6" stroke="#ffad78" stroke-width="1.8"/></g>'
    } else if (kind >= 6) {
      crown =
        '<path d="M0 0L6 -28 16 -11 25 -28 38 12 17 14Z" fill="#2d1752" stroke="' +
        tint +
        '" stroke-width="1.6"/><path d="M6 -27L17 12 25 -26" fill="none" stroke="#fff"/>'
      trim =
        '<path d="M1 0V-' + n(h) + 'M38 11V' + n(11 - h) + '" stroke="' + tint + '" stroke-width="2.5"/>'
    }
    if (date === peak.date) {
      const offset = kind >= 6 ? -39 : -23
      crown +=
        '<g transform="translate(16 ' +
        offset +
        ')"><circle r="17" fill="#0b1032" stroke="#ffcc67" stroke-width="2"/><g transform="scale(.15)" stroke="#fff4cd" stroke-width="9" fill="none">' +
        draw(3, (k) => '<path d="' + logo + '" transform="rotate(' + 120 * k + ')"/>') +
        '<circle r="18"/></g></g>'
    }
    if (kind === 7 || date === peak.date || date === days.at(-1).date) {
      const from = n(18 + (x - 18 + 16) * 0.962),
        start = n(y - h - (date === peak.date ? (kind >= 6 ? 56 : 40) : 20))
      const d =
        'M' +
        from +
        ' ' +
        start +
        'Q' +
        n((from + 633) / 2) +
        ' ' +
        n(Math.max(6, start - 148)) +
        ' 634 112'
      energy.push(
        '<path d="' +
          d +
          '" stroke="' +
          (kind === 7 ? '#ffe5a3' : tint) +
          '" opacity=".65" stroke-width="' +
          (kind === 7 ? 2.8 : 1.35) +
          '" fill="none" stroke-linecap="round" stroke-dasharray="1 28 4 51" class="stream" style="--wait:' +
          n((10.5 * i) / days.length + 2.4) +
          's"/>',
      )
    }
    return trim + '<g transform="translate(0 ' + n(-h) + ')">' + crown + '</g>'
  }
  function atmosphere() {
    const light =
      weather === 'storm'
        ? '<path class="flash" d="M850 -1L831 38 846 35 797 102 823 44 813 46Z" fill="#bfeaff"/>'
        : ''
    const rain =
      weather === 'rain' || weather === 'storm'
        ? '<g class="rain" stroke="#96ddff" opacity=".36">' +
          draw(
            185,
            (i) => '<path d="M' + ((i * 313) % 1530) + ' ' + (((i * 137) % 630) - 178) + 'l-4 14"/>',
          ) +
          '</g>'
        : ''
    const fog =
      weather === 'mist'
        ? '<g class="mist">' +
          draw(
            5,
            (i) =>
              '<ellipse cx="' +
              i * 355 +
              '" cy="' +
              (222 + mod(i * 111, 59)) +
              '" rx="380" ry="64" opacity=".34" fill="url(#fog)"/>',
          ) +
          '</g>'
        : ''
    const meteor =
      weather === 'meteor'
        ? '<g class="meteor" stroke="#c1fafa">' +
          draw(
            8,
            (i) => '<path d="M' + (332 + i * 157) + ' ' + (((i * 131) % 186) - 140) + 'l-40 26"/>',
          ) +
          '</g>'
        : ''
    const boom =
      weather === 'fireworks'
        ? draw(
            4,
            (j) =>
              '<g transform="translate(' +
              (110 + 360 * j) +
              ' ' +
              (74 + (j % 2) * 53) +
              ')"><g class="fire" style="animation-delay:-' +
              j +
              's">' +
              draw(
                20,
                (i) =>
                  '<path transform="rotate(' +
                  i * 18 +
                  ')" d="M0 29v12" stroke="' +
                  (i % 2 ? '#fff691' : '#6affff') +
                  '" stroke-width="2"/>',
              ) +
              '</g></g>',
          )
        : ''
    return light + rain + fog + meteor + boom
  }
  const car =
    '<path d="M-32 1L3 0V2Z" fill="#ff468a" opacity=".72"/>' +
    '<path d="M0 -1L6 -1 10 -4H17L22 -1 26 0 24 2H2Z" fill="#090c29" stroke="#988eca" stroke-width=".7"/>' +
    '<path d="M9 -1.6L11 -3H16L19 -1.6ZM21 0L31 0 21 1.6Z" fill="#98faff"/>' +
    '<path d="M0 0H5" stroke="#ff6899" stroke-width="1.6"/>'
  const css =
    '@media(prefers-reduced-motion:no-preference){.stream{animation:flux ' +
    n(4 - power * 2.7) +
    's infinite linear var(--wait),ignite .55s ease-out var(--wait) both}.rain{animation:shower .82s infinite linear}.flash{animation:flare 9s infinite}.meteor{animation:burn 6s infinite}.fire{animation:festival 3.7s infinite}.air{animation:flight var(--speed) linear var(--offset) infinite both}.record{animation:flare 12s infinite}.disk{animation:breathe 6s infinite alternate}}' +
    '@keyframes ignite{from{opacity:0}to{opacity:.65}}@keyframes flux{from{stroke-dashoffset:84}to{stroke-dashoffset:0}}@keyframes shower{to{transform:translate(-44px,154px)}}@keyframes burn{0%{opacity:0}10%{opacity:.8}31%,100%{transform:translate(-263px,176px);opacity:0}}@keyframes flare{0%,64%,70%,100%{opacity:0}66%{opacity:.67}}@keyframes festival{0%{transform:scale(0)}48%,100%{transform:scale(1.5);opacity:0}}@keyframes flight{from{transform:translate(-50px,176px)}to{transform:translate(1450px,14px)}}@keyframes breathe{from{opacity:.05}to{opacity:' +
    n(0.12 + power * 0.37) +
    '}}'
  const glow =
    '<ellipse cx="633" cy="112" rx="186" ry="110" fill="url(#magenta)" class="disk" opacity=".08"/>'
  const fleet = draw(2 + Math.round(flow * 10), (i) => {
    const speed = 7 + (i % 6),
      delay = n(i * 0.85)
    return (
      '<g transform="translate(0 ' +
      (((i * 43) % 131) - 39) +
      ')"><g class="air" style="--speed:' +
      speed +
      's;--offset:' +
      delay +
      's">' +
      '<g transform="scale(' + (0.54 + (i % 3) * 0.18).toFixed(2) + ')">' + car + '</g>' +
      '</g></g>'
    )
  })
  const overlay = () =>
    energy.join('') +
    atmosphere() +
    fleet +
    (record ? '<rect width="1400" height="440" fill="#eb89ff" opacity="0" class="record"/>' : '')
  return { building, overlay, css, glow, peak, scale: 1 + power * 0.058 }
}
