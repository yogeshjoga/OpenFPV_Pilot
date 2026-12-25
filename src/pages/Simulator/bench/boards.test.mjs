import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GENERIC_PARTS, PARTS, PART_BY_ID, exitOf, onFace, padAt } from './catalog.js'
import { BRAND_PARTS } from './boards/index.js'
import { semantics } from './boards/semantics.js'
import { buildNets } from './netlist.js'
import { runChecks } from './checks.js'
import { findParts, groupByBrand } from './browse.js'
import { fromFlow, lookOf, redrawEdges, toFlowEdges, toFlowNodes } from './flowModel.js'
import { cleanWorkspace, decodeBuild, encodeBuild } from './workspaces.js'
import { canMate, matesFor } from './mates.js'
import { tidyLayout, withMotorTurns } from './placement.js'
import { boxOf } from './route.js'

const wire = (a, b) => ({ a: a.replace('.', ':'), b: b.replace('.', ':') })
const node = (id, type) => ({ id, type })
const FC = 'geprc-f405-hd-v3'
const FC2 = 'geprc-f722-bt-hd-v3'
const ESC = 'geprc-taker-h65'

test('the pad label says what a pad is', () => {
  assert.deepEqual(semantics('GND', { kind: 'fc', group: 'LED' }), { rail: 'gnd' })
  assert.deepEqual(semantics('5V', { kind: 'fc', group: 'UART2' }), { rail: '5v', source: true })
  assert.deepEqual(semantics('5V', { kind: 'receiver', group: 'x' }), { rail: '5v' })
  assert.deepEqual(semantics('T2', { kind: 'fc', group: 'UART2' }), { uart: { n: 2, dir: 'tx' } })
  assert.deepEqual(semantics('R1', { kind: 'fc', group: 'DJI' }), { uart: { n: 1, dir: 'rx' } })
  assert.deepEqual(semantics('BAT', { kind: 'fc', group: 'ESC' }), { rail: 'vbat', signal: 'bat' })
  assert.deepEqual(semantics('GND', { kind: 'esc', group: 'ESC' }), { rail: 'gnd', signal: 'g' })
  assert.deepEqual(semantics('M3', { kind: 'fc', group: 'ESC' }), { signal: 'm3' })
  assert.deepEqual(semantics('M3', { kind: 'fc', group: 'BACK' }), {}, 'a back pad is not part of the ESC link')
  assert.equal(semantics('VTX', { kind: 'fc', group: 'VTX' }).video, 'vtx-out')
  assert.equal(semantics('CAM', { kind: 'fc', group: 'CAM' }).video, 'cam-in')
  assert.equal(semantics('RX5', { kind: 'fc', group: 'ESC' }).signal, 'tlm')
  assert.equal(semantics('NC', { kind: 'esc', group: 'ESC' }).signal, undefined)
})

test('every brand part is a complete part', () => {
  assert.ok(BRAND_PARTS.length >= 4)
  for (const p of BRAND_PARTS) {
    for (const key of ['id', 'kind', 'brand', 'model', 'name', 'category', 'blurb', 'source', 'w', 'h']) assert.ok(p[key], `${p.id} has no ${key}`)
    assert.ok(p.specs.length > 0, p.id)
    assert.ok(['EGIRE', 'GEPRC'].includes(p.brand), p.id)
    assert.equal(PART_BY_ID[p.id], p)
    // a pad is on a known face, and the part has something to see on each face
    for (const pad of p.pads) assert.ok(['front', 'back', undefined].includes(pad.face), `${p.id}.${pad.id}`)
    for (const flip of [false, true]) assert.ok(p.pads.some((pad) => pad.face !== (flip ? 'front' : 'back') && onFace(pad, flip)), `${p.id} shows no pads when flip is ${flip}`)
    // pads on the same face are far enough apart to point at one of them
    for (const flip of [false, true]) {
      const here = p.pads.filter((pad) => onFace(pad, flip))
      for (let i = 0; i < here.length; i++) {
        for (let j = i + 1; j < here.length; j++) {
          const d = Math.hypot(here[i].x - here[j].x, here[i].y - here[j].y)
          assert.ok(d >= 15, `${p.id}: ${here[i].id} and ${here[j].id} are ${d.toFixed(1)} apart`)
        }
      }
    }
  }
})

