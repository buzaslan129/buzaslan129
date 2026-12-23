import { readFileSync, writeFileSync } from 'node:fs'
import { publicCalendar } from './calendar.mjs'
import { metropolis } from './neon.mjs'
import { tier } from './docs/districts.mjs'

const calendar = await publicCalendar()
const scene = metropolis(calendar)
const last = calendar.at(-1).date
const yearNumber = last.slice(0, 4)
const total = calendar.reduce((sum, day) => sum + day.count, 0)
const lastDay = new Date(last)
  .toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  })
  .toUpperCase()
const label =
  'Tokyo Eclipse · 01 JAN – ' +
  lastDay +
  ' ' +
  yearNumber +
  ' · ' +
  total +
  ' contributions · one floor per contribution'
function backdrop(name, className) {
  const data = readFileSync(new URL(name, import.meta.url)).toString('base64')
  return '<image class="' + className + '" width="1400" height="314" preserveAspectRatio="none" href="data:image/webp;base64,' + data + '"/>'
}
const f = (n) => Number(n.toFixed(3))
const { sin, cos, exp, abs } = Math
const seq = (n, cb) => Array.from({ length: n }, (_, i) => cb(i)).join('')
const group = (inner, attrs = '') => '<g ' + attrs + '>' + inner + '</g>'
const move = (x, y, s, art) => group(art, 'transform="translate(' + x + ' ' + y + ') scale(' + s + ')"')
const tag = (name, d) => '<' + name + ' ' + d + '/>'
const curve = (d, a = '') => tag('path', 'd="' + d + '" ' + a)
const rect = (x, y, w, h, fill) =>
  tag('rect', 'x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"')

function caption(x, w, text) {
  return (
    '<text x="' +
    x +
    '" y="198" fill="#edfaff" font-family="Consolas, monospace" font-size="21" textLength="' +
    w +
    '" lengthAdjust="spacingAndGlyphs">' +
    text +
    '</text>'
  )
}
function title() {
  const year =
    yearNumber === '2026'
      ? '<use href="#year"/>'
      : '<text x="70" y="158" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="143" textLength="334" lengthAdjust="spacingAndGlyphs">' +
        yearNumber +
        '</text>'
  const digits = group(
    move(-3, 1, 1, group(year, 'fill="#22dbff"')) +
      move(3, 3, 1, g(year, 'split', 'fill="#ff2798"')) +
      group(year, 'fill="url(#type)"'),
    'transform="skewX(-8)"',
  )
  const kanji =
    'M1 4H25M13 0V26M4 8H22V17H4ZM4 12.5H22M2 25L13 17L24 25M13 32V36M1 36H25M5 40H21V48H5ZM13 48V57H9M7 51L2 56M19 51L24 56'
  const plaque = move(
    405,
    54,
    1.65,
    aura(19, 30, 34, 65, 'magenta', 0.46) +
      tag(
        'rect',
        'x="-2" y="-1" width="36" height="63" rx="3" stroke="#ff488f" fill="#320e32" stroke-width="1.4"',
      ) +
      move(3, 3, 1, stroke(kanji, '#ff70a7', 2.35, 'stroke-linejoin="round"')),
  )
  const info =
    caption(55, 187, '01 JAN – ' + lastDay) +
    caption(278, 184, total.toLocaleString('en-US') + ' FLOORS')
  return (
    group(digits + plaque, 'transform="translate(3 0) scale(.953 1)"') +
    tag('rect', 'x="46" y="173" width="425" height="35" rx="3" fill="#0e0c27" opacity=".69"') +
    info +
    group(rect(260, 182, 2, 17, ice), 'class="beacon"')
  )
}
const css =
  // The profile's <picture> decides motion at page level. Some SVG image contexts
  // report reduced motion even when their host page has animations enabled.
  '.poster,#still:target .orbit,#still:target .air{display:none}#still:target .poster{display:inline}#still:target *{animation:none}' +
  '.stars,.beacon,.water,.lights{animation:blink 3s infinite ease-in-out alternate}.beacon{animation-duration:1s}.s1,.l1,.w1{animation-delay:-1.2s}.s2,.l2,.w2{animation-delay:-2.5s}.l3{animation-delay:-3.2s}.l4{animation-delay:-4s}.l5{animation-delay:-5s}' +
  '.rise{animation:up 2.9s cubic-bezier(.35,.01,.18,1) var(--delay) both}.mist{animation:drift 6s ease-in-out infinite alternate}.train{animation:slide 12s linear -2.82s infinite}.water{opacity:.28;animation-name:water}.cars{animation:traffic 3s linear infinite}.c1,.c3{animation-direction:reverse}.c2,.c3{animation-delay:-1.4s}.split{animation:glitch 6s infinite}' +
  '@keyframes blink{from{opacity:.27}to{opacity:1}}@keyframes water{from{opacity:.11}to{opacity:.32;transform:translateX(7px)}}' +
  '@keyframes up{from{opacity:0;transform:translateY(var(--height))}18%{opacity:1}to{transform:translateY(0)}}' +
  '@keyframes drift{to{transform:translateX(-95px)}}@keyframes slide{0%{transform:translateX(-400px)}60%,100%{transform:translateX(1450px)}}@keyframes traffic{to{stroke-dashoffset:-271}}' +
  '@keyframes glitch{0%,45%,48%,100%{transform:translateX(0)}46%{transform:translateX(5px)}47%{transform:translateX(-7px)}}'

