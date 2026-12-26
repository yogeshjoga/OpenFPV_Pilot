import { useState } from 'react'
import { Check as Tick, X } from 'lucide-react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Choices, Readout, Slider } from '../../DroneHardware/parts.jsx'
import { CHEMISTRY, JOBS, cellVolts, pack, suits } from '@data/partGuide'
import { Shot, Table, Verdict, Wide } from './bits.jsx'
import styles from './Guide.module.css'

const KINDS = [
  { id: 'lipo', mark: 'LiPo:', label: 'LiPo', note: 'power', say: 'LiPo gives the most amps for its weight. Take it for freestyle, racing, filming and every take-off with a load.' },
  { id: 'lihv', mark: 'LiHV', label: 'LiHV', note: 'a little more', say: 'LiHV is a LiPo that may be charged to 4.35 V instead of 4.2 V. It holds about 4 to 10% more energy. Take it for tiny whoops. The charger, the ESC and the flight controller must all allow the higher voltage.' },
  { id: 'liion', mark: 'Li-ion', label: 'Li-ion', note: 'distance', say: 'Li-ion cells look like big AA batteries. They hold the most energy for their weight, but give it out slowly. Take them for long, calm flights.' },
]

function Curves({ used }) {
  const x = (u) => 76 + u * 490
  const y = (v) => 340 - ((v - 2.6) / 1.9) * 300
  return (
    <svg viewBox="0 0 600 440" fontSize="21" className={styles.draw} role="img" aria-label="The voltage of a LiPo, a LiHV and a Li-ion cell while it empties">
      {[3, 3.5, 4, 4.5].map((v) => <g key={v}><line x1="76" x2="566" y1={y(v)} y2={y(v)} className={styles.rule} opacity="0.4" /><text x="66" y={y(v) + 7} textAnchor="end" className={styles.soft}>{v} V</text></g>)}
      <rect x="76" y={y(3.5)} width="490" height={y(2.6) - y(3.5)} className={styles.badSoft} />
      {Object.entries(CHEMISTRY).map(([id]) => (
        <polyline key={id} className={styles[id]} points={Array.from({ length: 51 }, (_, i) => `${x(i / 50).toFixed(1)},${y(cellVolts(id, i / 50)).toFixed(1)}`).join(' ')} />
      ))}
      <line x1={x(used)} x2={x(used)} y1="40" y2="340" className={styles.size} />
      {Object.keys(CHEMISTRY).map((id) => <circle key={id} cx={x(used)} cy={y(cellVolts(id, used))} r="9" className={styles[`${id}Dot`]} />)}
      <text x="76" y="372" className={styles.soft}>full</text>
      <text x="566" y="372" textAnchor="end" className={styles.soft}>empty</text>
      {[['lipo', 'LiPo', 90], ['lihv', 'LiHV', 250], ['liion', 'Li-ion', 410]].map(([id, name, at]) => <g key={id}><circle cx={at} cy="413" r="9" className={styles[`${id}Dot`]} /><text x={at + 18} y="420">{name}</text></g>)}
      <text x="90" y={y(2.6) - 14} className={styles.soft}>a LiPo is hurt down here</text>
    </svg>
  )
}

function CurveScene() {
  const [used, setUsed] = useState(0.3)
  const v = (id) => `${cellVolts(id, used).toFixed(2)} V`
  return (
    <Scene
      name="How a battery empties"
      title="Watch the volts, not the clock"
      say="LiPo and LiHV stay strong for a long time and then fall off a cliff. Li-ion sinks slowly all the way, and may go lower without harm. So each one needs its own warning voltage."
      picture={<Curves used={used} />}
      moreLabel="Which warning voltage?"
      more={<p>For LiPo set the warning near 3.5 V for each cell and land. Many Li-ion cells may go down to about 3.0 V in flight, some lower: the data sheet of the cell says it. With LiPo settings you would land with much energy left. These are typical shapes for gentle use. When you pull hard, all three sink deeper.</p>}
    >
      <Slider label="Energy used" value={used} onChange={setUsed} min={0} max={1} step={0.01} format={(u) => `${Math.round(u * 100)}%`} />
      <Readout items={[{ label: 'LiPo cell', value: v('lipo'), tone: cellVolts('lipo', used) < 3.5 ? 'bad' : undefined }, { label: 'LiHV cell', value: v('lihv'), tone: cellVolts('lihv', used) < 3.5 ? 'bad' : undefined }, { label: 'Li-ion cell', value: v('liion'), tone: cellVolts('liion', used) < 3 ? 'bad' : undefined }]} />
    </Scene>
  )
}