test('every part keeps its generic pads and gains a kind, brand and category', () => {
  for (const p of GENERIC_PARTS) {
    assert.equal(p.brand, 'Generic')
    assert.ok(p.kind && p.category, p.id)
  }
  assert.deepEqual([...new Set(PARTS.map((p) => p.brand))].sort(), ['EGIRE', 'GEPRC', 'Generic'])
})

test('a pad swings to the other side when the part is turned over', () => {
  const fc = PART_BY_ID[FC]
  const front = fc.pads.find((p) => p.id === 'ESC.M1')
  assert.equal(onFace(front, false), true)
  assert.equal(onFace(front, true), false)
  assert.deepEqual(padAt(fc, front, false), { x: front.x, y: front.y })
  assert.deepEqual(padAt(fc, front, true), { x: fc.w - front.x, y: front.y })
  // the connector is on the left edge seen from the front, and on the right edge seen from the back
  assert.equal(exitOf(FC, 'ESC.M1', false), 'left')
  assert.equal(exitOf(FC, 'ESC.M1', true), 'right')
  const back = fc.pads.find((p) => p.id === 'B.BZ-')
  assert.equal(onFace(back, true), true)
  assert.equal(onFace(back, false), false)
  // a wire lead (a motor) is on both
  assert.equal(onFace(PART_BY_ID.motor.pads[0], true), true)
})

test('the same copper on the front and the back of a flight controller is one net', () => {
  const nodes = [node('fc', FC)]
  const { netOf } = buildNets(nodes, [])
  assert.equal(netOf('fc', 'ESC.M1'), netOf('fc', 'B.M1'))
  assert.equal(netOf('fc', 'ESC.GND'), netOf('fc', 'LED.GND'))
  assert.equal(netOf('fc', 'ESC.GND'), netOf('fc', 'B.GND-2'))
  assert.equal(netOf('fc', 'UART2.R2'), netOf('fc', 'B.R2'))
  assert.notEqual(netOf('fc', 'ESC.M1'), netOf('fc', 'ESC.M2'))
  assert.notEqual(netOf('fc', 'ESC.GND'), netOf('fc', 'ESC.BAT'))
  // the 12 V pads on the F405 are one rail; the F722 has 9 V instead
  assert.equal(netOf('fc', 'DJI.12V'), netOf('fc', 'VTX.12V'))
  const f722 = buildNets([node('fc', FC2)], [])
  assert.equal(f722.netOf('fc', 'DJI.9V'), f722.netOf('fc', 'B.9V'))
  // VSW is the battery voltage, switched
  assert.equal(f722.netOf('fc', 'ESC.BAT'), f722.netOf('fc', 'B.VSW'))
})

test('on the ESC the three pads of a motor output are not joined to each other or to the connector', () => {
  const { netOf } = buildNets([node('esc', ESC)], [])
  assert.notEqual(netOf('esc', 'm1a'), netOf('esc', 'm1b'))
  assert.notEqual(netOf('esc', 'm1a'), netOf('esc', 'ESC.M1'))
  assert.equal(netOf('esc', 'batp'), netOf('esc', 'ESC.BAT'))
  assert.equal(netOf('esc', 'batn'), netOf('esc', 'ESC.GND'))
})