function main() {
  const art = backdrop('orbit.webp', 'orbit') + backdrop('orbit-still.webp', 'poster')
  const layer =
    sky() +
    skyline() +
    tower() +
    aura(761, 279, 600, 97, 'purple', 0.46) +
    g(aura(622, 218, 189, 75, 'horizon', 0.35), 'stars s1') +
    express() +
    coast() +
    city() +
    scene.overlay() +
    title()
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="440" viewBox="0 0 1400 440" id="still" role="img"><title>' +
    label +
    '</title><style>' +
    css +
    scene.css +
    '</style>' +
    defs +
    '\n' +
    group(
      art + scene.glow,
      'transform="translate(633 117) scale(' + scene.scale + ') translate(-633 -117)"',
    ) +
    '\n' +
    layer +
    '</svg>\n'
  writeFileSync(process.argv[2] || 'tokyo.svg', svg)
  console.log(
    last +
      ' · ' +
      calendar.length +
      ' days · ' +
      calendar.filter((d) => d.count > 0).length +
      ' buildings · ' +
      total +
      ' floors',
  )
}

function coast() {
  let b = rect(0, 311, 1400, 130, 'url(#harbour)')
  for (let i = 0; i < 18; i++) {
    const x = sc(0, 1400),
      t = pick([pink, '#923cff', '#828bff', ice, scarlet])
    let strokes = ''
    for (let k = 0; k < 46; k++)
      strokes += 'M' + sc(x - 16, x + 16) + ' ' + sc(320, 440) + 'h' + sc(2, 21)
    b += g(stroke(strokes, t, 1), 'water w' + (i % 3))
  }
  const slab = 'M18 320L1257 238 1388 343 149 425Z'
  b +=
    pathInk('M18 320V328L149 435 1388 353V343Z', '#0b1228') +
    stroke('M149 430L1388 348', '#6a53f2', 1.8) +
    pathInk(slab, '#17173b')
  let lines = ''
  for (let i = 0; i < 54; i++) lines += 'M' + f(18 + i * 23.38) + ' ' + f(320 - i * 1.6) + 'l126 105'
  for (let i = 0; i < 8; i++) lines += 'M' + f(18 + i * 18) + ' ' + f(320 + i * 15) + 'l1239 -84.8'
  b += stroke(lines, '#4c367a', 1.05)
  b += stroke('M18 320L149 425 1388 343', 'url(#neon)', 2.4)
  for (let i = 0; i < 4; i++) {
    b += stroke(
      'M' + (148 + 300 * i) + ' ' + (428 - 20 * i) + 'l292 -19',
      i % 2 ? ice : '#ff2592',
      2.5,
      'class="cars c' + i + '" stroke-dasharray="18 160 6 11 3 73"',
    )
  }
  return b
}

// A fixed projection keeps yesterday's buildings unchanged when a new record arrives.
// The top of the skyline is compressed in perspective, never the number of floors.
function height(n, x, y) {
  if (!n) return 0
  const height = 12 + 9.5 * Math.sqrt(n)
  const limit = y - (x < 465 ? 235 : x < 690 ? 211 : 27)
  const bend = limit * 0.77
  return height < bend
    ? height
    : bend + (limit - bend) * (1 - Math.exp(-(height - bend) / (limit - bend)))
}

