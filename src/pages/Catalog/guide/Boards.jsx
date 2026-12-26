import { useState } from 'react'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { Slider } from '../../DroneHardware/parts.jsx'
import { wheelbase } from '@data/partGuide'
import { Propeller, Shot, Table, Verdict, Wide } from './bits.jsx'
import styles from './Guide.module.css'

const BRAINS = [
  { id: 'AIO', label: 'Whoop, cinewhoop', say: 'An all-in-one board with holes 25.5 mm apart. Brain, ESC and often the receiver share one board.' },
  { id: '20 mm', label: '3 to 4-inch', say: 'A small stack with holes 20 mm apart: the ESC board below, the flight controller above.' },
  { id: '30.5', label: '5-inch and up', say: 'The strong, common size with holes 30.5 mm apart. Room for more ports, larger pads and a blackbox memory.' },
  { id: 'Autopilot', label: 'Long range, VTOL', say: 'An autopilot flies a route by itself. It has several motion sensors, so one may fail, and plugs for GPS, compass, airspeed and telemetry.' },
]

export function FlightControllers() {
  const [id, setId] = useState('30.5')
  return (
    <>
      <Scene name="Which brain for which drone?" title="Which brain for which drone?" say={BRAINS.find((b) => b.id === id).say} picture={<Shot name="cat_fcs" alt="An all-in-one board, two flight controllers and an autopilot" mark={[id]} />}>
        <Options label="Your aircraft" options={BRAINS} value={id} onChange={setId} />
      </Scene>
      <Wide name="Before you buy a flight controller" title="Before you buy a flight controller" say="Count what you want to connect. Each device needs its own port, and a missing port cannot be added later.">
        <Table
          label="What to check on a flight controller"
          head={['Check', 'Why', 'Good choice']}
          rows={[
            ['Processor', 'Room for the program and for new versions', 'F405 for simple builds, F7 for most, H7 for autopilots and the future'],
            ['Ports (UARTs)', 'One for each: receiver, video, GPS, telemetry', '4 at least, 6 for long range'],
            ['Highest volts', 'The battery plugs straight into some boards', '6S for 5-inch. With LiHV check for 26.1 V'],
            ['Power for others', 'Camera, receiver and GPS live from the board', '5 V with 2 A or more, and 9 to 12 V for a digital video unit'],
            ['Blackbox', 'Records the flight, to find faults and to tune', '16 MB on the board, or a memory card'],
            ['Barometer and compass', 'Height and direction for GPS flying', 'Needed for long range and VTOL'],
            ['Program', 'It decides what the aircraft can do', 'Betaflight for freestyle, INAV for GPS and wings, ArduPilot or PX4 for missions and VTOL'],
          ]}
        />
      </Wide>
    </>
  )
}

// four motors as [forward, sideways] parts of the size
const SHAPES = {
  x: { label: 'X', note: 'race, freestyle', say: 'Four equal arms. The drone feels the same in every direction. The front propellers may show at the edge of the picture.', motors: [[0.707, 0.707], [0.707, -0.707], [-0.707, 0.707], [-0.707, -0.707]] },
  dead: { label: 'Deadcat', note: 'filming, far', say: 'The front arms point to the sides, so no propeller is in the picture. It turns a little less evenly. The usual choice for long range.', motors: [[0.46, 0.89], [0.46, -0.89], [-0.72, 0.69], [-0.72, -0.69]] },
  duct: { label: 'Ducts', note: 'near people', say: 'A ring around each propeller guards fingers and walls. It is heavier and catches the wind, so keep it for calm places.', motors: [[0.707, 0.707], [0.707, -0.707], [-0.707, 0.707], [-0.707, -0.707]] },
  vtol: { label: 'Wing with booms', note: 'far, with cargo', say: 'Two carbon tubes hold the four lift motors, and a wing carries the weight in cruise. The tubes must be stiff, or the motors twist against each other.', motors: [[0.72, 0.62], [0.72, -0.62], [-0.72, 0.62], [-0.72, -0.62]] },
}

