// The facts behind the "Build a drone" track: how hot, which pad, which battery. Plain data and arithmetic, checked by workbench.test.mjs.
// The pads come from our own board files, so a drawing can never point at a pad that is not there.
import { EGIRE } from '../Simulator/bench/boards/egire.js'

const [FC, ESC] = EGIRE
export const BOARDS = { fc: FC, esc: ESC }

/** Where a pad is on the picture of its board, from 0 to 1. The back is drawn as you see it when you turn the board over. */
export function spot(board, id, face = 'front') {
  const { pads, art } = BOARDS[board]
  const p = pads.find((x) => x.id === id)
  if (!p) return null
  const { x, y } = p.to ?? p
  const across = (x - art.box.x) / art.box.w
  return { x: face === 'back' ? 1 - across : across, y: (y - art.box.y) / art.box.h }
}

// ---- the iron. Temperatures in °C for solder with lead (63/37), time in seconds on one joint
export const JOINTS = [
  { id: 'signal', label: 'Small signal pads', where: 'Receiver, GPS, camera, LED', heat: [320, 350], tip: 'Small chisel, 1 to 2 mm', time: '1 to 2 seconds', wire: '28 to 30 AWG', say: 'The pads are tiny and sit close together. Little heat, a short touch and very little solder.' },
  { id: 'motor', label: 'Motor wires', where: 'Twelve pads on the ESC', heat: [340, 370], tip: 'Chisel or bevel, 2 to 3 mm', time: '2 to 4 seconds', wire: '18 to 20 AWG', say: 'The pad is bigger and joined to a lot of copper. A wide tip brings the heat in quickly, so you can leave quickly.' },
  { id: 'power', label: 'Battery wires', where: 'Plus and minus on the ESC, XT60', heat: [380, 420], tip: 'Wide chisel, 4 to 5 mm', time: '4 to 8 seconds', wire: '12 to 14 AWG', say: 'Thick wire and thick copper drink the heat. Use the widest tip you have. This is the one joint where a weak iron fails.' },
]
export const TOO_HOT = 450 // the flux burns at once and pads come off
export const LEAD_FREE = 30 // lead-free solder wants about this much more

// ---- which wire goes where. [name on the part, pad on our flight controller, colour, why]
export const JOBS = {
  receiver: {
    part: 'ELRS receiver', face: 'back',
    wires: [
      ['TX', 'B.RX6', 'signal', 'The receiver talks here, and the flight controller listens. So TX goes to RX.'],
      ['RX', 'B.TX6', 'signal2', 'The way back: battery voltage and link quality go to your radio. So RX goes to TX, with the same number, 6.'],
      ['5V', 'B.5V', 'plus', 'Small receivers run on 5 V. Never give them battery voltage.'],
      ['GND', 'B.GND', 'minus', 'Ground. Without it no signal can be read, even if everything else is right.'],
    ],
  },
  dji: {
    part: 'DJI air unit', face: 'front',
    wires: [
      ['Power', 'HD.10V', 'plus', 'The 10 V output of the flight controller. It is clean and strong enough for an air unit. Read the voltage of your own unit first.'],
      ['GND', 'HD.GND', 'minus', 'Ground for the power.'],
      ['RX', 'HD.TX1', 'signal', 'The flight controller sends the numbers you see in the goggles. TX of the controller goes to RX of the unit.'],
      ['TX', 'HD.RX1', 'signal2', 'The unit answers here. RX and TX cross again, on UART 1.'],
      ['GND 2', 'HD.GND-2', 'minus', 'A second ground, beside the control signal.'],
      ['SBUS', 'HD.RX5', 'signal3', 'Only used when you fly with a DJI radio. With an ELRS receiver, leave this wire out and cover its end.'],
    ],
  },
  vtx: {
    part: 'Analog VTX', face: 'back',
    wires: [
      ['+', 'B.10V', 'plus', 'Power from the 10 V output. Check the label of your VTX: some small ones take only 5 V.'],
      ['GND', 'B.GND-3', 'minus', 'Ground, right beside the 10 V pad.'],
      ['VIDEO', 'B.VTX', 'signal', 'The picture leaves the flight controller here, with the numbers already written on it.'],
      ['SmartAudio', 'B.TX7', 'signal2', 'One thin wire to a free TX pad. With it you change channel and power from the menu in your goggles.'],
    ],
  },
  camera: {
    part: 'Analog camera', face: 'back',
    wires: [
      ['VIDEO', 'B.CAM', 'signal', 'The picture goes into the flight controller here. It writes the battery voltage on it and sends it on to the VTX.'],
      ['+', 'B.CAMPWR', 'plus', 'The power pad for the camera. Compare its voltage in the data sheet with the label on the camera.'],
      ['GND', 'B.GND-2', 'minus', 'Ground. Use the pad next to the video pads, so the picture stays clean.'],
    ],
  },
  gps: {
    part: 'GPS with compass', face: 'front',
    wires: [
      ['5V', 'GPS.5V', 'plus', 'GPS modules run on 5 V. On many boards this pad also has power from USB, so you can test on the table.'],
      ['GND', 'GPS.GND', 'minus', 'Ground.'],
      ['RX', 'GPS.TX3', 'signal', 'The flight controller sets the GPS up through this wire.'],
      ['TX', 'GPS.RX3', 'signal2', 'The position comes in here. TX to RX, as always.'],
      ['SDA', 'GPS.SDA', 'signal3', 'Data of the compass. SDA goes to SDA: these two do not cross.'],
      ['SCL', 'GPS.SCL', 'signal3', 'Clock of the compass. SCL goes to SCL.'],
    ],
  },
}

