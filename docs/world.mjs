import * as T from './lib/three.js'
import { tier } from './districts.mjs'
const tau = Math.PI * 2
const palette = ['#43ecff', '#fb2878', '#719bff', '#ff55db', '#ffc073', '#36ece1']
const v = (x, y, z) => new T.Vector3(x, y, z)
const mix = (a, b, r) => a + (b - a) * r
const clamp = (x) => Math.max(0, Math.min(1, x))
const ease = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
function canvasMap(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
function skin(k, side) {
  return canvasMap(128, 512, (ctx, w, h) => {
    const ink = palette[k % palette.length]
    ctx.fillStyle = side ? '#100e30' : '#171f46'
    ctx.fillRect(0, 0, w, h)
    const fog = ctx.createLinearGradient(0, 0, w, 0)
    fog.addColorStop(0, ink + '48')
    fog.addColorStop(0.5, '#07062088')
    fog.addColorStop(1, '#44309c55')
    ctx.fillStyle = fog
    ctx.fillRect(0, 0, w, h)
    for (let j = 0; j < 32; j++) {
      for (let i = 0; i < 8; i++) {
        const n = (i * 17 + j * 23 + k * 53 + i * j * 7) % 31
        ctx.fillStyle =
          n < 7 ? '#2a2050' : n < 17 ? ink + '38' : n < 26 ? ink : n < 29 ? '#ffe4a8' : '#d9faff'
        ctx.fillRect(5 + i * 15, 4 + j * 16, 11, 7)
      }
      ctx.fillStyle = '#090823'
      ctx.fillRect(2, j * 16 + 13, 124, 2)
    }
    ctx.fillStyle = ink
    ctx.fillRect(0, 0, 3, h)
    ctx.fillRect(w - 3, 0, 3, h)
  })
}
function signMap(k) {
  return canvasMap(96, 320, (c, w, h) => {
    const color = palette[k % 6]
    c.fillStyle = '#090321'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = color
    c.lineWidth = 6
    c.strokeRect(6, 6, w - 12, h - 12)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 54px sans-serif'
    c.shadowColor = color
    c.shadowBlur = 10
    c.fillStyle = '#fff'
    const text = ['東京', '電気', '夜空', '未来', 'ネオン', '星空'][k % 6]
    Array.from(text).forEach((ch, j) => c.fillText(ch, 48, 160 + 72 * (j - (text.length - 1) / 2)))
    c.fillStyle = color
    c.fillRect(22, 23, 52, 6)
    c.fillRect(22, 291, 52, 6)
  })
}
function landingMap() {
  return canvasMap(192, 192, (c, w, h) => {
    c.fillStyle = '#151837'
    c.fillRect(0, 0, w, h)
    c.translate(w / 2, h / 2)
    c.strokeStyle = '#94f9ff'
    c.lineWidth = 6
    c.shadowColor = '#27caff'
    c.shadowBlur = 9
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.arc(0, 0, 62, 0.16, tau / 4 - 0.16)
      c.stroke()
      c.rotate(tau / 4)
    }
    c.shadowColor = '#ff7145'
    c.strokeStyle = '#ffb883'
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.moveTo(48, 81)
      c.lineTo(81, 81)
      c.lineTo(81, 48)
      c.stroke()
      c.rotate(tau / 4)
    }
  })
}
function logoMap() {
  return canvasMap(192, 192, (c, w, h) => {
    c.translate(w / 2, h / 2)
    c.fillStyle = '#081333'
    c.beginPath()
    c.arc(0, 0, 91, 0, tau)
    c.fill()
    c.lineWidth = 7
    c.strokeStyle = '#ffdd8b'
    c.stroke()
    c.scale(0.79, 0.79)
    c.strokeStyle = 'white'
    c.lineWidth = 9
    for (let i = 0; i < 3; i++) {
      c.stroke(new Path2D(document.getElementById('petal').getAttribute('d')))
      c.rotate(tau / 3)
    }
    c.beginPath()
    c.arc(0, 0, 18, 0, tau)
    c.stroke()
  })
}