function FrameTop({ shape, inches }) {
  const s = SHAPES[shape]
  const k = 0.52 * (10 / inches) ** 0.62 // the largest frame fills the picture, and a small one is still easy to see
  const base = wheelbase(inches)
  const R = (base / 2) * k
  const prop = inches * 25.4 * 0.5 * k
  const at = s.motors.map(([f, side]) => [300 + side * R, 225 - f * R])
  const body = Math.max(26, R * 0.34)
  return (
    <svg viewBox="0 0 600 470" fontSize="21" className={styles.draw} role="img" aria-label={`A ${s.label} frame for ${inches}-inch propellers, seen from above. About ${base} millimetres from motor to motor`}>
      <path d={`M300 ${225 - body}L${300 - 150} 14H${300 + 150}Z`} className={styles.view} />
      <text x="300" y="34" textAnchor="middle" className={styles.soft}>the camera sees</text>
      {shape === 'vtol'
        ? <><path d={`M20 238L300 ${225 - body * 0.5}L580 238V${238 + body * 0.55}L300 ${225 + body * 0.75}L20 ${238 + body * 0.55}Z`} className={styles.steel} />{[at[0][0], at[1][0]].map((x) => <rect key={x} x={x - 6} y={at[0][1] - 6} width="12" height={at[2][1] - at[0][1] + 12} rx="5" className={styles.carbon} />)}</>
        : at.map(([x, y], i) => <line key={i} x1="300" y1={225 + (i < 2 ? -1 : 1) * body * 0.4} x2={x} y2={y} stroke="var(--art-carbon)" strokeWidth={6 + inches} strokeLinecap="round" />)}
      <rect x={300 - body * 0.55} y={225 - body} width={body * 1.1} height={body * 2} rx={shape === 'vtol' ? body * 0.5 : 9} className={styles.carbon} />
      <rect x={300 - body * 0.38} y={225 - body * 0.35} width={body * 0.76} height={body * 1.15} rx="5" className={styles.battery} />
      <circle cx="300" cy={225 - body} r={body * 0.22} className={styles.lens} />
      {at.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={prop} className={styles.wash} />
          {shape === 'duct' && <circle cx={x} cy={y} r={prop + 5} className={styles.duct} />}
          <Propeller x={x} y={y} r={prop} blades={inches >= 7 ? 2 : 3} turn={i * 37 + 20} />
        </g>
      ))}
      <path className={styles.size} d={`M${at[0][0]} ${at[0][1]}L${at[3][0]} ${at[3][1]}`} strokeDasharray="6 6" />
      <text x="300" y="456" textAnchor="middle" className={styles.sizeName}>about {base} mm from motor to motor</text>
    </svg>
  )
}

const ARM = (inches) => (inches <= 3 ? '2.5 to 3 mm' : inches <= 4 ? '3 to 4 mm' : inches <= 5.5 ? 'about 5 mm' : inches <= 7.5 ? 'about 6 mm' : '6 to 8 mm')

export function Frames() {
  const [shape, setShape] = useState('x')
  const [inches, setInches] = useState(5)
  return (
    <>
      <Scene name="Choose the shape" title="Choose the shape of the frame" say={SHAPES[shape].say} picture={<FrameTop shape={shape} inches={inches} />}>
        <Options label="Shape" options={Object.entries(SHAPES).map(([id, s]) => ({ id, label: s.label, note: s.note }))} value={shape} onChange={setShape} />
        <div className={styles.controls}><Slider label="Propeller" value={inches} onChange={setInches} min={3} max={10} step={0.5} format={(v) => `${v} inch`} /></div>
        {shape !== 'vtol' && <Verdict>Look for a frame of about <b>{wheelbase(inches)} mm</b> with carbon arms <b>{ARM(inches)}</b> thick.</Verdict>}
      </Scene>
      <Wide name="Before you buy a frame" title="Before you buy a frame">
        <Table
          label="What to check on a frame"
          head={['Check', 'Why', 'Good choice']}
          rows={[
            ['Largest propeller', 'It sets every other part', 'Exactly your size. A gap between the tips keeps the air clean'],
            ['Arm thickness', 'Thin arms shake and break', '5 mm for 5-inch, more for larger ones'],
            ['Single arms', 'Arms break first', 'Arms you can change one by one'],
            ['Motor holes', 'Must match the motor', '16 mm for 5-inch, 19 mm for 7-inch'],
            ['Board holes', 'Must match ESC and flight controller', '30.5 or 20 mm'],
            ['Camera width', 'Cameras have three sizes', '14, 19 or 20 mm between the side plates'],
            ['Spare parts', 'You will crash', 'A frame that many people fly'],
          ]}
        />
      </Wide>
    </>
  )
}

