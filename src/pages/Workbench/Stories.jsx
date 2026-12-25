import { useState } from 'react'
import { Options, Scene, Story } from '@components/lesson/Scene.jsx'
import { Pictures } from '@components/lesson/Pictures.jsx'
import { ART } from '@config/academy'
import { Slider } from '../DroneHardware/parts.jsx'
import { CELL, CELLS, pack } from './pack.js'
import styles from './Workbench.module.css'

const Steps = ({ items }) => <ol className={styles.steps}>{items.map((x) => <li key={x}>{x}</li>)}</ol>

export function PictureStory({ steps }) {
  const [at, setAt] = useState(0)
  return (
    <Story
      onStep={setAt}
      picture={<Pictures at={at} shots={steps.map((s) => ({ src: ART(s.art), alt: s.alt }))} />}
      steps={steps.map((s) => ({ id: s.art, name: s.title, title: s.title, say: s.say, body: <><Steps items={s.how} />{s.watch && <p className={styles.watch}><b>{s.danger ? 'Danger:' : 'Check:'}</b> {s.watch}</p>}</>, more: s.why && <p>{s.why}</p>, moreLabel: 'Why?' }))}
    />
  )
}

const XT60 = [
  {
    art: 'xt_1', title: 'Get everything ready', alt: 'An XT60 plug on a wooden block, and a red and a black wire with bare copper ends and a piece of heat-shrink on each',
    say: 'The yellow XT60 plug carries all the current of the drone. A bad joint here gets hot and can melt the plug.',
    how: ['Push a second XT60 into the front of your plug. It holds the metal pins straight while the plastic is hot.', 'Slide a piece of heat-shrink tube over each wire now. Later it will not fit over the plug.', 'Strip about 6 mm of the wire, as deep as the cup.'],
    watch: 'The wire is not connected to any battery.',
  },
  {
    art: 'xt_2', title: 'Fill the cups with solder', alt: 'A soldering iron heating the cup of an XT60 while solder is fed into it',
    say: 'This is called tinning. A thin layer of solder on both parts makes them join quickly later.',
    how: ['Set the iron to about 400 °C and use a wide tip.', 'Hold the tip against the side of the cup and count to three or four.', 'Feed solder into the cup until it is about half full.'],
    why: 'The brass cup is thick and takes a lot of heat. A thin tip or a cool iron needs so long that the plastic melts before the solder does.',
  },
  {
    art: 'xt_3', title: 'Tin the wires', alt: 'A soldering iron and solder on the bare end of the black wire. The red wire is already silver',
    say: 'The copper threads drink the solder. When the end is silver all the way round, it is ready.',
    how: ['Twist the copper threads together.', 'Heat the copper from below and touch the solder to the top.', 'Stop when the threads are silver, but you can still see them.'],
    watch: 'No single thread sticks out. One loose thread is enough to make a short.',
  },
  {
    art: 'xt_4', title: 'Join them', alt: 'The red wire goes into the plus cup of the XT60 while the iron heats it',
    say: 'Look at the plug first. A plus and a minus are moulded into the plastic. Red goes to plus, black goes to minus.',
    how: ['Heat the cup until the solder in it melts.', 'Push the wire in and keep the iron there for one or two seconds more.', 'Take the iron away and hold the wire still until the solder is hard, about five seconds.'],
    why: 'If the wire moves while the solder sets, tiny cracks form inside. It looks fine and fails in flight.',
  },
  {
    art: 'xt_5', title: 'Cover the joints', alt: 'Heat-shrink tube covering the red joint, and a second piece being pushed over the black joint',
    say: 'Bare metal on a battery plug is dangerous. The tube closes tightly around the joint when it gets warm.',
    how: ['Let the plug cool down first.', 'Push each tube over its joint, right up to the plastic.', 'Warm it with a heat gun, moving all the time.'],
    watch: 'You see no bare metal anywhere.',
  },
  {
    art: 'xt_6', title: 'Test it with the meter', alt: 'A multimeter measuring between the two pins of the finished plug. The screen shows O L',
    say: 'Two short tests tell you if the plug is safe.',
    how: ['Set the meter to continuity. Touch both pins of the plug: it must stay silent and show OL.', 'Touch one pin and the far end of its own wire: it must beep.', 'Pull each wire firmly. Nothing may move.'],
    watch: 'Battery side: use the plug with its metal hidden inside, so nothing can touch it by accident.',
  },
]