// A whole build with GEPRC boards. Every wire goes to a pad the real board has.
const motorWires = (m, group) => ['a', 'b', 'c'].map((c, i) => wire(`${m}.w${i + 1}`, `esc.${group}${c}`))
const stack = (fc, extra = {}) => ({
  nodes: [node('bat', 'battery'), node('esc', ESC), node('cap', 'capacitor'), node('fc', fc), node('rx', 'receiver'), node('cam', 'camera'), node('vtx', 'vtx'), node('gps', 'gps'),
    node('m1', 'motor'), node('m2', 'motor'), node('m3', 'motor'), node('m4', 'motor')],
  wires: [
    wire('bat.pos', 'esc.batp'), wire('bat.neg', 'esc.batn'), wire('cap.cp', 'esc.batp'), wire('cap.cn', 'esc.batn'),
    ...motorWires('m1', 'm1'), ...motorWires('m2', 'm2'), ...motorWires('m3', 'm3'), ...motorWires('m4', 'm4'),
    // the 8-pin link: connector pins meet the pins of the same name (the ESC has NC where the FC has the telemetry line)
    ...['CUR', 'M4', 'M3', 'M2', 'M1', 'BAT', 'GND'].map((n) => wire(`fc.ESC.${n}`, `esc.ESC.${n}`)),
    wire('rx.r5', 'fc.UART2.5V'), wire('rx.rg', 'fc.UART2.GND'), wire('rx.rt', 'fc.UART2.R2'), wire('rx.rr', 'fc.UART2.T2'),
    wire('cam.cpw', 'fc.CAM.5V'), wire('cam.cg', 'fc.CAM.GND'), wire('cam.cv', 'fc.CAM.CAM'),
    wire('vtx.vp', 'fc.UART2.5V'), wire('vtx.vg', 'fc.VTX.GND'), wire('vtx.vv', 'fc.VTX.VTX'),
    wire('gps.g5', 'fc.B.5V'), wire('gps.gg', 'fc.B.GND'), wire('gps.gt', 'fc.B.R3'), wire('gps.gr', 'fc.B.T3'),
  ],
  ...extra,
})
const titles = (r, level) => r.items.filter((i) => i.level === level).map((i) => i.title)

for (const fc of [FC, FC2]) {
  test(`a GEPRC stack (${fc}) wired correctly passes every check`, () => {
    const b = stack(fc)
    const r = runChecks(b.nodes, b.wires)
    assert.equal(r.faults, false, JSON.stringify(r.items.filter((i) => i.level === 'critical')))
    assert.deepEqual(titles(r, 'warn'), [])
    for (const [goal, ok] of Object.entries(r.goals)) assert.ok(ok, `goal ${goal}`)
    assert.equal(Object.keys(r.spins).length, 4)
    assert.equal(r.powered, true)
  })
}

test('a GEPRC stack still works when the wires go to pads on the back of the flight controller', () => {
  const b = stack(FC)
  // the receiver's RX on a back pad instead of the connector: same copper
  b.wires = b.wires.map((w) => ({ a: w.a === 'fc:UART2.T2' ? 'fc:B.T2' : w.a, b: w.b === 'fc:UART2.T2' ? 'fc:B.T2' : w.b }))
  const r = runChecks(b.nodes, b.wires)
  assert.equal(r.faults, false)
  assert.ok(r.goals.receiver)
})

test('GEPRC wiring mistakes are caught like generic ones', () => {
  // M1 and M2 swapped on the link
  const crossed = stack(FC)
  crossed.wires = crossed.wires.map((w) => (w.a === 'fc:ESC.M1' ? { ...w, b: 'esc:ESC.M2' } : w))
  const r1 = runChecks(crossed.nodes, crossed.wires)
  assert.equal(r1.goals['fc-esc'], false)
  assert.ok(titles(r1, 'warn').some((t) => /crossed/.test(t)))
  // battery voltage on a 5 V pad
  const burn = stack(FC)
  burn.wires.push(wire('fc.ESC.BAT', 'fc.UART2.5V'))
  assert.ok(runChecks(burn.nodes, burn.wires).faults)
  // the receiver's 5V on the battery pad of the ESC
  const rx = stack(FC)
  rx.wires = rx.wires.map((w) => (w.a === 'rx:r5' ? { ...w, b: 'esc:batp' } : w))
  const r2 = runChecks(rx.nodes, rx.wires)
  assert.ok(r2.smoke.includes('rx'))
  // a flight controller on its own has nothing to check yet
  assert.equal(runChecks([node('fc', FC)], []).faults, false)
})