const LINKS = [
  { id: 'analog', mark: ['Analog'], label: 'Analog', note: 'light and cheap', say: 'The picture is soft, and grows snowy bit by bit before it ends, so you are warned. Almost no delay. The lightest and cheapest way, good for whoops and racing.' },
  { id: 'digital', mark: ['Digital'], label: 'Digital', note: 'sharp picture', say: 'A clear picture, so you see thin branches and wires. The unit is heavier, costs more and gets hot without air. At the edge of its range the picture freezes suddenly. DJI, Walksnail and HDZero are three systems that do not work with each other.' },
]

export function Video() {
  const [id, setId] = useState('digital')
  return (
    <>
      <Scene name="Analog or digital?" title="Analog or digital?" say={LINKS.find((l) => l.id === id).say} picture={<Shot name="cat_video" alt="An analog camera with its transmitter, and a digital camera with its air unit" mark={LINKS.find((l) => l.id === id).mark} />}>
        <Options label="Video system" options={LINKS} value={id} onChange={setId} />
        <Verdict tone="warn">Your goggles decide first. Buy the camera and the transmitter that speak to the goggles you have.</Verdict>
      </Scene>
      <Wide name="Which video for which drone" title="Which video for which drone">
        <Table
          label="Which video system for which drone"
          head={['Aircraft', 'Take', 'Look out for']}
          rows={[
            ['Whoop, 65 to 75 mm', 'Analog all-in-one camera, or the smallest digital unit', 'Every gram costs flight time'],
            ['Cinewhoop', 'Digital, plus an action camera on top', 'Mount the action camera soft, so it does not shake'],
            ['5-inch freestyle', 'Digital, with recording in the air unit', 'Put the unit where air reaches it'],
            ['5-inch racing', 'What your race club flies', 'Low power, so pilots do not disturb each other'],
            ['7-inch and up', 'A strong transmitter and a good antenna', 'Keep the video antenna away from the GPS and the receiver'],
            ['VTOL', 'A long-range link, often with a second camera down', 'The autopilot must come home when the picture is lost'],
          ]}
        />
      </Wide>
      <Wide title="Two rules for every transmitter">
        <Verdict tone="bad">Never switch a video transmitter on without its antenna. The power has nowhere to go and burns the transmitter.</Verdict>
        <br />
        <Verdict tone="warn">Every country limits the power and the channels. Check the rules where you fly before you raise the power.</Verdict>
      </Wide>
    </>
  )
}

const RADIOS = [
  { id: 'near', mark: ['Tiny'], label: 'In a room', note: 'whoop', say: 'A receiver the size of a fingernail with a ceramic antenna. Many whoop boards already have it on board.' },
  { id: 'park', mark: ['2 antennas'], label: 'In a field', note: 'freestyle, cinewhoop', say: 'ELRS on 2.4 GHz: fast, light and cheap. Two antennas at a right angle mean that one always points well.' },
  { id: 'far', mark: ['2 antennas', 'GPS'], label: 'Far away', note: '7-inch, carrier, VTOL', say: 'A lower radio band (868 or 915 MHz, whichever your country allows) bends better around trees and hills. Add a GPS, so the drone can come home when the link is lost.' },
]

export function Radio() {
  const [id, setId] = useState('park')
  const now = RADIOS.find((r) => r.id === id)
  return (
    <>
      <Scene name="How far will you fly?" title="How far will you fly?" say={now.say} picture={<Shot name="cat_radio" alt="A radio, a tiny receiver, a receiver with two antennas and a GPS" mark={now.mark} />}>
        <Options label="Distance" options={RADIOS} value={id} onChange={setId} />
        <Verdict tone="warn">The radio and the receiver must speak the same system and the same band. An ELRS radio does not talk to a Crossfire receiver.</Verdict>
      </Scene>
      <Wide name="Sensors that bring it home" title="Sensors that bring it home">
        <Table
          label="GPS and other sensors"
          head={['Part', 'What it does', 'When you need it']}
          rows={[
            ['GPS', 'Knows the place and the speed', 'From 7-inch on, and on every drone you do not want to search for'],
            ['Compass', 'Knows where the nose points, also when hovering', 'For holding a position and for VTOL. Keep it away from power wires'],
            ['Barometer', 'Feels the height from the air pressure', 'For holding a height. Cover it with foam against wind'],
            ['Airspeed sensor', 'Measures the wind along the wing', 'On wings and VTOL. A wing needs speed through the air, not over the ground'],
            ['Telemetry', 'Sends battery, place and height to you', 'On everything that leaves your sight'],
            ['Buzzer', 'Beeps in tall grass', 'Always. It costs almost nothing'],
          ]}
        />
      </Wide>
    </>
  )
}