function city() {
  let lots = []
  for (let i = 0; i < calendar.length; i++) {
    const day = i % 7,
      week = Math.floor(i / 7),
      { date, count: v } = calendar[i]
    seed = Math.imul(2654435761, Number(date.replaceAll('-', ''))) >>> 0
    const x = f(19.5 + week * 24.3 + day * 18.7),
      y = f(320 - week * 1.6 + day * 15)
    const h = f(height(v, x, y))
    const tint = pick([ice, ice, scarlet, pink, pink, '#7982ff', lemon, '#b183ff'])
    const hot = [scarlet, pink, lemon].includes(tint)
    const side = hot ? '#280f38' : '#0e1534'
    const face = pick(['#112956', '#1b1954', '#17194b', '#13233e', '#32204b', '#1c1440'])
    const top = pick(['#51559a', '#3c4675', '#485296', '#424a8c', '#30548b'])
    const plot = 'M0 0l22 -1.4 16.6 13.35 -22 1.45Z'
    let body = pathInk(plot, v ? '#1b1c52' : '#0b1225')
    if (v) {
      let wall = pathInk('M0 0L16.6 13.4V' + f(13.4 - h) + 'L0 -' + h + 'Z', side)
      wall += pathInk('M16.6 13.4l22 -1.45v-' + h + 'l-22 1.45Z', face)

      // One window strip per floor, projected onto each visible face.
      const style = sc(0, 4)
      const facade = style % 2 ? tint : pick(['#3fc6ff', '#95a6ff', '#ff8afd'])
      const shade = pick(['#9071ee', '#3958b2', '#2664a8', '#884670'])
      const flicker = pick([tint, '#bdfaff', '#ffd598'])
      const strips = ['', '', '']
      for (let floor = 0; floor < v; floor++) {
        const lit = (floor + i) % 5 === 0
        const band = lit ? 2 : style % 2 || floor % 4 === 0 ? 1 : 0
        strips[band] += 'M0 ' + (-floor - 0.5) + 'h18'
      }
      const floors =
        stroke(strips[0], facade, 0.55) +
        stroke(strips[1], facade, 0.54, 'stroke-dasharray="2.8 1.7"') +
        stroke(strips[2], flicker, 0.68, 'class="lights l' + (i % 6) + '" stroke-dasharray="3 1.5"')
      const step = f((h - 3) / v)
      wall += group(floors, 'transform="matrix(1 -.066 0 ' + step + ' 18.6 11.8)" opacity=".88"')
      wall += group(
        stroke(
          seq(v, (j) => 'M0 ' + (-j - 0.5) + 'h13'),
          shade,
          0.41,
          'stroke-dasharray="2.5 2"',
        ),
        'transform="matrix(1 .807 0 ' + step + ' 1.8 0)"',
      )
      if (h > 37) {
        const frontEdge = f(-h + 13.4)
        wall += rect(16.6, frontEdge, 1.1, h, tint)
        if (style === 1 || style === 3) wall += rect(36, f(frontEdge - 1), 1, h, tint)
        if (h > 68 || rnd() < 0.33) {
          const ht = Math.min(57, f(h * 0.67)),
            t = f(15 - h),
            c = pick([scarlet, '#1867ff', '#ea1bba', '#0db4d6'])
          const glyphs = [
            'M2 1h6v6H2zM5 1v6',
            'M2 2h6M5 0v8M2 7l6 -5M2 2l6 5',
            'M2 1h6M1 4h8M5 4v2L3 8',
            'M1 2h8M7 0L4 8',
            'M2 1l6 6M8 1L2 7',
          ]
          let text =
            rect(0, 0, 10, ht, c) +
            seq(Math.floor((ht - 4) / 10), (j) =>
              move(0, 3 + j * 10, 1, stroke(pick(glyphs), '#fff4ed', 1.3)),
            )
          wall += aura(9, t + ht * 0.5, 20, ht, hot ? 'magenta' : 'cyan', 0.56)
          wall += group(text, 'transform="matrix(.85 .68 0 1 3 ' + f(t - 11) + ')"')
        }
      }
      let roof = pathInk(plot, top) + stroke('M0 0l16.6 13.4 22 -1.45', tint, h > 40 ? 1.85 : 0.93)
      if (h > 30)
        roof += pathInk('M8 2l11 -1 9 7 -11 1Z', '#17234b') + stroke('M9 2l8 6 11 -.6', tint, 0.92)
      if (h > 61 && tier(v) !== 5) {
        const ht = sc(9, 21)
        roof +=
          rect(17, -ht, 1.8, ht + 5, '#8896ea') +
          g(
            aura(18, -ht, 10, 10, 'magenta', 0.96) + circle(18, -ht, 1.9, '#ff7198'),
            'beacon l' + (i % 6),
          )
      }
      if (h > 79) roof += aura(22, 10, 23, 12, hot ? 'magenta' : 'cyan', 0.5)
      let block = wall + move(0, -h, 1, roof) + scene.building(i, h, x, y, tint)
      const lift = f(h + (date === scene.peak.date ? 58 : v >= 301 ? 30 : v > 30 ? 22 : 1))
      body += group(
        g(
          block,
          'rise',
          'style="--height:' + lift + 'px;--delay:' + f(scene.delays[i]) + 's"',
        ),
        'clip-path="url(#lot)"',
      )
    }
    lots.push({
      x,
      y,
      body: group(move(x, y, 1, body), 'data-day="' + date + '" data-floors="' + v + '"'),
    })
  }
  return group(
    lots
      .sort((a, b) => a.y - b.y)
      .map((l) => l.body)
      .join('\n'),
    'transform="translate(18 320) scale(.962 1) translate(-18 -320)"',
  )
}
let seed = 7129
const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
const r = (a, b) => a + (b - a) * rnd(),
  pick = (arr) => arr[Math.floor(arr.length * rnd())]