test('Assisted mode lights up the right pads on a GEPRC board', () => {
  const nodes = [node('fc', FC), node('esc', ESC), node('rx', 'receiver'), node('m1', 'motor')]
  const lit = matesFor(nodes, 'rx', 'rt')
  assert.ok(lit.fc.includes('UART2.R2') && lit.fc.includes('B.R2'), 'the receiver TX meets an R pad')
  assert.equal(lit.fc.includes('UART2.T2'), false)
  assert.ok(matesFor(nodes, 'rx', 'r5').fc.includes('CAM.5V'))
  assert.ok(matesFor(nodes, 'm1', 'w1').esc.includes('m1a'))
  const a = { nodeId: 'fc', type: FC, pad: PART_BY_ID[FC].pads.find((p) => p.id === 'ESC.BAT') }
  const b = { nodeId: 'esc', type: ESC, pad: PART_BY_ID[ESC].pads.find((p) => p.id === 'ESC.BAT') }
  assert.equal(canMate(a, b), true)
})

test('a part that is turned over is remembered, in saved builds and in share links', () => {
  const model = { nodes: [{ id: 'a', type: FC, x: 5, y: 6, flip: true }, { id: 'b', type: ESC, x: 500, y: 6 }], wires: [{ id: 'w', a: 'a:B.M1', b: 'b:m1a' }] }
  const clean = cleanWorkspace(model)
  assert.equal(clean.nodes[0].flip, true)
  const back = decodeBuild(encodeBuild(model))
  assert.equal(back.nodes[0].flip, true)
  assert.equal(back.nodes[1].flip, undefined)
  assert.equal(back.wires.length, 1)
  const flow = toFlowNodes(model.nodes, true)
  assert.equal(flow[0].data.flip, true)
  assert.deepEqual(fromFlow(flow, toFlowEdges(model.nodes, model.wires)).nodes, model.nodes)
  // an old link without the flag still opens
  assert.equal(decodeBuild(Buffer.from(JSON.stringify({ v: 1, n: [[FC, 1, 2]], w: [] })).toString('base64url')).nodes[0].flip, undefined)
})

test('wires follow the side a part faces', () => {
  const nodes = [{ id: 'fc', type: FC }, { id: 'esc', type: ESC }]
  const byId = (flip) => new Map(nodes.map((n) => [n.id, { ...n, flip: n.id === 'fc' && flip }]))
  const front = lookOf(byId(false), 'fc:ESC.M1', 'esc:ESC.M1')
  assert.equal(front.hidden, false)
  assert.equal(front.from, 'left')
  const turned = lookOf(byId(true), 'fc:ESC.M1', 'esc:ESC.M1')
  assert.equal(turned.hidden, true, 'the connector is on the other side now')
  assert.equal(turned.from, 'right')
  const back = lookOf(byId(true), 'fc:B.M1', 'esc:m1a')
  assert.equal(back.hidden, false)
  // redrawing after a flip
  const flow = toFlowNodes([{ id: 'fc', type: FC, x: 0, y: 0, flip: true }, { id: 'esc', type: ESC, x: 400, y: 0 }], true)
  const edges = toFlowEdges([{ id: 'fc', type: FC }, { id: 'esc', type: ESC }], [{ id: 'w', a: 'fc:ESC.M1', b: 'esc:ESC.M1' }])
  assert.equal(edges[0].data.hidden, false)
  assert.equal(redrawEdges(flow, edges)[0].data.hidden, true)
})

test('parts can be found by brand, kind and words', () => {
  assert.deepEqual(groupByBrand(PARTS).map((g) => g.brand), ['Generic', 'EGIRE', 'GEPRC'])
  assert.equal(findParts(PARTS, { brand: 'GEPRC' }).length, BRAND_PARTS.filter((p) => p.brand === 'GEPRC').length)
  const escs = findParts(PARTS, { brand: 'GEPRC', category: 'ESCs' }).map((p) => p.id)
  assert.ok(escs.includes(ESC) && escs.includes('geprc-taker-h60'))
  assert.ok(findParts(PARTS, { brand: 'GEPRC', category: 'AIO boards' }).length >= 10)
  const bluetooth = findParts(PARTS, { query: 'bluetooth' }).map((p) => p.id)
  assert.ok(bluetooth.includes(FC2))
  assert.equal(bluetooth.includes(ESC), false)
  assert.equal(findParts(PARTS, { query: '65 A' }).some((p) => p.id === ESC), true)
  assert.equal(findParts(PARTS, { brand: 'Generic', category: 'Motors' }).length, 1)
  assert.equal(findParts(PARTS, { query: 'zzzz' }).length, 0)
})