// ---- the cable between the flight controller and the ESC
const plug = (board) => BOARDS[board].pads.filter((p) => p.plug === 'ESC').map((p) => p.label)
export const LINK = { fc: plug('fc'), esc: plug('esc'), other: ['VBAT', 'GND', 'CURR', 'TLM', 'M4', 'M3', 'M2', 'M1'] }

const same = (a, b) => a === b || (a === 'RX4' && b === 'TLM') // the ESC talks on TLM, the controller listens on a spare RX

/** A straight cable joins pin 1 to pin 1, pin 2 to pin 2 and so on. What happens on each pin? */
export function straight(fc, esc) {
  return fc.map((a, i) => ({ fc: a, esc: esc[i], state: same(a, esc[i]) ? 'good' : a === 'VBAT' || esc[i] === 'VBAT' ? 'burn' : 'wrong' }))
}

// ---- does this battery fit this drone? For 5-inch propellers
const range = ESC.specs.join(' ').match(/(\d)S to (\d)S/).slice(1).map(Number) // what our own ESC takes
export const ESCS = {
  small: { name: 'A small ESC', cells: [3, 4], amps: 45 },
  er60: { name: 'EGIRE ER60', cells: range, amps: 60 },
  big: { name: 'An 8S ESC', cells: [4, 8], amps: 60 },
}
export const PACKS = {
  race: { name: '1300 mAh, 100C', mah: 1300, c: 100 },
  cheap: { name: '1300 mAh, 45C', mah: 1300, c: 45 },
  ion: { name: '4000 mAh Li-ion, 8C', mah: 4000, c: 8 },
}
export const PEAK = 38 // A that one 2207 motor asks for at full throttle, for a moment
const FAST = 52000 // turns a minute, without a propeller, where a 5-inch motor starts to overheat
const SLOW = 36000

