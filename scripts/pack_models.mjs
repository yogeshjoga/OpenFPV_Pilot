// Packs the 3D models for the website: public/models/*.glb → src/assets/models/*.glb. Run it again after a model changes:
//   node scripts/pack_models.mjs
// Three things happen to every surface, and the names, places and materials stay exactly as they are:
//   1. detail too fine to see goes (a few hundredths of a millimetre; the light on the surface is kept)
//   2. triangles and points are put in the order a graphics chip likes best
//   3. the numbers are packed with meshopt (EXT_meshopt_compression), which the browser unpacks in a few milliseconds
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { brotliCompressSync, constants } from 'node:zlib'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const FROM = 'public/models'
const TO = 'src/assets/models'
// millimetres. `see`: detail finer than this goes. `grid`: points are rounded to this, because digits nobody can see cost the most to send
const FINE = { see: 0.045, grid: 0.008 }
const COARSE = { 'vtol-cargo.glb': { see: 0.3, grid: 0.03 } } // a two-metre aircraft, never seen from close by
const FLOAT = 5126
const TYPES = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const PARTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready])

function read(file) {
  const b = readFileSync(file)
  const long = b.readUInt32LE(12)
  return { json: JSON.parse(b.subarray(20, 20 + long)), bin: b.subarray(28 + long) }
}

function values({ json, bin }, id) {
  const a = json.accessors[id]
  const v = json.bufferViews[a.bufferView]
  const Type = TYPES[a.componentType]
  const parts = PARTS[a.type]
  const step = v.byteStride ?? parts * Type.BYTES_PER_ELEMENT
  const from = (v.byteOffset ?? 0) + (a.byteOffset ?? 0)
  const out = new Type(a.count * parts)
  const look = new DataView(bin.buffer, bin.byteOffset, bin.length)
  const get = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType]
  for (let i = 0; i < a.count; i += 1) for (let k = 0; k < parts; k += 1) out[i * parts + k] = look[get](from + i * step + k * Type.BYTES_PER_ELEMENT, true)
  return out
}

// how large one unit of a mesh is in the finished model, along x, y and z: the largest of all the places it is used in
function scalesOf(json) {
  const out = new Map()
  const visit = (id, k) => {
    const n = json.nodes[id]
    const s = n.scale ?? [1, 1, 1]
    const own = s.map((v, i) => Math.abs(v) * k[i])
    if (n.mesh !== undefined) out.set(n.mesh, (out.get(n.mesh) ?? [0, 0, 0]).map((v, i) => Math.max(v, own[i])))
    const most = Math.max(...own) // a turned child may have its axes swapped, so it gets the largest
    for (const c of n.children ?? []) visit(c, own[0] === own[1] && own[1] === own[2] ? own : [most, most, most])
  }
  for (const id of json.scenes[json.scene ?? 0].nodes) visit(id, [1, 1, 1])
  return out
}