test('every brand board has the facts a student needs', () => {
  const ids = new Set()
  for (const p of BRAND_PARTS) {
    assert.ok(!ids.has(p.id), `duplicate board ${p.id}`)
    ids.add(p.id)
    assert.ok(p.specs.length >= 2, p.id)
    assert.ok(p.name.startsWith(`${p.brand} `), p.id)
    if (p.kind === 'fc') {
      // a flight controller has its power and ground on the ESC link, and the pads a build needs
      for (const signal of ['bat', 'g', 'm1', 'm2', 'm3', 'm4']) assert.ok(p.pads.some((x) => x.signal === signal), `${p.id} has no ${signal} on its ESC link`)
      assert.ok(p.pads.some((x) => x.uart?.dir === 'tx') && p.pads.some((x) => x.uart?.dir === 'rx'), `${p.id} has no UART pads`)
      assert.ok(p.pads.some((x) => x.source && x.rail === '5v'), `${p.id} has no 5 V output`)
    }
    if (p.kind === 'aio') {
      assert.deepEqual(p.kinds, ['fc', 'esc'])
      for (const g of ['M1', 'M2', 'M3', 'M4']) assert.equal(p.pads.filter((x) => x.motor?.group === g).length, 3, `${p.id} ${g}`)
      assert.ok(p.pads.some((x) => x.id === 'batp') && p.pads.some((x) => x.id === 'batn'))
      assert.ok(p.pads.some((x) => x.source && x.rail === '5v'), `${p.id} has no 5 V output`)
    }
    if (p.kind === 'esc') for (const g of ['M1', 'M2', 'M3', 'M4']) assert.equal(p.pads.filter((x) => x.motor?.group === g).length, 3, `${p.id} ${g}`)
  }
})

// An AIO is a flight controller and an ESC on one board: the battery and four motors are all it needs to fly
const AIO = 'geprc-taker-f722-35a-aio'
const aioBuild = () => ({
  nodes: [node('bat', 'battery'), node('aio', AIO), node('m1', 'motor'), node('m2', 'motor'), node('m3', 'motor'), node('m4', 'motor'), node('rx', 'receiver'), node('cam', 'camera'), node('vtx', 'vtx')],
  wires: [
    wire('bat.pos', 'aio.batp'), wire('bat.neg', 'aio.batn'),
    ...['m1', 'm2', 'm3', 'm4'].flatMap((m) => ['a', 'b', 'c'].map((c, i) => wire(`${m}.w${i + 1}`, `aio.${m}${c}`))),
    wire('rx.r5', 'aio.5V'), wire('rx.rg', 'aio.G'), wire('rx.rt', 'aio.R2'), wire('rx.rr', 'aio.T2'),
    wire('cam.cpw', 'aio.5V-2'), wire('cam.cg', 'aio.G-2'), wire('cam.cv', 'aio.VI'),
    wire('vtx.vp', 'aio.5V-3'), wire('vtx.vg', 'aio.G-3'), wire('vtx.vv', 'aio.VO'),
  ],
})

test('an AIO board passes the checks with just a battery, four motors and the devices', () => {
  const b = aioBuild()
  const r = runChecks(b.nodes, b.wires)
  assert.equal(r.faults, false, JSON.stringify(r.items.filter((i) => i.level === 'critical')))
  assert.deepEqual(titles(r, 'warn'), [])
  // (this build has no capacitor or GPS, which is fine)
  for (const [goal, ok] of Object.entries(r.goals)) assert.ok(ok || ['capacitor', 'gps'].includes(goal), `goal ${goal}`)
  assert.equal(Object.keys(r.spins).length, 4)
  assert.ok(r.items.some((i) => /one board/.test(i.title)))
})

