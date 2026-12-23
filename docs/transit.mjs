import * as T from './lib/three.js'
const v = (x, y, z) => new T.Vector3(x, y, z)
const colors = ['#26f6ff', '#ff4595', '#a589ff', '#ffe6ad']
function box(parent, position, size, color) {
  const mesh = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color }))
  mesh.position.copy(position)
  parent.add(mesh)
  return mesh
}
function rail(scene) {
  const track = new T.CatmullRomCurve3(
    [
      [-16, 10.2],
      [0, 10.2],
      [16, 10.2],
      [19.3, 8.6],
      [19.3, 0],
      [19.3, -8.6],
      [16, -10.2],
      [0, -10.2],
      [-16, -10.2],
      [-19.3, -8.6],
      [-19.3, 0],
      [-19.3, 8.6],
    ].map(([x, z]) => v(x, 0.84, z)),
    true,
    'catmullrom',
    0.16,
  )
  for (const [y, r, color] of [
    [0, 0.135, '#423261'],
    [0.09, 0.061, '#80c9f4'],
  ]) {
    const mesh = new T.Mesh(
      new T.TubeGeometry(track, 224, r, 6, true),
      new T.MeshBasicMaterial({ color }),
    )
    mesh.position.y = y
    scene.add(mesh)
  }
  const pylons = new T.InstancedMesh(
    new T.BoxGeometry(0.17, 1, 0.17),
    new T.MeshBasicMaterial({ color: '#4a3d70' }),
    36,
  )
  for (let i = 0; i < 36; i++) {
    const point = track.getPointAt(i / 36)
    pylons.setMatrixAt(i, new T.Matrix4().makeTranslation(point.x, 0.32, point.z))
  }
  scene.add(pylons)
  const cars = Array.from({ length: 6 }, (_, i) => {
    const g = new T.Group()
    box(g, v(0, 0.38, 0), [0.43, 0.41, 1.34], '#afaeee')
    box(g, v(0, 0.41, 0), [0.45, 0.16, 1.21], '#102047')
    box(g, v(0, 0.26, 0), [0.45, 0.04, 1.31], '#fd3376')
    for (let k = 0; k < 5; k++) box(g, v(0, 0.41, (k - 2) * 0.246), [0.46, 0.11, 0.17], '#75fdff')
    if (i === 0) box(g, v(0, 0.33, 0.68), [0.36, 0.08, 0.08], '#fffec6')
    scene.add(g)
    return g
  })
  return {
    train(u) {
      cars.forEach((g, i) => {
        const f = (u - i * 0.012 + 1) % 1
        g.position.copy(track.getPointAt(f))
        g.lookAt(track.getPointAt((f + 0.002) % 1))
      })
    },
    track,
  }
}
function sea(scene) {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      clock: { value: 0 },
      screenHeight: { value: innerHeight * Math.min(devicePixelRatio, 1.65) },
    },
    vertexShader:
      'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: [
      'varying vec3 p; uniform float clock; uniform float screenHeight;',
      'void main(){',
      'float dist=max(abs(p.z)-10.,abs(p.x)-19.);',
      'float shore=mix(p.x,p.z,step(abs(p.z)-10.,abs(p.x)-19.));',
      'float ripple=sin(dist*26.-clock*1.7+sin(shore*1.7))*.21+sin(dist*63.+clock*2.)*.11;',
      'float u=shore+ripple;',
      'vec3 neon=mix(vec3(.15,.68,1.),vec3(.98,.04,.42),.5+.5*sin(u*1.85));',
      'float shine=pow(abs(sin(u*3.34)*sin(u*.72)),3.);',
      'float light=clamp(exp(-max(dist,0.)*.17)*(.1+.75*shine)*(.5+.48*sin(28.*dist+11.*ripple)),0.,1.);',
      'vec3 base=mix(vec3(.025,.025,.09),vec3(.12,.07,.22),smoothstep(0.,70.,dist));',
      'gl_FragColor=vec4(base+neon*light,1.-smoothstep(.46,.56,gl_FragCoord.y/screenHeight));}',
    ].join('\n'),
  })
  const floor = new T.Mesh(new T.PlaneGeometry(240, 240), material)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.5
  scene.add(floor)
  return material.uniforms
}
export function transit(scene, flow) {
  const { train, track } = rail(scene)
  const wave = sea(scene)
  const max = 12 + Math.round(78 * flow)
  const vehicles = new T.InstancedMesh(
    new T.BoxGeometry(0.1, 0.08, 0.27),
    new T.MeshBasicMaterial(),
    max,
  )
  const tail = new T.InstancedMesh(new T.BoxGeometry(0.07, 0.022, 0.32), new T.MeshBasicMaterial(), max)
  const matrix = new T.Matrix4()
  const direction = new T.Vector3()
  const angle = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.PI / 2)
  const color = new T.Color(),
    one = v(1, 1, 1),
    q = new T.Quaternion()
  for (let i = 0; i < max; i++) {
    vehicles.setColorAt(i, color.set(colors[i % 4]))
    tail.setColorAt(i, color.set(i % 2 ? '#ff2174' : '#28c6ff'))
  }
  vehicles.frustumCulled = tail.frustumCulled = false
  scene.add(vehicles, tail)
  const air = new T.Group()
  const hull = new T.Mesh(
    new T.CylinderGeometry(0.31, 0.31, 1.65, 16),
    new T.MeshBasicMaterial({ color: '#9232c4' }),
  )
  hull.rotation.z = Math.PI / 2
  air.add(hull)
  box(air, v(0, 0, 0.3), [1.35, 0.16, 0.065], '#ff88bb')
  box(air, v(-0.1, -0.33, 0), [0.59, 0.23, 0.2], '#552174')
  box(air, v(0.82, 0, 0), [0.19, 0.95, 0.07], '#fc4ba8')
  scene.add(air)
  function animate(t, progress) {
    wave.clock.value = t
    wave.screenHeight.value = innerHeight * Math.min(devicePixelRatio, 1.65)
    const u = (t / 36 + 0.04) % 1
    train(u)
    const count =
      (vehicles.count =
      tail.count =
        Math.min(max, Math.ceil(max * (0.09 + 0.91 * progress))))
    for (let i = 0; i < count; i++) {
      const d = i % 2 ? 1 : -1,
        speed = 1.3 + (i % 9) * 0.19
      const pos = ((((t * speed + i * 21.47) % 46) / 46) * 2 - 1) * d
      const airborne = i % 9 === 0
      const cross = i % 3 === 1
      if (cross) direction.set((((i * 11) % 28) - 13.5) * 1.4 + d * 0.064, 0.16, pos * 10)
      else
        direction.set(
          pos * 19,
          airborne ? 5 + (i % 7) * 0.89 : 0.16,
          (((i * 5) % 15) - 7) * 1.4 + d * 0.067,
        )
      vehicles.setMatrixAt(i, matrix.compose(direction, cross ? q : angle, one))
      direction[cross ? 'z' : 'x'] -= d * 0.25
      tail.setMatrixAt(i, matrix.compose(direction, cross ? q : angle, one))
    }
    vehicles.instanceMatrix.needsUpdate = tail.instanceMatrix.needsUpdate = true
    air.position.set(22 - ((t * 0.55 + 7) % 44), 10 + Math.sin(t / 3) * 0.23, -10)
    return u
  }
  return { animate, track, max }
}