function pack(name) {
  const { see: TOLERANCE, grid: GRID } = COARSE[name] ?? FINE
  const model = read(`${FROM}/${name}`)
  const { json } = model
  const scales = scalesOf(json)
  const streams = new Map() // one long list for each kind of number: it packs better than hundreds of short ones
  const accessors = []
  const put = (kind, data, stride, about) => {
    if (!streams.has(kind)) streams.set(kind, { chunks: [], bytes: 0, stride, mode: about.mode })
    const s = streams.get(kind)
    accessors.push({ kind, byteOffset: s.bytes, ...about.accessor })
    s.chunks.push(new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
    s.bytes += data.byteLength
    return accessors.length - 1
  }
  const done = new Map()
  let before = 0
  let after = 0
  json.meshes.forEach((mesh, meshId) => {
    const scale = scales.get(meshId) ?? [1, 1, 1]
    for (const p of mesh.primitives) {
      const key = JSON.stringify([p.attributes, p.indices])
      if (!done.has(key)) {
        const lists = Object.fromEntries(Object.entries(p.attributes).map(([k, id]) => [k, { a: json.accessors[id], v: values(model, id) }]))
        const count = lists.POSITION.a.count
        let index = p.indices === undefined ? Uint32Array.from({ length: count }, (_, i) => i) : Uint32Array.from(values(model, p.indices))
        before += index.length / 3
        const unit = lists.POSITION.a.normalized ? 1 / 32767 : 1
        const mm = Float32Array.from(lists.POSITION.v, (v, i) => v * unit * scale[i % 3])
        const nUnit = lists.NORMAL.a.componentType === FLOAT ? 1 : 1 / 127
        const normal = Float32Array.from(lists.NORMAL.v, (v) => v * nUnit)
        const goal = MeshoptSimplifier.getScale(mm, 3)
        if (TOLERANCE > 0 && goal > 0) {
          const [less] = MeshoptSimplifier.simplifyWithAttributes(index, mm, 3, normal, 3, [0.5, 0.5, 0.5], null, 0, Math.min(1, TOLERANCE / goal), [])
          if (less.length) index = less
        }
        after += index.length / 3
        const [remap, unique] = MeshoptEncoder.reorderMesh(index, true, true)
        const place = (list, parts, room) => {
          const out = new list.constructor(unique * room)
          for (let i = 0; i < count; i += 1) if (remap[i] !== 0xffffffff) for (let k = 0; k < parts; k += 1) out[remap[i] * room + k] = list[i * parts + k]
          return out
        }
        // whole numbers keep only the bits that matter
        if (!(lists.POSITION.v instanceof Float32Array) && GRID > 0) {
          const { v } = lists.POSITION
          for (let c = 0; c < 3; c += 1) {
            const step = 2 ** Math.max(0, Math.min(10, Math.floor(Math.log2(GRID / (unit * scale[c] || 1)))))
            for (let i = c; i < v.length; i += 3) v[i] = Math.max(-32767, Math.min(32767, Math.round(v[i] / step) * step))
          }
        }
        const attributes = {}
        for (const [k, { a, v }] of Object.entries(lists)) {
          const parts = PARTS[a.type]
          const bytes = TYPES[a.componentType].BYTES_PER_ELEMENT
          const room = Math.ceil((parts * bytes) / 4) * 4 / bytes
          const data = place(v, parts, room)
          const accessor = { componentType: a.componentType, count: unique, type: a.type, ...(a.normalized ? { normalized: true } : {}) }
          if (k === 'POSITION') {
            accessor.min = [Infinity, Infinity, Infinity]
            accessor.max = [-Infinity, -Infinity, -Infinity]
            for (let i = 0; i < unique; i += 1) for (let c = 0; c < 3; c += 1) { const x = data[i * room + c]; accessor.min[c] = Math.min(accessor.min[c], x); accessor.max[c] = Math.max(accessor.max[c], x) }
          }
          attributes[k] = put(`${k} ${a.componentType}`, data, room * bytes, { mode: 'ATTRIBUTES', accessor })
        }
        const small = unique < 65536
        const list = small ? Uint16Array.from(index) : index
        done.set(key, { attributes, indices: put(small ? 'index 2' : 'index 4', list, small ? 2 : 4, { mode: 'TRIANGLES', accessor: { componentType: small ? 5123 : 5125, count: index.length, type: 'SCALAR' } }) })
      }
      Object.assign(p, done.get(key))
    }
  })

  const kinds = [...streams.keys()]
  const packed = []
  let at = 0
  let loose = 0
  const bufferViews = kinds.map((kind) => {
    const s = streams.get(kind)
    const raw = new Uint8Array(s.bytes)
    let o = 0
    for (const c of s.chunks) { raw.set(c, o); o += c.length }
    const count = s.bytes / s.stride
    const small = MeshoptEncoder.encodeGltfBuffer(raw, count, s.stride, s.mode)
    const room = Math.ceil(small.length / 4) * 4
    const view = {
      buffer: 1, byteOffset: loose, byteLength: s.bytes, target: s.mode === 'TRIANGLES' ? 34963 : 34962, ...(s.mode === 'ATTRIBUTES' ? { byteStride: s.stride } : {}),
      extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: at, byteLength: small.length, byteStride: s.stride, mode: s.mode, count } },
    }
    const full = new Uint8Array(room)
    full.set(small)
    packed.push(full)
    at += room
    loose += Math.ceil(s.bytes / 4) * 4
    return view
  })
  json.accessors = accessors.map(({ kind, ...a }) => ({ bufferView: kinds.indexOf(kind), ...a }))
  json.bufferViews = bufferViews
  json.buffers = [{ byteLength: at }, { byteLength: loose, extensions: { EXT_meshopt_compression: { fallback: true } } }]
  json.extensionsUsed = [...new Set([...(json.extensionsUsed ?? []), 'EXT_meshopt_compression'])]
  json.extensionsRequired = [...new Set([...(json.extensionsRequired ?? []), 'EXT_meshopt_compression'])]

  let text = JSON.stringify(json)
  while (Buffer.byteLength(text) % 4) text += ' '
  const head = Buffer.from(text)
  const body = Buffer.concat(packed)
  const top = Buffer.alloc(20)
  top.write('glTF', 0); top.writeUInt32LE(2, 4); top.writeUInt32LE(28 + head.length + body.length, 8); top.writeUInt32LE(head.length, 12); top.write('JSON', 16)
  const mid = Buffer.alloc(8)
  mid.writeUInt32LE(body.length, 0); mid.write('BIN\0', 4)
  const file = Buffer.concat([top, head, mid, body])
  const kb = (b) => `${Math.round(brotliCompressSync(b, { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } }).length / 1024)} KB`
  writeFileSync(`${TO}/${name}`, file)
  console.log(name.padEnd(24), `${kb(readFileSync(`${FROM}/${name}`))} → ${kb(file)} over the network, ${Math.round(before)} → ${Math.round(after)} triangles`)
}

mkdirSync(TO, { recursive: true })
const only = process.argv.slice(2)
for (const name of readdirSync(FROM).filter((f) => f.endsWith('.glb') && (!only.length || only.includes(f)))) {
  if (name === 'radio-controller.glb') copyFileSync(`${FROM}/${name}`, `${TO}/${name}`) // already tiny, and packing makes it larger
  else pack(name)
}