const START = { lipo: { mah: 1300, c: 100 }, lihv: { mah: 1300, c: 100 }, liion: { mah: 4500, c: 10 } }

function PackPicture({ p, cells, chemistry, mah }) {
  const wide = Math.min(440, 130 + Math.cbrt(p.grams) * 24)
  const high = wide * 0.42
  const x = 300 - wide / 2
  return (
    <svg viewBox="0 0 600 400" fontSize="21" className={styles.draw} role="img" aria-label={`A ${cells}S ${CHEMISTRY[chemistry].name} battery with ${mah} milliamp hours, about ${Math.round(p.grams)} grams`}>
      <path d={`M${x + 8} ${250 - high * 0.72}h-26`} className={styles.plus} />
      <path d={`M${x + 8} ${250 - high * 0.52}h-26`} className={styles.minus} />
      <rect x={x - 54} y={250 - high * 0.62 - 21} width="40" height="42" rx="5" className={styles.plug} />
      <rect x={x} y={250 - high} width={wide} height={high} rx="12" className={styles.battery} />
      {Array.from({ length: cells - 1 }, (_, i) => <line key={i} x1={x + 6} x2={x + wide - 6} y1={250 - high + ((i + 1) * high) / cells} y2={250 - high + ((i + 1) * high) / cells} className={styles.rule} opacity="0.35" />)}
      <rect x={x + wide * 0.14} y={250 - high * 0.8} width={wide * 0.72} height={high * 0.6} rx="6" className={styles.paper} />
      <text x="300" y={250 - high * 0.5 + 8} textAnchor="middle">{cells}S {mah.toLocaleString('en')}</text>
      <text x="300" y="306" textAnchor="middle">about {p.grams > 995 ? `${(p.grams / 1000).toFixed(1)} kg` : `${Math.round(p.grams / 5) * 5} g`}</text>
      <text x="300" y="352" textAnchor="middle" className={styles.soft}>{p.volts.toFixed(1)} V, {p.full.toFixed(1)} V when full</text>
    </svg>
  )
}

function PackScene() {
  const [chemistry, setChemistry] = useState('lipo')
  const [{ mah, c }, setPack] = useState(START.lipo)
  const cells = 6
  const p = pack({ chemistry, cells, mah, c })
  return (
    <Scene
      name="Build your battery"
      title="C × capacity = amps"
      say="C says how quickly a battery may be emptied. A 1300 mAh pack is 1.3 Ah. At 100C it may give 1.3 × 100 = 130 A. Change the pack and see which aircraft it can fly."
      picture={<PackPicture p={p} cells={cells} chemistry={chemistry} mah={mah} />}
      moreLabel="Can I trust the C on the label?"
      more={<p>Not fully. Many makers print a high number. A pack that gets hot or sinks below 3.5 V for each cell in a punch cannot do what its label says. The weight here comes from typical packs: about 150 Wh for each kilogram of LiPo and 210 for Li-ion.</p>}
    >
      <div className={styles.controls}>
        <Choices label="Kind, 6 cells" options={KINDS} value={chemistry} onChange={(id) => { setChemistry(id); setPack(START[id]) }} />
        <Slider label="Capacity" value={mah} onChange={(v) => setPack({ mah: v, c })} min={500} max={20000} step={100} format={(v) => `${v.toLocaleString('en')} mAh`} />
        <Slider label="C rating" value={c} onChange={(v) => setPack({ mah, c: v })} min={5} max={chemistry === 'liion' ? 15 : 120} step={5} format={(v) => `${v}C`} />
      </div>
      <Readout items={[{ label: 'Amps it can give', value: `${Math.round(p.amps)} A` }, { label: 'Energy', value: `${Math.round(p.wh)} Wh` }]} />
      <ul className={styles.jobs} aria-live="polite">
        {JOBS.map((j) => { const s = suits(j, p); return <li key={j.id} data-ok={s.ok}>{s.ok ? <Tick size={20} aria-label="Fits" /> : <X size={20} aria-label="Does not fit" />}<span><b>{j.name}:</b> {s.why}</span></li> })}
      </ul>
    </Scene>
  )
}