const sc = (a, b) => Math.round(r(a, b))
const g = (art, cl, extra = '') => group(art, 'class="' + cl + '" ' + extra)
const pathInk = (d, fill) => curve(d, 'fill="' + fill + '"')
const stroke = (d, ink, w = 1, att = '') =>
  curve(d, 'stroke="' + ink + '" fill="none" stroke-width="' + w + '" ' + att)
const circle = (x, y, rad, c) =>
  tag('circle', 'cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + c + '"')
function tint(id, c) {
  return (
    '<radialGradient id="' +
    id +
    '"><stop stop-color="' +
    c +
    '"/><stop offset="1" stop-color="' +
    c +
    '" stop-opacity="0"/></radialGradient>'
  )
}
const aura = (x, y, w, h, c, o) =>
  tag(
    'ellipse',
    'cx="' +
      x +
      '" cy="' +
      y +
      '" rx="' +
      w +
      '" ry="' +
      h +
      '" opacity="' +
      o +
      '" fill="url(#' +
      c +
      ')"',
  )
const ice = '#4dfcff',
  lemon = '#ffdd76',
  scarlet = '#ff165e',
  pink = '#ff43da',
  purple = '#a57cff'
const defs =
  '<defs><g id="year"><path d="M623.05 0L26.37 0C33.2 -58.92 53.96 -114.34 88.62 -166.26 123.29 -218.18 188.31 -279.46 283.69 -350.1 341.96 -393.39 379.23 -426.27 395.51 -448.73 411.78 -471.19 419.92 -492.51 419.92 -512.7 419.92 -534.51 411.87 -553.14 395.75 -568.6 379.64 -584.07 359.38 -591.8 334.96 -591.8 309.57 -591.8 288.82 -583.82 272.71 -567.87 256.59 -551.92 245.77 -523.76 240.23 -483.4L41.02 -499.51C48.83 -555.5 63.15 -599.2 83.98 -630.62 104.82 -662.03 134.2 -686.12 172.12 -702.88 210.04 -719.65 262.53 -728.03 329.59 -728.03 399.58 -728.03 454.02 -720.05 492.92 -704.1 531.82 -688.15 562.42 -663.66 584.72 -630.62 607.01 -597.57 618.16 -560.55 618.16 -519.53 618.16 -475.91 605.39 -434.24 579.83 -394.53 554.28 -354.82 507.81 -311.2 440.43 -263.67 400.39 -236 373.62 -216.63 360.11 -205.57 346.6 -194.5 330.73 -180.01 312.5 -162.11L623.05 -162.11zM654.01 -360.84C654.01 -496.91 678.5 -592.12 727.49 -646.48 776.49 -700.85 851.11 -728.03 951.37 -728.03 999.55 -728.03 1039.1 -722.09 1070.02 -710.21 1100.95 -698.32 1126.18 -682.86 1145.71 -663.82 1165.24 -644.78 1180.62 -624.76 1191.85 -603.76 1203.08 -582.76 1212.11 -558.27 1218.95 -530.27 1232.3 -476.89 1238.97 -421.22 1238.97 -363.28 1238.97 -233.4 1217 -138.35 1173.05 -78.13 1129.11 -17.9 1053.42 12.21 946 12.21 885.78 12.21 837.11 2.6 800 -16.6 762.89 -35.81 732.46 -63.96 708.7 -101.07 691.44 -127.44 678.01 -163.49 668.41 -209.23 658.81 -254.96 654.01 -305.5 654.01 -360.84z M851.27 -360.35C851.27 -269.21 859.33 -206.95 875.44 -173.58 891.56 -140.22 914.91 -123.54 945.51 -123.54 965.69 -123.54 983.19 -130.62 998 -144.78 1012.81 -158.94 1023.72 -181.32 1030.72 -211.91 1037.72 -242.51 1041.21 -290.2 1041.21 -354.98 1041.21 -450.03 1033.16 -513.92 1017.04 -546.63 1000.93 -579.35 976.76 -595.7 944.54 -595.7 911.66 -595.7 887.89 -579.02 873.25 -545.65 858.6 -512.29 851.27 -450.52 851.27 -360.35zM1849.03 0L1252.35 0C1259.19 -58.92 1279.94 -114.34 1314.61 -166.26 1349.28 -218.18 1414.3 -279.46 1509.68 -350.1 1567.94 -393.39 1605.22 -426.27 1621.49 -448.73 1637.77 -471.19 1645.91 -492.51 1645.91 -512.7 1645.91 -534.51 1637.85 -553.14 1621.74 -568.6 1605.62 -584.07 1585.36 -591.8 1560.95 -591.8 1535.55 -591.8 1514.8 -583.82 1498.69 -567.87 1482.58 -551.92 1471.75 -523.76 1466.22 -483.4L1267 -499.51C1274.81 -555.5 1289.14 -599.2 1309.97 -630.62 1330.8 -662.03 1360.18 -686.12 1398.1 -702.88 1436.03 -719.65 1488.52 -728.03 1555.57 -728.03 1625.56 -728.03 1680 -720.05 1718.9 -704.1 1757.8 -688.15 1788.4 -663.66 1810.7 -630.62 1833 -597.57 1844.15 -560.55 1844.15 -519.53 1844.15 -475.91 1831.37 -434.24 1805.82 -394.53 1780.26 -354.82 1733.8 -311.2 1666.41 -263.67 1626.38 -236 1599.6 -216.63 1586.09 -205.57 1572.58 -194.5 1556.71 -180.01 1538.48 -162.11L1849.03 -162.11zM2455.68 -554.69L2257.92 -530.27C2252.71 -557.94 2244.01 -577.47 2231.8 -588.87 2219.59 -600.26 2204.54 -605.96 2186.63 -605.96 2154.41 -605.96 2129.34 -589.68 2111.44 -557.13 2098.42 -533.69 2088.81 -483.56 2082.63 -406.74 2106.39 -430.83 2130.81 -448.65 2155.87 -460.21 2180.94 -471.76 2209.91 -477.54 2242.79 -477.54 2306.59 -477.54 2360.54 -454.75 2404.65 -409.18 2448.76 -363.61 2470.81 -305.83 2470.81 -235.84 2470.81 -188.64 2459.66 -145.51 2437.37 -106.45 2415.07 -67.38 2384.14 -37.84 2344.59 -17.82 2305.04 2.2 2255.48 12.21 2195.91 12.21 2124.3 12.21 2066.84 -9.54E-07 2023.55 -24.41 1980.25 -48.83 1945.67 -87.81 1919.79 -141.36 1893.91 -194.91 1880.97 -265.79 1880.97 -354 1880.97 -483.24 1908.15 -577.88 1962.51 -637.94 2016.87 -698 2092.23 -728.03 2188.59 -728.03 2245.55 -728.03 2290.56 -721.44 2323.6 -708.25 2356.64 -695.07 2384.06 -675.78 2405.87 -650.39 2427.68 -625 2444.28 -593.1 2455.68 -554.69z M2089.46 -235.84C2089.46 -197.1 2099.23 -166.75 2118.76 -144.78 2138.29 -122.8 2162.22 -111.82 2190.54 -111.82 2216.58 -111.82 2238.39 -121.74 2255.97 -141.6 2273.55 -161.46 2282.34 -191.08 2282.34 -230.47 2282.34 -270.83 2273.22 -301.6 2254.99 -322.75 2236.76 -343.91 2214.14 -354.49 2187.12 -354.49 2159.45 -354.49 2136.26 -344.24 2117.54 -323.73 2098.82 -303.22 2089.46 -273.93 2089.46 -235.84z" transform="translate(66.4 157.28) scale(0.136636 0.140496)" /></g>' +
  '<linearGradient id="type" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".7" stop-color="#f3faff"/><stop offset="1" stop-color="#adccff"/></linearGradient>' +
  '<linearGradient id="harbour" x2="0" y2="1"><stop stop-color="#271745"/><stop offset="1" stop-color="#040a21"/></linearGradient>' +
  '<linearGradient id="neon" x2="1" y2="0"><stop stop-color="#15ebff"/><stop offset=".5" stop-color="#9958ff"/><stop offset="1" stop-color="#ff35b3"/></linearGradient>' +
  tint('fog', '#b7d4ff') +
  tint('magenta', '#ff0b87') +
  tint('cyan', '#00bcff') +
  tint('horizon', '#ff3487') +
  tint('purple', '#a442ff') +
  '<clipPath id="lot" clipPathUnits="userSpaceOnUse"><path d="M-4 -310H44V13L17 15L0 1H-4Z"/></clipPath>' +
  '</defs>'

function sky() {
  let b = ''
  for (let j = 0; j < 3; j++)
    b += g(
      seq(84, () => {
        const x = sc(0, 1400),
          y = sc(0, 189),
          size = f(r(0.26, 1.28)),
          color = pick(['#ffc5ee', '#fff', '#7bc9ff'])
        return Math.hypot(x - 633, y - 117) > 123 ? circle(x, y, size, color) : ''
      }),
      'stars s' + j,
    )
  let mist = ''
  for (let i = 0; i < 35; i++) {
    const x = sc(0, 1430),
      y = sc(74, 206),
      d = sc(25, 180),
      color = pick(['#40174d', '#7b2762', '#ff8197'])
    if (x > 778 || x + d + 50 < 490)
      mist += pathInk('M' + x + ' ' + y + 'l' + d + ' -3 -16 3 47 1 -113 2 -5 -1Z', color)
  }
  b += g(mist, 'mist', 'opacity=".085"')
  for (let j = 0; j < 2; j++) {
    let line = 'M0 291'
    for (let x = 0; x <= 1440; x += 17) {
      line +=
        'L' +
        x +
        ' ' +
        f(
          218 +
            j * 16 +
            sin(x * 0.015) * 11 +
            cos(0.044 * x) * 4 -
            r(1, 8) -
            28 * exp(-sq((x - 538) / 93)),
        )
    }
    b += pathInk(line + 'V350H0Z', j ? '#5a2560' : '#882f69')
  }
  return b
}
const sq = (x) => x * x

function skyline() {
  let backdrop = ''
  for (let layer = 0; layer < 3; layer++) {
    let x = -12,
      mass = '',
      windows = ['', '', '', ''],
      roofs = ''
    const color = ['#652259', '#371a50', '#131438'][layer]
    while (x < 1400) {
      let width = sc(8 + layer * 4, 23 + layer * 9)
      let lim = x < 455 ? 42 : x < 725 ? 66 : 132
      let y = 251 + layer * 18 - sc(19, lim) - sc(1, 21)
      let roof = rnd()
      if (x > 840 && roof < 0.19) y -= sc(32, 85)
      if (x < 467) y = Math.max(211, y)
      if (x >= 467 && x < 697) y = Math.max(190, y)
      if (abs(x - 778) < 65) y = Math.max(217, y)
      const d = x + width
      mass += 'M' + x + ' 343V' + y + 'h' + width + 'V343Z'
      if (roof < 0.44) {
        mass += 'M' + (x + width * 0.25) + ' ' + y + 'v-8h' + Math.floor(width * 0.52) + 'v8Z'
        let tip = y - sc(12, 34)
        roofs += rect(x + width * 0.5, tip, 1, y - tip, color)
        if (rnd() < 0.55) roofs += g(circle(x + width * 0.5, tip, 1.35, '#ff4473'), 'beacon')
      }
      const lit = sc(0, 3)
      if (layer !== 0 && roof < 0.17)
        roofs += rect(x + 1, y + 2, width - 2, 1, pick([ice, pink, '#f46e92']))
      if (layer === 2 && roof > 0.76)
        roofs += rect(d - 4, y + 1, 2, sc(11, 58), pick([pink, '#c259ff', '#ff4352', '#31cfff']))
      for (let i = x + 3; i < d - 1; i += 4)
        for (let j = y + 5; j < Math.min(320, y + 100); j += 5)
          if (rnd() < 0.36) windows[lit] += 'M' + i + ' ' + j + 'h2'
      x = d + sc(0, 3)
    }
    backdrop +=
      pathInk(mass, color) +
      group(
        windows.map((s, i) => stroke(s, [ice, '#f282e0', '#ffc272', '#798dff'][i], 1.7)).join(''),
        'opacity="' + (0.24 + layer * 0.14) + '"',
      ) +
      roofs
  }
  return backdrop
}
function tower() {
  const X = 782,
    w = (h) => f(1.5 + h * 0.022 + 0.0012 * sq(Math.max(0, h - 84)))
  let a = aura(0, 138, 82, 182, 'magenta', 0.72)
  let posts = '',
    brace = ''
  for (let h = 50; h < 258; h += 13) {
    let j = h + 13
    for (const dir of [-1, 1]) {
      posts += 'M' + dir * w(h) + ' ' + h + 'L' + dir * w(j) + ' ' + j
      brace += 'M' + dir * w(h) + ' ' + h + 'L' + -dir * w(j) + ' ' + j + 'H' + dir * w(j)
    }
  }
  a += stroke(posts, '#7f1547', 5) + stroke(brace, '#fa325e', 1.7) + stroke(posts, '#ffb17e', 2.5)
  a += rect(-1.6, 9, 3.2, 53, '#ff305f') + seq(6, (i) => rect(-1.6, 13 + i * 8, 3.2, 4, '#fff4c1'))
  for (const [y, w, h] of [
    [56, 11, 6],
    [93, 17, 10],
    [148, 37, 15],
    [169, 30, 4],
  ]) {
    a +=
      rect(-w / 2, y, w, h, '#5e183f') +
      rect(-w / 2, y, w, 2.4, '#fff3cc') +
      rect(-w / 2, y + h - 2, w, 2, '#ff4868')
    if (h > 7)
      a += stroke(
        'M-' + (w / 2 - 2) + ' ' + (y + 5) + 'h' + (w - 4),
        '#ffb058',
        3,
        'stroke-dasharray="2 2"',
      )
  }
  a += g(aura(0, 8, 18, 18, 'magenta', 1) + circle(0, 8, 2.2, '#fff5d7'), 'beacon')
  return move(X, 6, 1, a)
}
function express() {
  let deck =
    rect(0, 264, 1400, 10, '#0e1037') +
    rect(0, 265, 1400, 1.5, '#ae67ff') +
    rect(0, 272, 1400, 1, '#00deff')
  deck += seq(28, (i) => rect(i * 53, 274, 8, 57, '#091336'))
  const train = seq(6, (i) =>
    move(
      i * 65,
      0,
      1,
      pathInk('M0 264v-10h55l9 8v2Z', '#a7a8ef') +
        rect(0, 256, 55, 5, '#17163c') +
        stroke('M3 258h52', ice, 3, 'stroke-dasharray="6 3"') +
        rect(0, 262, 64, 1, scarlet),
    ),
  )
  return g(train + aura(391, 260, 31, 7, 'cyan', 0.88), 'train') + deck
}

main()