test('an AIO board catches the same mistakes', () => {
  const reversed = aioBuild()
  reversed.wires = reversed.wires.map((w) => ({ a: w.a === 'bat:pos' ? 'bat:neg' : w.a === 'bat:neg' ? 'bat:pos' : w.a, b: w.b }))
  assert.ok(runChecks(reversed.nodes, reversed.wires).faults)
  const burnt = aioBuild()
  burnt.wires = burnt.wires.map((w) => (w.a === 'rx:r5' ? { ...w, b: 'aio:batp' } : w))
  assert.ok(runChecks(burnt.nodes, burnt.wires).smoke.includes('rx'))
  const loose = aioBuild()
  loose.wires = loose.wires.filter((w) => w.b !== 'aio:m3c')
  assert.equal(runChecks(loose.nodes, loose.wires).goals.motors, false)
  // battery voltage reaches the pads of the flight controller side too: BAT is the same copper as BAT+
  const { netOf } = buildNets([node('aio', 'geprc-f411-35a-aio')], [])
  assert.equal(netOf('aio', 'batp'), netOf('aio', 'BAT'))
  assert.equal(netOf('aio', 'batn'), netOf('aio', 'G'))
})

test('tidy up leaves room for the big boards', () => {
  const b = stack(FC)
  const at = tidyLayout(b.nodes, b.wires)
  const boxes = withMotorTurns(b.nodes.map((n) => ({ id: n.id, position: at[n.id], data: { type: n.type } }))).map((n) => ({ id: n.id, ...boxOf({ type: n.data.type, turn: n.data.turn, ...n.position }) }))
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const p = boxes[i]
      const q = boxes[j]
      assert.equal(p.x < q.x + q.w && q.x < p.x + p.w && p.y < q.y + q.h && q.y < p.y + p.h, false, `${p.id} overlaps ${q.id}`)
    }
  }
  assert.ok(at.fc.y + PART_BY_ID[FC].h < at.esc.y, 'the flight controller sits above the ESC')
})

test('tidy up places an AIO board in the middle with the motors around it', () => {
  const b = aioBuild()
  const at = tidyLayout(b.nodes, b.wires)
  // each motor lies out from the edge its own output is on
  const board = PART_BY_ID[b.nodes.find((n) => n.id === 'aio').type]
  for (const m of ['m1', 'm2', 'm3', 'm4']) {
    const x = at[m].x + PART_BY_ID.motor.w / 2
    const y = at[m].y + PART_BY_ID.motor.h / 2
    const side = exitOf(board.id, `${m}b`)
    assert.ok({ left: x < 0, right: x > board.w, top: y < 0, bottom: y > board.h }[side], `${m} is not beyond the ${side} edge`)
  }
  assert.ok(Object.values(at).every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)))
})

test('a build saved before the capacitor moved to the battery pads still opens, with the capacitor on them', () => {
  const old = { nodes: [{ id: 'esc', type: 'esc', x: 0, y: 0 }, { id: 'cap', type: 'capacitor', x: 0, y: 500 }], wires: [{ id: 'a', a: 'cap:cp', b: 'esc:capp' }, { id: 'b', a: 'cap:cn', b: 'esc:capn' }] }
  const clean = cleanWorkspace(old)
  assert.deepEqual(clean.wires.map((w) => w.b), ['esc:batp', 'esc:batn'])
})

// what a component, a pad or a mounting hole covers, as { x0, y0, x1, y1 }
const areaOf = (f) => {
  if (f.t === 'cap') return { x0: f.x - f.r, y0: f.y - f.r, x1: f.x + f.r, y1: f.y + f.r }
  if (f.t === 'usb') return ['left', 'right'].includes(f.side) ? { x0: f.x - 13, y0: f.y - 33, x1: f.x + 13, y1: f.y + 33 } : { x0: f.x - 33, y0: f.y - 13, x1: f.x + 33, y1: f.y + 13 }
  if (f.t === 'title') return { x0: f.x - f.text.length * 3.7, y0: f.y - 10, x1: f.x + f.text.length * 3.7, y1: f.y + 2 }
  return { x0: f.x, y0: f.y, x1: f.x + f.w, y1: f.y + f.h }
}
const padArea = (p) => ({ x0: p.x - (p.size?.[0] ?? 8) / 2, y0: p.y - (p.size?.[1] ?? 12) / 2, x1: p.x + (p.size?.[0] ?? 8) / 2, y1: p.y + (p.size?.[1] ?? 12) / 2 })
const meet = (a, b) => a.x0 < b.x1 - 0.5 && b.x0 < a.x1 - 0.5 && a.y0 < b.y1 - 0.5 && b.y0 < a.y1 - 0.5

