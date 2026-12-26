// The 3D models of the website and the one place that loads them.
// The files in src/assets/models are packed from public/models by scripts/pack_models.mjs (about four times smaller). Their web
// address changes when the file changes, so a browser keeps them for good and a second visit loads nothing.
const file = {
  motor: new URL('../../../assets/models/egire-2207-motor.glb', import.meta.url).href,
  quad: new URL('../../../assets/models/nazgul5-quad.glb', import.meta.url).href,
  props: new URL('../../../assets/models/prop-5143.glb', import.meta.url).href,
  esc: new URL('../../../assets/models/er60-esc.glb', import.meta.url).href,
  fc: new URL('../../../assets/models/er-h7-fc.glb', import.meta.url).href,
  parts: new URL('../../../assets/models/fpv-parts.glb', import.meta.url).href, // the realistic camera, battery, antenna and so on (realParts.js)
  radio: new URL('../../../assets/models/radio-controller.glb', import.meta.url).href, // 1 unit = 100 mm, y up, the top edge towards -z
  vtol: new URL('../../../assets/models/vtol-cargo.glb', import.meta.url).href,
}
export const MODELS = file

const getLoader = () => Promise.all([import('three/examples/jsm/loaders/GLTFLoader.js'), import('three/examples/jsm/libs/meshopt_decoder.module.js')])

// ------------------------------------------------------------------ once per visit
// Keeps the outcome of `make` under a name; a failure is forgotten, so the next scene tries again.
const kept = new Map()
function once(key, make) {
  if (!kept.has(key)) {
    const p = make()
    p.catch(() => kept.delete(key))
    kept.set(key, p)
  }
  return kept.get(key)
}

const fetchModel = (url) => once(`file ${url}`, () => fetch(url).then((r) => {
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  return r.arrayBuffer()
}))

/** Starts fetching before a scene asks, once the page itself is up. Not for visitors who save data. */
export function warm(urls) {
  if (typeof window === 'undefined' || navigator.connection?.saveData) return
  const go = () => { getLoader().catch(() => {}); for (const url of urls) fetchModel(url).catch(() => {}) }
  if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 1500 })
  else setTimeout(go, 300)
}

// ------------------------------------------------------------------ copies
// A scene gets its own objects and surfaces, so it can move, colour and fade them. The shapes are shared: they are the heavy part.
export function copyOf(root, surfaces = new Map()) {
  const copy = root.clone(true)
  copy.traverse((o) => {
    if (!o.isMesh) return
    if (!surfaces.has(o.material)) surfaces.set(o.material, o.material.clone())
    o.material = surfaces.get(o.material)
  })
  return copy
}

// Our converter (scripts/cad_to_glb.py) squeezes each body by its own amount in x, y and z and writes its true surface directions.
// three.js undoes the squeeze for directions too, which bends the light on slanted faces. This puts the squeeze in first, so it comes out right.
function straightenLight(scene) {
  const seen = new Set()
  scene.traverse((o) => {
    if (!o.isMesh || seen.has(o.geometry)) return
    seen.add(o.geometry)
    const { x, y, z } = o.scale
    const n = o.geometry.attributes.normal
    if (!n || (x === y && y === z)) return
    const straight = new Float32Array(n.count * 3)
    for (let i = 0; i < n.count; i += 1) {
      const a = n.getX(i) * x
      const b = n.getY(i) * y
      const c = n.getZ(i) * z
      const long = Math.sqrt(a * a + b * b + c * c) || 1
      straight[i * 3] = a / long
      straight[i * 3 + 1] = b / long
      straight[i * 3 + 2] = c / long
    }
    o.geometry.setAttribute('normal', new o.geometry.index.constructor(straight, 3))
  })
}

const readModel = (url) => once(`model ${url}`, async () => {
  const [[{ GLTFLoader }, { MeshoptDecoder }], data] = await Promise.all([getLoader(), fetchModel(url)])
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data, '')
  kept.delete(`file ${url}`) // read: the packed file is no longer needed
  // three.js tidies node names (spaces become _, and : and / go); the file keeps each part's real name in its extras
  gltf.scene.traverse((o) => { if (o.userData.name) o.name = o.userData.name })
  if (gltf.asset?.generator?.includes('cad_to_glb')) straightenLight(gltf.scene)
  return gltf.scene
})

// ------------------------------------------------------------------ who is still waiting
let watching = null
function noted(promise) {
  watching?.push(promise)
  return promise
}

/** Runs `build` and also gives a promise that settles when every model it asked for has arrived (or failed). */
export function trackLoads(build) {
  const before = watching
  const mine = []
  watching = mine
  try {
    const result = build()
    return [result, Promise.allSettled(mine)]
  } finally {
    watching = before
  }
}

export const loadModel = (url) => noted(readModel(url).then((scene) => copyOf(scene)))

/** Something put together from models, made once under a name. `make` gives the original, `copy` a scene's own copy of it. */
export const loadMade = (name, make, copy) => noted(once(`made ${name}`, make).then(copy))
