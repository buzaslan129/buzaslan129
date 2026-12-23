import * as T from './lib/three.js'
const $ = (id) => document.getElementById(id)
const tau = 2 * Math.PI
function haze(w, h, c) {
  let seed = 471
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  c.clearRect(0, 0, w, h)
  const y = h * 0.48
  for (let layer = 0; layer < 3; layer++) {
    let x = 0
    while (x < w) {
      const width = 5 + r() * 28,
        top = y + layer * 0.046 * h - h * (0.032 + r() * 0.114)
      c.fillStyle = ['#562054', '#281746', '#131036'][layer]
      c.fillRect(x, top, width, h * 0.28)
      c.fillRect(x + 4, top - 6, width * 0.5, 8)
      if (r() > 0.65) {
        c.fillRect(x + width / 2, top - 25, 1, 24)
        c.fillStyle = '#fe5685'
        c.fillRect(x + width / 2, top - 26, 1.4, 1.4)
      }
      for (let i = top + 3; i < y + 90; i += 5) {
        for (let j = x + 2; j < x + width - 2; j += 4) {
          if (r() > 0.77) {
            c.fillStyle = ['#59efffa1', '#ff458d8a', '#d0b7ff78'][Math.floor(r() * 3)]
            c.fillRect(j, i, 1.6, 2)
          }
        }
      }
      x += width + 1
    }
  }
}
export function atmosphere(stats, world) {
  const layer = $('effects'),
    c = layer.getContext('2d')
  const sky = $('orbit'),
    horizon = $('horizon')
  const names = {
    clear: 'Açık',
    rain: 'Yağmur',
    mist: 'Sis',
    meteor: 'Meteor',
    storm: 'Fırtına',
    fireworks: 'Havai fişek',
  }
  let key = stats.weather,
    w,
    h
  function resize() {
    w = layer.width = horizon.width = innerWidth
    h = layer.height = horizon.height = innerHeight
    haze(w, h, horizon.getContext('2d'))
  }
  resize()
  const label = () => {
    $('weather').querySelector('span').textContent = names[key]
  }
  label()
  $('weather').onclick = () => {
    const list = Object.keys(names)
    key = list[(list.indexOf(key) + 1) % list.length]
    label()
  }
  const vec = new T.Vector3()
  const roofs = world.roofs.filter((b) => b.count >= 300 || b === world.high)
  function tick(t, camera, space, reduce) {
    const zoom = 1 + space * 1.9 + stats.power * 0.24
    sky.style.transform = 'translateX(-45.2%) scale(' + zoom + ')'
    sky.style.filter = 'brightness(' + (1 + stats.power * 0.39) + ')'
    sky.style.top = space * 21 + (w < 670 ? 5 : 0) + '%'
    const cy = sky.getBoundingClientRect()
    const hx = cy.x + cy.width * 0.452,
      hy = cy.y + cy.height * 0.372
    c.clearRect(0, 0, w, h)
    if (reduce) return
    c.save()
    c.globalAlpha = 1 - space
    for (const b of roofs) {
      if (b.rise < 0.97) continue
      vec.set(b.x, b.top + 1.3, b.z).project(camera)
      if (vec.z > 1 || vec.z < 0 || Math.abs(vec.x) > 1.25) continue
      const x = (vec.x * 0.5 + 0.5) * w,
        y = (0.5 - vec.y * 0.5) * h
      const glow = c.createRadialGradient(x, y, 0, x, y, 17)
      glow.addColorStop(0, '#edfbff')
      glow.addColorStop(1, '#9d49ff00')
      c.fillStyle = glow
      c.fillRect(x - 17, y - 17, 34, 34)
      for (let j = 0; j < 15 + 30 * stats.power; j++) {
        const u = (t * (0.17 + 0.13 * stats.power) + b.i * 0.037 + j * 0.0618) % 1
        const px = x + (hx - x) * u + Math.sin(u * 5 + j) * 15 * (1 - u)
        const py = y + (hy - y) * u - Math.sin(u * Math.PI) * h * 0.17
        c.fillStyle = b.count >= 500 ? '#ffe19b' : '#f1c6ff'
        c.fillRect(px, py, 1.7, 1.7)
      }
    }
    if (key === 'rain' || key === 'storm') {
      c.strokeStyle = '#c3dfff63'
      c.lineWidth = 0.8
      c.beginPath()
      for (let j = 0; j < w * 0.38; j++) {
        const x = (w * 3 + j * 347.2 - ((t * 103) % w)) % w,
          y = (j * 192.41 + t * (520 + (j % 4) * 112)) % h
        c.moveTo(x, y)
        c.lineTo(x - 3, y + 12)
      }
      c.stroke()
      if (key === 'storm' && t % 10 < 0.62) {
        c.fillStyle = 'rgba(155,162,255,' + 0.22 * (1 - (t % 10) / 0.62) + ')'
        c.fillRect(0, 0, w, h)
      }
    } else if (key === 'mist') {
      for (let j = 0; j < 5; j++) {
        const x = ((t * 33 + j * w * 0.29) % (w * 1.4)) - w * 0.24
        const glow = c.createRadialGradient(x, h * 0.56, 1, x, h * 0.56, w * 0.36)
        glow.addColorStop(0, '#cccafc5c')
        glow.addColorStop(1, '#89dfff00')
        c.fillStyle = glow
        c.fillRect(0, 0, w, h)
      }
    } else if (key === 'meteor') {
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.26 + 0.34 * i) % 1
        const x = (0.17 + 0.19 * i - u * 0.45) * w,
          y = (u - 0.1) * h * 0.62
        const tail = c.createLinearGradient(x, y, x + 65, y - 35)
        tail.addColorStop(0, '#c7ffff')
        tail.addColorStop(1, '#ff96ed00')
        c.strokeStyle = tail
        c.lineWidth = 1.7
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(x + 65, y - 35)
        c.stroke()
      }
    } else if (key === 'fireworks') {
      for (let i = 0; i < 6; i++) {
        const u = (t * 0.31 + 0.17 * i) % 1
        c.globalAlpha = (1 - u) * (1 - space)
        for (let j = 0; j < 54; j++) {
          const a = (j * tau) / 54,
            r = 130 * Math.sqrt(u) * (1 - (j % 4) * 0.13)
          c.fillStyle = ['#8fffff', '#ffc18f', '#ff6ebd'][i % 3]
          c.fillRect(
            ((i + 0.5) * w) / 6 + r * Math.cos(a),
            h * (0.18 + 0.048 * (i % 3)) + r * Math.sin(a) + u * u * 50,
            2,
            2,
          )
        }
      }
    }
    if (stats.record && t % 12 < 1) {
      c.fillStyle = 'rgba(255,206,249,' + 0.21 * Math.sin((t % 12) * Math.PI) + ')'
      c.fillRect(0, 0, w, h)
    }
    c.restore()
  }
  return {
    resize,
    tick,
    get weather() {
      return key
    },
  }
}