const PACK = [
  {
    art: 'pk_1', title: 'Choose six equal cells', alt: 'Six blue lithium-ion cells in a row, each marked 3.62 volts, beside a multimeter that also shows 3.62',
    say: 'All cells must be the same brand, the same type and new, and they must have nearly the same voltage.',
    how: ['Measure every cell with the meter on DC voltage.', 'Use cells that differ by no more than about 0.02 V.', 'Do not use cells from old laptops, or cells with a torn wrapper.'],
    why: 'In a chain, the weakest cell is empty first and gets full first. It is pushed too far each time, and that is how packs fail.',
  },
  {
    art: 'pk_2', title: 'Put them in the holder, turned around in turn', alt: 'Six cells in a black holder. Plus and minus alternate',
    say: 'Plus up, plus down, plus up. So a short strip can join the plus of one cell to the minus of its neighbour.',
    how: ['Stick an insulating paper ring on the plus end of each cell.', 'Place the cells one after the other and say plus or minus aloud.', 'Take a photo and compare it with your drawing.'],
    danger: true,
    watch: 'The whole metal can of a cell is minus, right up to the edge of the plus end. Only the paper ring and the wrapper separate them.',
  },
  {
    art: 'pk_3', title: 'Lay the nickel strips', alt: 'Nickel strips joining pairs of cells on top of the holder',
    say: 'Five strips join the six cells into one chain. That is what 6S means: six cells in series.',
    how: ['Cut the strips and round their corners.', 'Lay one strip at a time. Cover the others with tape.', 'Check the current the strip may carry. For a strong motor, use double strips or copper.'],
    danger: true,
    watch: 'Take off rings, watches and chains. Work with plastic tools on a table without metal.',
  },
  {
    art: 'pk_4', title: 'Spot-weld, never solder', alt: 'The two copper tips of a spot welder press a nickel strip onto a cell, with a small spark',
    say: 'A spot welder sends a very short, strong current through two copper tips. It joins the strip to the cell in a few thousandths of a second.',
    how: ['Try the welder on spare strip first. Pulled apart, the nickel should tear and the weld should hold.', 'Press both tips down firmly and make four to six points on each cell.', 'Wear safety glasses.'],
    danger: true,
    watch: 'Never put a soldering iron on a cell. The heat damages the seal and the layers inside, and the cell can catch fire later.',
  },
  {
    art: 'pk_5', title: 'Main wires and balance wires', alt: 'The pack lying on its side with a red and a black main wire, a yellow XT60 plug and seven thin balance wires with a white plug',
    say: 'The thick wires carry the current. The seven thin wires let the charger see each cell.',
    how: ['Solder the thick wires to the nickel strips before you weld those strips on.', 'Balance wire 1 goes to the minus of the pack. Each next wire goes one cell further, and wire 7 goes to the plus.', 'Measure between neighbouring pins of the balance plug. Each pair must show one cell, about 3.6 V.'],
    danger: true,
    watch: 'Never let the ends of the two main wires touch. Cover one while you work on the other.',
  },
  {
    art: 'pk_6', title: 'Wrap it, label it, charge it with care', alt: 'The finished battery pack in blue wrap with a label: 6S 21.6 volts, lithium-ion, 5000 milliampere hours',
    say: 'Insulating sheet on both ends, then a tight wrap around everything. Write the date, the cell type and 6S on it.',
    how: ['Set the charger to Li-ion, 6S, balance charge. It stops at 4.2 V for each cell.', 'Charge slowly the first time, on a surface that cannot burn, and stay in the room.', 'Check after charging that all cells have the same voltage and that none is warm.'],
    watch: 'Store it at about 3.6 to 3.8 V for each cell, not full.',
  },
]

export const Xt60Story = () => <PictureStory steps={XT60} />
export const PackStory = () => <PictureStory steps={PACK} />

const T = 46
function PackDrawing({ s, p }) {
  const w = s * T
  const left = (460 - w) / 2 + 20
  return (
    <svg viewBox={`0 ${112 - (p * T) / 2} 500 ${p * T + 140}`} role="img" aria-label={`${s} cells in a row, ${p} side by side`}>
      {Array.from({ length: s }, (_, i) => Array.from({ length: p }, (_, j) => {
        const cx = left + i * T + T / 2
        const cy = 170 - ((p - 1) * T) / 2 + j * T
        return <g key={`${i}-${j}`}><circle cx={cx} cy={cy} r={T / 2 - 3} className={styles.cell} data-up={i % 2 === 0 || undefined} /><text x={cx} y={cy + 6} className={styles.onDark}>{i % 2 === 0 ? '+' : '−'}</text></g>
      }))}
      {Array.from({ length: s - 1 }, (_, i) => <rect key={i} x={left + i * T + T / 2 - 4} y={170 - (p * T) / 2 - (i % 2 ? -(p * T) - 6 : 16)} width={T + 8} height="10" rx="3" className={styles.metal} />)}
      <text x="250" y={170 + (p * T) / 2 + 62} className={styles.under}>{s} in series, {p} in parallel: {s}S{p}P</text>
    </svg>
  )
}

export function PackMaker() {
  const [kind, setKind] = useState('energy')
  const [s, setS] = useState(6)
  const [p, setP] = useState(1)
  const r = pack(kind, s, p)
  return (
    <Scene
      name="Plan your own pack"
      title="Plan your own pack"
      say="Cells in a row add their volts. Cells side by side add their capacity and the current they can give."
      picture={(
        <div className={styles.plan}>
          <PackDrawing s={s} p={p} />
          <dl>
            <div><dt>Voltage</dt><dd>{r.nominal.toFixed(1)} V</dd></div>
            <div><dt>Full</dt><dd>{r.full.toFixed(1)} V</dd></div>
            <div><dt>Capacity</dt><dd>{r.mah} mAh</dd></div>
            <div><dt>Steady current</dt><dd>{r.amps} A</dd></div>
            <div><dt>Cells</dt><dd>{r.count}, about {r.grams} g</dd></div>
            <div><dt>Balance wires</dt><dd>{r.wires}</dd></div>
          </dl>
        </div>
      )}
      moreLabel="Li-ion or LiPo?"
      more={<p>A Li-ion pack stores more energy for its weight, so it is good for long, calm flights. A LiPo gives far more current at once, so racers and freestyle pilots use LiPo. A 5-inch drone at full throttle can ask for more than 100 A. The pack you plan here must be able to give what your motors ask for.</p>}
    >
      <Options label="Cell" value={kind} onChange={setKind} options={Object.entries(CELLS).map(([id, c]) => ({ id, label: c.name, note: `${c.amps} A steady` }))} />
      <Slider label="In series (S)" value={s} min={2} max={8} onChange={setS} format={(v) => `${v}S`} />
      <Slider label="In parallel (P)" value={p} min={1} max={4} onChange={setP} format={(v) => `${v}P`} />
      <p className={styles.small}>Each cell: {CELL.nominal} V normal, {CELL.full.toFixed(1)} V full, about {CELL.empty.toFixed(1)} V empty. Always use the numbers from the data sheet of your own cell.</p>
    </Scene>
  )
}