export function makeWorld(scene, days, stats) {
  const batches = new Map(),
    box = new T.BoxGeometry(1, 1, 1),
    plane = new T.PlaneGeometry(1, 1)
  const mats = new Map()
  function material(key) {
    if (typeof key !== 'string') return key
    if (!mats.has(key)) mats.set(key, new T.MeshBasicMaterial({ color: key }))
    return mats.get(key)
  }
  function item(x, y, z, w, h, d, color, lot = null, geom = box, turn = 0, pitch = 0) {
    const mat = material(color)
    const key = geom.id + ':' + mat.id
    if (!batches.has(key)) batches.set(key, { geom, mat, parts: [] })
    batches
      .get(key)
      .parts.push({
        x,
        y,
        z,
        w,
        h,
        d,
        lot,
        q: new T.Quaternion().setFromEuler(new T.Euler(pitch, turn, 0)),
      })
  }
  const texmap = (map) =>
    new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.33, side: T.DoubleSide })
  const signs = palette.map((_, i) => texmap(signMap(i)))
  const landing = texmap(landingMap())
  const crown = new T.Sprite(
    new T.SpriteMaterial({ map: logoMap(), transparent: true, depthTest: true }),
  )
  scene.add(crown)
  const roofs = [],
    lots = [],
    hit = new T.InstancedMesh(box, material('#000000'), days.length)
  const windowMaterials = palette.map((_, i) => {
    const tx = skin(i, false)
    tx.wrapT = T.RepeatWrapping
    return new T.MeshBasicMaterial({ map: tx })
  })
  const facades = new Map()
  function windows(index, floors) {
    const key = index + ':' + floors
    if (!facades.has(key)) {
      const tex = windowMaterials[index].map.clone()
      tex.repeat.y = floors / 32
      tex.needsUpdate = true
      facades.set(key, new T.MeshBasicMaterial({ map: tex }))
    }
    return facades.get(key)
  }
  const blank = '#110e29',
    deck = '#171430',
    asphalt = '#070920'
  item(0, -0.25, 0, 39.2, 0.46, 21.3, asphalt)
  for (let i = 0; i < 28; i++) item((i - 13.5) * 1.4, 0, 0, 0.029, 0.014, 20.65, '#634689')
  for (let i = 0; i < 15; i++)
    item(0, 0.006, (i - 7) * 1.4, 37.8, 0.012, 0.027, i % 7 === 0 ? '#697fcb' : '#453383')
  for (const z of [-10.6, 10.6]) item(0, -0.16, z, 39.4, 0.075, 0.06, '#fc3889')
  for (const x of [-19.55, 19.55]) item(x, -0.16, 0, 0.06, 0.075, 21.2, '#37eaff')
  for (let i = 0; i < days.length; i++) {
    const { date, count } = days[i],
      kind = tier(count)
    const week = Math.floor(i / 7)
    const x = ((week % 27) - 13) * 1.4,
      z = ((i % 7) - 6.5 + (week < 27 ? 0 : 7)) * 1.4
    const ci = (Math.imul(i + 137, 7919) >>> 4) % 6,
      c = palette[ci]
    const h = count > 0 ? 0.48 + 0.52 * Math.sqrt(count) : 0.04
    const b = { ...days[i], kind, x, z, h, ci, i, rise: 0, top: 0 }
    lots.push(b)
    item(x, 0.035, z, 1.19, 0.065, 1.17, count ? deck : blank)
    if (!count) continue
    const w = kind >= 5 ? 1.07 : 0.91 + (i % 4) * 0.04
    item(x, 0.085, z, w + 0.08, 0.13, w + 0.08, '#241942', b)
    item(x, 0.09 + h / 2, z, w, h, w, windows(ci, count), b)
    item(x, h + 0.1, z, w + 0.03, 0.061, w + 0.03, c, b)
    item(x, h + 0.145, z, w - 0.025, 0.046, w - 0.025, deck, b)
    if (kind === 1) {
      item(x, h * 0.74, z + w * 0.5, 0.98, 0.13, 0.32, c, b)
      item(x, h * 0.38, z + w * 0.5, 0.55, h * 0.45, 0.03, '#ffca8c', b)
    } else if (kind === 2) {
      for (let j = 0.3; j < h; j += 0.46) item(x, j, z, w + 0.09, 0.065, w + 0.09, '#453e75', b)
    } else if (kind === 3) {
      for (let j = -1; j <= 1; j++) item(x + j * 0.36, h * 0.5, z, 0.028, h, w + 0.022, '#9daae2', b)
    }
    if (kind >= 3) {
      if (kind !== 5) item(x, h + 0.27, z, 0.49, 0.22, 0.54, '#462454', b)
      const high = Math.min(h * 0.81, 2.4)
      item(x - 0.19, h * 0.77, z + w * 0.5 + 0.025, high * 0.31, high, 1, signs[ci], b, plane)
      item(
        x + w * 0.5 + 0.02,
        h * 0.68,
        z,
        high * 0.29,
        high,
        1,
        signs[(ci + 2) % 6],
        b,
        plane,
        Math.PI / 2,
      )
    }
    if (kind === 4 || kind >= 6) {
      for (const s of [-1, 1]) {
        item(x + s * 0.37, h + 0.28, z, 0.13, 0.59, 0.4, deck, b)
        item(x + s * 0.37, h + 0.6, z, 0.11, 0.13, 0.41, c, b)
        item(x + s * 0.37, h + 0.65, z, 0.022, 0.83, 0.021, '#ff7db9', b)
      }
    }
    if (kind === 5) {
      item(x, h + 0.22, z, 0.93, 0.11, 0.93, '#0a0d32', b)
      item(x, h + 0.29, z, 1.1, 0.035, 1.1, c, b)
      item(x, h + 0.31, z, 1.06, 1.06, 1, landing, b, plane, 0, -Math.PI / 2)
    }
    if (kind >= 6) {
      for (const s of [-1, 1]) item(x + s * w * 0.5, h * 0.5, z, 0.05, h, w + 0.035, c, b)
      item(x, h + 0.76, z, 0.15, 1.3, 0.15, '#cc74ff', b)
      item(x, h + 1.45, z, 0.16, 0.16, 0.16, '#dbffff', b)
    }
    if (kind === 7) item(x, h + 4, z, 0.06, 7, 0.06, '#e6ffff', b)
    if (count > 35) roofs.push(b)
  }
  const high = lots.find((b) => b.date === stats.peak.date)
  const pos = v(0, 0, 0),
    size = v(0, 0, 0),
    matrix = new T.Matrix4(),
    q = new T.Quaternion()
  const meshes = []
  for (const batch of batches.values()) {
    const mesh = new T.InstancedMesh(batch.geom, batch.mat, batch.parts.length)
    mesh.frustumCulled = false
    scene.add(mesh)
    meshes.push({ ...batch, mesh })
  }
  hit.frustumCulled = false
  function build(t) {
    for (const b of lots) {
      const time = (t - (10.5 * b.i) / days.length) / 2.95
      b.rise = ease(time)
      b.top = 0.09 + b.h * b.rise
      const height = Math.max(0.09, b.top)
      hit.setMatrixAt(
        b.i,
        matrix.compose(pos.set(b.x, height / 2, b.z), q, size.set(1.19, height, 1.19)),
      )
    }
    hit.boundingSphere = null
    for (const { mesh, parts } of meshes) {
      parts.forEach(({ x, y, z, w, h, d, lot, q }, i) => {
        const lift = lot ? lot.rise : 1
        const scale = lift === 0 ? 0.00001 : 1
        mesh.setMatrixAt(
          i,
          matrix.compose(
            pos.set(x, y * lift, z),
            q,
            size.set(w * scale, h * Math.max(0.00001, lift), d * scale),
          ),
        )
      })
      mesh.instanceMatrix.needsUpdate = true
    }
    crown.visible = high.count > 0 && high.rise > 0.98
    crown.position.set(high.x, high.top + 2.1, high.z)
    crown.scale.set(1.3, 1.3, 1.3)
  }
  build(0)
  return { lots, hit, high, roofs, build }
}
