import { useState } from 'react'
import { Chapter, Choices, Lab, Plot, Readout, Slider } from '../../DroneHardware/parts.jsx'
import { polyline, scale, useClock, useLive } from '../../DroneHardware/labHelpers.js'
import Scene3D from '../../DroneHardware/widgets/Scene3D.jsx'
import dh from '../../DroneHardware/DroneHardware.module.css'
import FlowLegend from '../FlowLegend.jsx'
import { createAirflow } from '../scenes.js'
import { ForcesCheck, LawsScene, RaceScene, TwistScene } from './ForcesScenes.jsx'
import ForcesStory from './ForcesStory.jsx'
import {
  G, discArea, idealHoverPower, inducedVelocity, propellerPower, propellerThrust, tipMach, tipSpeed, weight,
} from '../physics.js'

const PROP_INCH = 25.4

function PropellerLab() {
  const clock = useClock()
  const [view, setView] = useState('speed')
  const [inches, setInches] = useState(5)
  const [rpm, setRpm] = useState(16000)
  const rho = 1.225
  const D = (inches * PROP_INCH) / 1000
  const rps = rpm / 60
  const thrust = propellerThrust({ rho, rps, diameterM: D })
  const area = discArea(D)
  const vi = inducedVelocity(thrust, rho, area)
  const shaft = propellerPower({ rho, rps, diameterM: D })
  const state = useLive({ diameterMm: D * 1000, vi, thrustN: thrust, spin: rps * 0.12, mode: view, paused: !clock.playing })
  const jump = thrust / area // the pressure step across the disc, in pascals
  const pushDown = rho * area * vi // kilograms of air thrown down every second
  // the least power to hover a 1 kg drone on four propellers of each size
  const x = scale(3, 10, 52, 584)
  const y = scale(0, 220, 150, 12)
  const curve = Array.from({ length: 36 }, (_, i) => { const d = 3 + i * 0.2; return [d, idealHoverPower(weight(1), rho, discArea(d * PROP_INCH / 1000, 4))] })
  const here = idealHoverPower(weight(1), rho, discArea(D, 4))
  return (
    <Lab
      title="How a propeller makes thrust"
      clock={clock}
      everyday={{ art: 'ev_balloon', alt: 'A balloon flying up while air rushes out of it downwards', title: 'Let go of a balloon', text: 'Blow up a balloon and let it go. Air shoots out one way and the balloon flies the other way.', drone: 'A propeller does the same thing without a balloon. It throws air down all the time, and the drone is pushed up.' }}
      idea={<>A propeller is a spinning wing. Each blade bites into the air and throws it downward. By Newton's third law, throwing air down pushes the drone up. This picture shows the air the way an engineer's flow simulation (CFD) does. The coloured lines are <b>streamlines</b>: the path a bit of air follows, coloured by its speed. The coloured sheet behind them is a slice through the air. The air is drawn in slowly from above, where the pressure is <b>lower</b> than in the room. It speeds up through the disc, and leaves as a <b>narrower, faster stream</b> where the pressure just below the propeller is <b>higher</b>. That pressure difference across the disc, spread over its area, is the thrust.</>}
      figure={(
        <div className={dh.stackTight}>
          <Scene3D create={createAirflow} stateRef={state} view={[300, 190, 300]} target={[0, -50, 0]} floorY={-395} minDistance={120} maxDistance={700} label="A propeller pulling air down through its disc, drawn as streamlines coloured by air speed" />
          <FlowLegend mode={view} speedMax={2.1 * vi} pressureMax={1.5 * rho * vi * vi} />
          <Plot width={600} height={170} top={12} bottom={38} x={x} y={y} xTicks={[3, 5, 7, 10]} yTicks={[0, 100, 200]} xLabel="propeller size (inches)" yLabel="W" label="The least power to hover a 1 kilogram drone, for each propeller size">
            <polyline points={polyline(curve.map(([d, p]) => [x(d), y(p)]))} className={dh.accentLine} />
            <circle cx={x(inches)} cy={y(here)} r="7" className={dh.goodFill} />
            <text x="60" y="30" fontSize="11" className={dh.label}>power to hover a 1 kg drone on 4 propellers</text>
          </Plot>
        </div>
      )}
      caption="Blue is slow air, red is the fastest. Switch to pressure to see suction (blue) above the propeller and a push (red) just below it. The chart shows why long-range builds use big, slow propellers: a bigger disc moves more air more gently, which wastes less power."
      controls={(
        <>
          <Choices label="Colour the air by" options={[{ id: 'speed', label: 'Air speed' }, { id: 'pressure', label: 'Pressure' }]} value={view} onChange={setView} />
          <Slider label="Propeller diameter" value={inches} min={3} max={10} step={0.5} onChange={setInches} format={(v) => `${v.toFixed(1)} inch`} />
          <Slider label="Motor speed" value={rpm} min={8000} max={40000} step={500} onChange={setRpm} format={(v) => `${v.toLocaleString('en-IN')} rpm`} />
          <Readout items={[
            { label: 'Thrust (one propeller)', value: `${thrust.toFixed(1)} N`, tone: 'good' },
            { label: 'Same as lifting', value: `${Math.round((thrust / G) * 1000)} g` },
            { label: 'Air speed through disc', value: `${vi.toFixed(1)} m/s` },
            { label: 'Fast stream below', value: `${(2 * vi).toFixed(1)} m/s (${Math.round(2 * vi * 3.6)} km/h)` },
            { label: 'Pressure step across the disc', value: `${jump.toFixed(0)} Pa`, tone: 'good' },
            { label: 'Air thrown down each second', value: `${pushDown.toFixed(2)} kg` },
            { label: 'Shaft power', value: `${shaft.toFixed(0)} W` },
            { label: 'Tip speed', value: `${tipSpeed(rps, D).toFixed(0)} m/s`, tone: tipMach(rps, D) > 0.7 ? 'bad' : 'good' },
          ]} />
        </>
      )}
      missions={[
        { text: 'Make this one propeller lift 700 g.', done: thrust / G >= 0.7, after: 'Faster blades throw more air down each second, so the push grows.' },
        { text: 'Lift 700 g again, with the motor below 15,000 rpm.', done: thrust / G >= 0.7 && rpm < 15000, after: 'A bigger propeller does the same job slowly, and needs less power for it.' },
        { text: 'Colour the air by pressure. What do you see above and below the propeller?', done: view === 'pressure', after: 'Blue above pulls up and red below pushes up. The difference is the thrust.' },
      ]}
      notice={[
        <>Switch to <b>Pressure</b>: the pressure step across the disc is the thrust divided by the disc area. A bigger disc needs a smaller step for the same thrust.</>,
        <>Double the motor speed and thrust becomes <b>four times</b> bigger, but the power needed becomes <b>eight times</b> bigger. Speed is expensive.</>,
        <>Double the diameter and thrust grows sixteen times (D⁴), which is why a bigger propeller can turn slower and still lift more.</>,
        <>The tip speed turns red above about 0.7 of the speed of sound (about 240 m/s): blade tips get noisy and lose efficiency.</>,
      ]}
    />
  )
}

export default function Forces() {
  return (
    <Chapter
      id="forces"
      kicker="Chapter 1 · Forces and thrust"
      title="What holds a drone in the air"
      lead="Every drone motion comes from four forces: weight, thrust, drag and lift. Start with the simplest one, hovering, then see where thrust really comes from."
    >
      {/* guess, play, then explain. The earlier text is kept word for word behind the "Explain it" and "Show the formula" buttons */}
      <ForcesStory />
      <PropellerLab />
      <RaceScene />
      <LawsScene />
      <TwistScene />
      <ForcesCheck />
    </Chapter>
  )
}