test('nothing on a board is drawn on top of anything else', () => {
  for (const p of [PART_BY_ID.fc, PART_BY_ID.esc, ...BRAND_PARTS]) {
    const pads = p.pads.filter((x) => onFace(x, false) && !x.plug).map((x) => [`pad ${x.id}`, padArea(x)])
    const holes = p.art.holes.map(([x, y]) => [`hole ${Math.round(x)},${Math.round(y)}`, { x0: x - 9, y0: y - 9, x1: x + 9, y1: y + 9 }])
    const parts = p.art.features.filter((f) => f.t !== 'tag').map((f, i) => [`${f.t} ${f.label ?? i}`, areaOf(f)])
    const all = [...pads, ...holes, ...parts]
    for (let i = 0; i < all.length; i++) {
      const [name, a] = all[i]
      assert.ok(a.x0 >= 0 && a.y0 >= 0 && a.x1 <= p.w && a.y1 <= p.h, `${p.id}: ${name} hangs over the edge`)
      for (let j = i + 1; j < all.length; j++) assert.equal(meet(a, all[j][1]), false, `${p.id}: ${name} and ${all[j][0]} overlap`)
    }
  }
})

// Our own stack: the ER-H7 on the ER60
const H7 = 'egire-er-h7'
const ER60 = 'egire-er60'
const ownStack = () => ({
  nodes: [node('bat', 'battery'), node('esc', ER60), node('cap', 'capacitor'), node('fc', H7), node('rx', 'receiver'), node('cam', 'camera'), node('vtx', 'vtx'), node('gps', 'gps'), node('m1', 'motor'), node('m2', 'motor'), node('m3', 'motor'), node('m4', 'motor')],
  wires: [
    wire('bat.pos', 'esc.batp'), wire('bat.neg', 'esc.batn'), wire('cap.cp', 'esc.capp'), wire('cap.cn', 'esc.capn'),
    ...['m1', 'm2', 'm3', 'm4'].flatMap((m) => motorWires(m, m)),
    ...['GND', 'VBAT', 'M1', 'M2', 'M3', 'M4', 'CURR'].map((n) => wire(`fc.ESC.${n}`, `esc.ESC.${n}`)), wire('fc.ESC.RX4', 'esc.ESC.TLM'),
    wire('rx.r5', 'fc.B.5V'), wire('rx.rg', 'fc.B.GND'), wire('rx.rt', 'fc.B.RX6'), wire('rx.rr', 'fc.B.TX6'),
    wire('cam.cpw', 'fc.B.5V-2'), wire('cam.cg', 'fc.B.GND-2'), wire('cam.cv', 'fc.B.CAM'),
    wire('vtx.vp', 'fc.B.5V-2'), wire('vtx.vg', 'fc.B.GND-2'), wire('vtx.vv', 'fc.B.VTX'),
    wire('gps.g5', 'fc.GPS.5V'), wire('gps.gg', 'fc.GPS.GND'), wire('gps.gt', 'fc.GPS.RX3'), wire('gps.gr', 'fc.GPS.TX3'),
  ],
})

test('our own stack wired as its design says passes every check', () => {
  const b = ownStack()
  for (const w of b.wires) for (const end of [w.a, w.b]) {
    const [n, ...pad] = end.split(':')
    assert.ok(PART_BY_ID[b.nodes.find((x) => x.id === n).type].pads.some((p) => p.id === pad.join(':')), `no pad ${end}`)
  }
  const r = runChecks(b.nodes, b.wires)
  assert.equal(r.faults, false, JSON.stringify(r.items.filter((i) => i.level === 'critical')))
  assert.deepEqual(titles(r, 'warn'), [])
  for (const [goal, ok] of Object.entries(r.goals)) assert.ok(ok, `goal ${goal}`)
  assert.equal(Object.keys(r.spins).length, 4)
})

test('the ER-H7 and the ER60 share the pin order of their plug, pin for pin', () => {
  const order = (id) => PART_BY_ID[id].pads.filter((p) => p.plug === 'ESC').map((p) => p.signal)
  assert.deepEqual(order(H7), ['g', 'bat', 'm1', 'm2', 'm3', 'm4', 'cur', 'tlm'])
  assert.deepEqual(order(ER60), order(H7))
})