export function installMusic() {
  let context,
    timer,
    step = 0
  const toggle = $('sound')
  toggle.onclick = async () => {
    if (context) {
      clearInterval(timer)
      await context.close()
      context = null
      toggle.setAttribute('aria-pressed', 'false')
      return
    }
    const ac = (context = new AudioContext())
    await ac.resume()
    const level = ac.createGain()
    level.gain.value = 0.15
    level.connect(ac.destination)
    const echo = ac.createDelay()
    echo.delayTime.value = 0.46
    const feedback = ac.createGain()
    feedback.gain.value = 0.29
    echo.connect(feedback)
    feedback.connect(echo)
    feedback.connect(level)
    function note(n, length, wave, amp) {
      const o = ac.createOscillator(),
        e = ac.createGain(),
        t = ac.currentTime
      o.type = wave
      o.frequency.value = 440 * 2 ** ((n - 69) / 12)
      e.gain.setValueAtTime(0, t)
      e.gain.linearRampToValueAtTime(amp, t + 0.044)
      e.gain.exponentialRampToValueAtTime(0.0001, t + length)
      o.connect(e)
      e.connect(level)
      e.connect(echo)
      o.start(t)
      o.stop(t + length)
    }
    const beat = () => {
      const root = [45, 41, 48, 43][Math.floor(step / 16) % 4]
      if (step % 4 === 0) note(root - 12, 1.4, 'triangle', 0.54)
      if (step % 16 === 0) for (const d of [0, 7, 14]) note(root + d, 4.5, 'sine', 0.23)
      note(root + [12, 19, 24, 26, 19, 24, 31, 26][step % 8], 0.92, 'triangle', 0.18)
      step++
    }
    beat()
    timer = setInterval(beat, 215)
    toggle.setAttribute('aria-pressed', 'true')
  }
}