export function match({ esc, cells, kv, pack }) {
  const e = ESCS[esc]
  const p = PACKS[pack]
  const volts = cells * 4.2
  const rpm = kv * volts
  const gives = (p.mah / 1000) * p.c
  const asks = 4 * PEAK
  const out = []
  if (cells > e.cells[1]) out.push(['bad', `Too much voltage. This ESC takes ${e.cells[1]}S at most, and a full ${cells}S has ${volts.toFixed(1)} V. It burns when you plug in.`])
  else if (cells < e.cells[0]) out.push(['bad', `Too little voltage. This ESC starts at ${e.cells[0]}S.`])
  else out.push(['good', `The voltage fits: ${volts.toFixed(1)} V full, and the ESC takes ${e.cells[0]}S to ${e.cells[1]}S.`])
  if (rpm > FAST) out.push(['bad', `${kv} KV is too fast for ${cells}S. The motors pull far too much current and get hot. Take a lower KV or fewer cells.`])
  else if (rpm < SLOW) out.push(['warn', `${kv} KV is slow on ${cells}S. It is safe, but the drone feels weak.`])
  else out.push(['good', `${kv} KV suits ${cells}S on 5-inch propellers.`])
  if (gives < asks * 0.35) out.push(['bad', `The pack can give about ${Math.round(gives)} A. Four motors can ask for ${asks} A. The voltage collapses and the drone may fall.`])
  else if (gives < asks * 0.75) out.push(['warn', `The pack can give about ${Math.round(gives)} A. Fly gently: at full throttle the motors ask for ${asks} A.`])
  else out.push(['good', `The pack can give about ${Math.round(gives)} A, enough for short full throttle.`])
  out.push([PEAK <= e.amps ? 'good' : 'bad', `One motor asks for up to ${PEAK} A, and the ESC gives ${e.amps} A to each.`])
  return { volts, rpm, gives, lines: out, tone: out.some(([t]) => t === 'bad') ? 'bad' : out.some(([t]) => t === 'warn') ? 'warn' : 'good' }
}

// ---- the data sheets, line by line
export const SHEETS = {
  esc: {
    name: 'ESC', title: 'EGIRE ER60 4-in-1',
    rows: [
      ['Input', '3S to 6S', 'The battery it survives. S is the number of cells. 6S is the end: a 7S or 8S pack destroys it.', 'It decides your battery.'],
      ['Current', '60 A per motor', 'What it can give each motor. Take an ESC with more than your motor asks for at full throttle.', 'It decides your motors.'],
      ['Mounting', '30.5 x 30.5 mm', 'The distance between the holes. The flight controller and the frame must have the same. The other common size is 20 x 20 mm.', 'It decides your frame.'],
      ['Firmware', 'AM32, DShot300 and DShot600', 'The program in the ESC, and the language it understands. Choose the same DShot in Betaflight.', 'You need it in the setup.'],
      ['Pads', 'M1 to M4, BAT+, BAT-, CAP', 'Three pads for each motor, two big pads for the battery and two for the capacitor. Find them on the drawing before you heat the iron.', 'It tells you where to solder.'],
      ['Plug', 'GND VBAT M1 M2 M3 M4 CURR TLM', 'The order of the pins, from pin 1. This is the line that burns the most boards, because every brand has its own order.', 'Compare it with the flight controller.'],
      ['BEC', 'None listed', 'A BEC makes 5 V from the battery. If the ESC has none, the flight controller must make its own 5 V.', 'It decides who feeds the small parts.'],
    ],
  },
  fc: {
    name: 'Flight controller', title: 'EGIRE ER-H7',
    rows: [
      ['Processor', 'STM32H743', 'The brain. F4 is enough for a simple build, F7 and H7 have more room for extras such as GPS and logging.', 'It decides which firmware file you load.'],
      ['Gyro', 'ICM-42688-P', 'The sensor that feels every turn. Keep it soft on its rubber and clean from solder and flux.', 'You mount the board gently.'],
      ['5 V output', '2.5 A', 'For the receiver, GPS, LEDs and buzzer. Add up what they need and stay below it.', 'It decides how many small parts you may add.'],
      ['10 V output', '2 A, switched', 'For the video system. It is cleaner than battery voltage, and you can switch it off.', 'It feeds your VTX or air unit.'],
      ['UARTs', '8', 'A UART is a pair of pads, TX and RX, for one talking part. Receiver, video and GPS each need one.', 'Write down who gets which number.'],
      ['Mounting', '30.5 x 30.5 mm', 'The same holes as the ESC, so both stand on the same four screws.', 'They fit together as a stack.'],
      ['Plug', 'GND VBAT M1 M2 M3 M4 CURR RX4', 'The cable to the ESC. Put this line under the plug line of the ESC and compare name by name.', 'All eight must match before you plug in.'],
    ],
  },
}
