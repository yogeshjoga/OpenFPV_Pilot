// The arrow of every 3D scene: a thin flat line with a plain head and a light edge. It always faces the viewer and is drawn over the parts,
// so it reads like an arrow on paper. Straight or curved; sizes are in the units of the scene.

const VERTEX = `
attribute vec3 aDir;   // the way the line runs here
attribute float aHalf; // how far this corner lies beside the line
attribute vec2 aOut;   // how the light edge moves this corner: beside the line, along the line
uniform float uEdge;
void main() {
  vec4 at = modelViewMatrix * vec4(position, 1.0);
  vec3 along = normalize((modelViewMatrix * vec4(aDir, 0.0)).xyz);
  vec3 beside = cross(along, normalize(at.xyz));
  beside /= max(length(beside), 0.0001);
  at.xyz += beside * (aHalf + aOut.x * uEdge) + along * aOut.y * uEdge;
  gl_Position = projectionMatrix * at;
}`
const FRAGMENT = `
uniform vec3 uColor;
uniform float uOpacity;
void main() {
  gl_FragColor = vec4(uColor, uOpacity);
  #include <colorspace_fragment>
}`

// The corners of an arrow along `points` ([x, y, z] each): two beside every point of the line, then the three of the head.
export function arrowCorners(points, width, headLength = width * 4.2, headHalf = headLength * 0.44) {
  const gap = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const total = points.slice(1).reduce((sum, p, i) => sum + gap(points[i], p), 0)
  const head = Math.min(headLength, total * 0.6)
  const half = headHalf * (head / headLength)
  // the line ends where the head begins
  const line = [...points]
  const tip = line[line.length - 1]
  let left = head
  while (line.length > 2 && gap(line[line.length - 2], line[line.length - 1]) <= left) left -= gap(line[line.length - 2], line.pop())
  const a = line[line.length - 2]
  const b = line[line.length - 1]
  const t = 1 - left / (gap(a, b) || 1)
  const base = a.map((v, i) => v + (b[i] - v) * t)
  line[line.length - 1] = base

  const position = []
  const dir = []
  const halves = []
  const out = []
  const index = []
  const corner = (p, d, h, side, along) => { position.push(...p); dir.push(...d); halves.push(h); out.push(side, along) }
  const minus = (p, q) => p.map((v, i) => v - q[i])
  line.forEach((p, i) => {
    const d = minus(line[Math.min(i + 1, line.length - 1)], line[Math.max(i - 1, 0)])
    const w = Math.min(width, half) / 2
    corner(p, d, -w, -1, i ? 0 : -1)
    corner(p, d, w, 1, i ? 0 : -1)
    if (i) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i)
  })
  const d = minus(tip, base)
  const n = halves.length
  corner(base, d, -half, -1.7, -1)
  corner(base, d, half, 1.7, -1)
  corner(tip, d, 0, 0, 2.5)
  index.push(n, n + 1, n + 2)
  return { position, dir, half: halves, out, index }
}

export function flatArrow(THREE, color, { opacity = 1, edge = 0.24 } = {}) {
  const geometry = new THREE.BufferGeometry()
  const paint = (c, o) => new THREE.ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uColor: { value: new THREE.Color(c) }, uOpacity: { value: o }, uEdge: { value: 0 } },
  })
  const halo = new THREE.Mesh(geometry, paint(0xffffff, 0.8 * opacity))
  const fill = new THREE.Mesh(geometry, paint(color, opacity))
  halo.renderOrder = 5
  fill.renderOrder = 6 // every edge lies under every arrow
  halo.frustumCulled = fill.frustumCulled = false
  const arrow = new THREE.Group()
  arrow.add(halo, fill)
  let drawn = ''

  // draws it through the points; nothing is done when nothing changed
  arrow.through = (points, width, headLength) => {
    const key = `${width}|${headLength}|${points.map((p) => p.map((v) => v.toFixed(2)))}`
    if (key === drawn) return arrow
    const c = arrowCorners(points, width, headLength)
    const same = geometry.index?.count === c.index.length
    const put = (name, values, size) => {
      if (same) geometry.attributes[name].copyArray(values).needsUpdate = true
      else geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, size))
    }
    if (!same) { geometry.dispose(); geometry.setIndex(c.index) }
    put('position', c.position, 3)
    put('aDir', c.dir, 3)
    put('aHalf', c.half, 1)
    put('aOut', c.out, 2)
    halo.material.uniforms.uEdge.value = width * edge
    drawn = key
    return arrow
  }
  // from the arrow's own origin up along its y axis
  arrow.long = (length, width, headLength) => arrow.through([[0, 0, 0], [0, length, 0]], width, headLength)
  return arrow
}
