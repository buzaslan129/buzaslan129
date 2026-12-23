import * as T from './lib/three.js'
import { conditions, groups } from './districts.mjs'
import { year, initial } from './initial.mjs'
import { makeWorld } from './world.mjs'
import { transit } from './transit.mjs'
import { atmosphere, installMusic } from './atmosphere.mjs'
const $ = (id) => document.getElementById(id)
const raw = 'https://raw.githubusercontent.com/buzaslan129/buzaslan129/art/tokyo.svg'
const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
const date = (iso, short = false) =>
  new Date(iso).toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: short ? 'short' : 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
const number = (x) => x.toLocaleString('tr-TR')
async function load() {
  try {
    const res = await fetch(raw, {
      cache: 'no-cache',
      credentials: 'omit',
      signal: AbortSignal.timeout(4500),
    })
    if (!res.ok) throw Error('calendar unavailable')
    const text = await res.text()
    const days = Array.from(
      text.matchAll(/data-day="(\d{4}-\d{2}-\d{2})" data-floors="(\d+)"/g),
      (m) => ({ date: m[1], count: Number(m[2]) }),
    ).sort((a, b) => a.date.localeCompare(b.date))
    if (
      !days.length ||
      days.length > 366 ||
      days.some(
        (d, i) => Date.parse(d.date) !== Date.parse(days[0].date) + i * 86400000 || d.count > 100000,
      )
    )
      throw Error('calendar invalid')
    return { days, live: true }
  } catch {
    return {
      days: initial.map((count, i) => ({
        count,
        date: new Date(Date.UTC(year, 0, i + 1)).toISOString().slice(0, 10),
      })),
      live: false,
    }
  }
}
async function start() {
  const { days, live } = await load()
  const stats = conditions(days),
    end = days.at(-1).date
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const view = $('scene')
  $('floors').textContent = number(days.reduce((n, d) => n + d.count, 0))
  $('blocks').textContent = days.filter((d) => d.count).length
  $('peak').textContent = number(stats.peak.count)
  $('stamp').textContent = (live ? '' : 'Arşiv • ') + date(end, true)
  $('source').textContent = (live ? 'GitHub katkıları' : 'Çevrimdışı görünüm') + ' • ' + date(end)
  const renderer = new T.WebGLRenderer({
    canvas: view,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.06, 245)
  scene.fog = new T.FogExp2('#2a1950', 0.012)
  const world = makeWorld(scene, days, stats)
  const trains = transit(scene, stats.traffic)
  const weather = atmosphere(stats, world)
  installMusic()
  const cursor = new T.Vector2(),
    ray = new T.Raycaster()
  const focus = new T.Vector3(),
    center = new T.Vector3()
  const selector = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)),
    new T.LineBasicMaterial({ color: '#ffeda6', depthTest: false, transparent: true }),
  )
  selector.visible = false
  selector.renderOrder = 10
  scene.add(selector)
  let az = 0,
    el = 0.46,
    distance = 36,
    angle = 0,
    elevation = el,
    radius = distance,
    mode = 'explore',
    orbit = 0
  let selected = null,
    hover = null,
    buttons = new Map(),
    drag = false,
    lastPinch = 0
  const keys = new Set()
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65))
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    weather.resize()
  }
  function setMode(name) {
    mode = name
    for (const id of ['explore', 'train', 'space']) $(id).setAttribute('aria-pressed', id === name)
    $('hint').textContent =
      name === 'train'
        ? 'Trenden inmek için Serbest'
        : name === 'space'
          ? 'Şehre dönmek için Serbest'
          : 'Sürükle ve döndür · Bir bina seç'
    if (name !== 'explore') {
      unselect()
      hideTip()
    }
  }
  function reset() {
    setMode('explore')
    unselect()
    az = 0.27
    el = 0.355
    distance = innerWidth < 670 ? 46 : 37
    focus.set(innerWidth < 670 ? 7 : 1, innerWidth < 670 ? 6.4 : 5.15, 0)
  }
  function zoom(step) {
    setMode('explore')
    distance = clamp(distance * step, 1.5, 78)
  }
  function unselect() {
    selected = null
    $('info').hidden = true
    selector.visible = false
  }
  function choose(b) {
    if (!b) return
    setMode('explore')
    selected = b
    hideTip()
    $('tips').hidden = true
    $('info').hidden = false
    $('kind').textContent = groups[b.kind] + (b === world.high && b.count ? ' · Yılın rekoru' : '')
    $('date').textContent = date(b.date)
    $('amount').textContent = number(b.count) + ' katkı · ' + number(b.count) + ' kat'
    $('daily').href = 'https://github.com/buzaslan129?tab=overview&from=' + b.date + '&to=' + b.date
    $('back').disabled = !b.i
    $('next').disabled = b.i === days.length - 1
    focus.set(b.x, b.h * 0.54, b.z)
    distance = clamp(1.85 * b.h + 4, 6, 26)
    el = 0.31
    selector.visible = true
  }
  function adjacent(delta) {
    if (selected) choose(world.lots[selected.i + delta])
  }
  function at(e) {
    cursor.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2)
    ray.setFromCamera(cursor, camera)
    const pick = ray.intersectObject(world.hit, false)[0]
    return pick ? world.lots[pick.instanceId] : null
  }
  function hideTip() {
    hover = null
    $('tooltip').hidden = true
    view.style.cursor = 'grab'
  }
  function pan(dx, dz) {
    focus.x = clamp(focus.x + Math.cos(az) * dx + Math.sin(az) * dz, -20, 20)
    focus.z = clamp(focus.z - Math.sin(az) * dx + Math.cos(az) * dz, -11, 11)
    focus.y = clamp(focus.y, 0, 4)
  }
  $('back').onclick = () => adjacent(-1)
  $('next').onclick = () => adjacent(1)
  $('close').onclick = unselect
  $('record').onclick = () => choose(world.high)
  $('help').onclick = () => {
    $('tips').hidden = !$('tips').hidden
  }
  $('dismiss').onclick = () => {
    $('tips').hidden = true
  }
  $('in').onclick = () => zoom(0.74)
  $('out').onclick = () => zoom(1.35)
  $('reset').onclick = reset
  $('train').onclick = () => setMode('train')
  $('space').onclick = () => setMode('space')
  $('explore').onclick = reset
  view.onwheel = (e) => {
    e.preventDefault()
    zoom(Math.exp(clamp(e.deltaY, -200, 200) * 0.0012))
  }
  view.oncontextmenu = (e) => e.preventDefault()
  view.onpointerdown = (e) => {
    view.setPointerCapture(e.pointerId)
    buttons.set(e.pointerId, e)
    drag = buttons.size > 1
    lastPinch = 0
    hideTip()
    $('tips').hidden = true
  }
  view.onpointermove = (e) => {
    const prev = buttons.get(e.pointerId)
    if (!prev) {
      if (mode !== 'explore' || e.pointerType === 'touch') return
      hover = at(e)
      if (!hover) {
        hideTip()
        return
      }
      const tt = $('tooltip')
      tt.hidden = false
      view.style.cursor = 'pointer'
      tt.textContent = date(hover.date, true) + ' · ' + hover.count + ' kat'
      tt.style.left = clamp(e.clientX + 15, 4, innerWidth - tt.offsetWidth - 5) + 'px'
      tt.style.top = Math.max(3, e.clientY - 48) + 'px'
      return
    }
    const dx = e.clientX - prev.clientX,
      dy = e.clientY - prev.clientY
    if (!drag && Math.hypot(dx, dy) < 4) return
    drag = true
    buttons.set(e.pointerId, e)
    if (buttons.size === 2) {
      const [a, b] = buttons.values()
      const span = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
      if (lastPinch && span > 0) zoom(lastPinch / span)
      lastPinch = span
      return
    }
    if (mode === 'train') setMode('explore')
    if (e.buttons === 2 || e.shiftKey) pan(-dx * radius * 0.001, -dy * radius * 0.001)
    else {
      az -= dx * 0.006
      el = clamp(el + dy * 0.005, 0.035, 1.38)
    }
    view.style.cursor = 'grabbing'
  }
  view.onpointerup = (e) => {
    if (!drag && buttons.has(e.pointerId) && mode === 'explore') {
      const b = at(e)
      if (b) choose(b)
      else unselect()
    }
    buttons.delete(e.pointerId)
    view.style.cursor = 'grab'
  }
  view.onpointercancel = (e) => buttons.delete(e.pointerId)
  view.onpointerleave = hideTip
  window.onkeydown = (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'Escape') {
      unselect()
      $('tips').hidden = true
      setMode('explore')
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') adjacent(e.key === 'ArrowRight' ? 1 : -1)
    keys.add(e.code)
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onblur = () => {
    keys.clear()
    buttons.clear()
  }
  resize()
  reset()
  center.copy(focus)
  angle = az
  radius = distance
  elevation = el
  addEventListener('resize', resize)
  let elapsed = 0,
    last = performance.now(),
    built = false
  const cam = new T.Vector3(),
    aim = new T.Vector3()
  function tick(now) {
    const dt = Math.min(0.12, (now - last) / 1000)
    last = now
    if (document.hidden) return
    elapsed += dt
    const buildTime = reduce ? 20 : elapsed
    if (!built) {
      world.build(buildTime)
      built = buildTime > 13.5
    }
    const t = reduce && mode === 'explore' ? 0 : elapsed
    const u = trains.animate(t, Math.min(1, buildTime / 13))
    const speed = dt * Math.max(2, distance * 0.31)
    if (keys.has('KeyW')) pan(0, -speed)
    if (keys.has('KeyS')) pan(0, speed)
    if (keys.has('KeyA')) pan(-speed, 0)
    if (keys.has('KeyD')) pan(speed, 0)
    const ease = reduce ? 1 : 1 - Math.exp(-dt * 6)
    angle += (az - angle) * ease
    radius += (distance - radius) * ease
    elevation += (el - elevation) * ease
    center.lerp(focus, ease)
    orbit += ((mode === 'space' ? 1 : 0) - orbit) * (1 - Math.exp(-dt * 1.45))
    if (mode === 'train') {
      const pos = trains.track.getPointAt((u + 0.006) % 1),
        front = trains.track.getPointAt((u + 0.054) % 1)
      cam.set(pos.x, 2.27, pos.z)
      aim.set(front.x * 0.67, 2.4, front.z * 0.67)
    } else {
      const pitch = elevation * (1 - orbit) + 0.22 * orbit,
        dist = radius + orbit * 29
      cam
        .set(Math.sin(angle) * Math.cos(pitch), Math.sin(pitch), Math.cos(angle) * Math.cos(pitch))
        .multiplyScalar(dist)
        .add(center)
      aim.copy(center)
      aim.y += orbit * 12
    }
    camera.position.copy(cam)
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    if (selected) {
      selector.position.set(selected.x, selected.top / 2, selected.z)
      selector.scale.set(1.23, Math.max(0.12, selected.top) + 0.1, 1.23)
    }
    renderer.render(scene, camera)
    weather.tick(t, camera, orbit, reduce)
  }
  $('notice').hidden = true
  renderer.setAnimationLoop(tick)
}
start().catch((error) => {
  console.error(error)
  $('notice').textContent = '3B görünüm açılamadı. WebGL 2 destekli bir tarayıcıda tekrar dene.'
})