const PLUGS = [
  { id: 'PH', label: '1S whoop', say: 'PH 2.0 is a small white plug for one cell. Its rival BT2.0 looks alike and carries more current, but the two do not fit each other.' },
  { id: 'XT30', label: '2 to 4-inch', say: 'XT30 carries about 30 A all the time. Light and small.' },
  { id: 'XT60', label: '5 to 7-inch', say: 'XT60 carries about 60 A all the time and more in short punches. The plug you will meet most.' },
  { id: 'XT90', label: 'Carriers and VTOL', say: 'XT90 carries about 90 A all the time. With 6S and more choose one with a spark guard, sold as XT90-S.' },
]

export default function Batteries() {
  const [kind, setKind] = useState('lipo')
  const [plug, setPlug] = useState('XT60')
  const now = KINDS.find((k) => k.id === kind)
  return (
    <>
      <Scene name="LiPo, LiHV or Li-ion?" title="LiPo, LiHV or Li-ion?" say={now.say} picture={<Shot name="cat_cells" alt="A LiPo cell, a LiHV cell and a round Li-ion 21700 cell" mark={[now.mark]} />}>
        <Options label="Kind of battery" options={KINDS} value={kind} onChange={setKind} />
      </Scene>
      <CurveScene />
      <PackScene />
      <Scene name="From whoop to VTOL" title="The same job, five sizes" say="The number before the S counts the cells in a row. Each one adds about 3.7 V. Double the volts carry the same power with half the amps, so big aircraft use 6S and more." picture={<Shot name="cat_packs" alt="Five batteries from a tiny 1S pack to a large 6S 16,000 milliamp hour pack" />}>
        <Verdict>The motors decide the cell count. A motor made for 4S turns 1.5 times too fast on 6S, and burns.</Verdict>
      </Scene>
      <Scene name="Choose the plug" title="Which plug?" say={PLUGS.find((p) => p.id === plug).say} picture={<Shot name="cat_plugs" alt="Four battery plugs: PH 2.0, XT30, XT60 and XT90" mark={[plug]} />}>
        <Options label="Plug" options={PLUGS} value={plug} onChange={setPlug} />
      </Scene>
      <Wide name="When to take which battery" title="When to take which battery">
        <Table
          label="LiPo, LiHV and Li-ion compared"
          head={['', 'LiPo', 'LiHV', 'Li-ion']}
          rows={[
            ['One full cell', '4.20 V', '4.35 V', '4.20 V'],
            ['Usual voltage', '3.7 V', '3.8 V', '3.6 V'],
            ['Gives amps', 'very many', 'very many', 'few, about 10C for a strong cell'],
            ['Energy for its weight', 'up to about 185 Wh/kg', 'a little more than LiPo', 'up to about 260 Wh/kg'],
            ['Stop flying at', 'about 3.5 V', 'about 3.5 V', 'about 3.0 V, see its data sheet'],
            ['Charge with', 'LiPo mode, 1C', 'LiHV mode only if the label says LiHV', 'Li-ion mode, slower than LiPo'],
            ['Take it for', 'freestyle, racing, filming, lifting', 'whoops, light builds', 'long range, wings, mapping'],
          ]}
        />
      </Wide>
    </>
  )
}
