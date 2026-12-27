// "How we designed it": one real CAD model on the stage, and a list of design steps. Each step lights the parts it is about and
// fades the rest. The facts come from the design documents in the EgireRobotics hardware folder: the Prop Design Handbook,
// the BLDC Motor Design Master Book and datasheet, the ER60 ESC developer guide and the ER-H7 flight controller HLD.
import { MODELS, clickToPick, fade, framer, glow, loadModel, ownMaterials } from './cadScenes.js'

const TAU = Math.PI * 2
const any = (...names) => names.map((n) => (n instanceof RegExp ? n : new RegExp(`^${n}`)))

// ------------------------------------------------------------------ the 5143 prop
export const PROP_STEPS = [
  { title: 'Start from the quad, not the prop', focus: [], ring: 0, chart: null,
    text: 'A prop is designed for one aircraft. Ours is for a 240 mm 5-inch freestyle quad of about 0.6 kg, on our 2207 motor at 1850 KV and a 6S battery. Freestyle wants punch and a smooth throttle more than top speed.' },
  { title: 'Diameter: the biggest that fits the frame', focus: [], ring: 64.77, chart: null,
    text: 'On a true-X frame the motors are 240 / √2 = 169.7 mm apart. A 5.1 in (129.5 mm) prop leaves 40 mm between neighbouring tips and about 7 mm to the body. Diameter is the cheapest way to efficiency, so we took the largest that clears.' },
  { title: 'Pitch: 4.3 inches', focus: [], ring: 48.58, chart: null,
    text: 'Pitch is how far the prop would screw forward in one turn: 4.3 in = 109.2 mm, a blade angle of 19.7° at 0.75 of the radius (the ring). At 30,000 rpm that is a pitch speed of 54.6 m/s, 197 km/h. More pitch would need more torque from the motor.' },
  { title: 'Three blades, widest near the middle', focus: [], ring: 25, chart: 'chord',
    text: 'Three blades give good thrust from a small disc. Each blade is widest, 15.2 mm, at r = 25 mm (the ring), and tapers to a narrow rounded tip that cuts tip loss and noise.' },
  { title: 'Airfoil and thickness', focus: [], ring: 0, chart: 'chord',
    text: 'The cross-section is a cambered NACA 4-digit airfoil, 4 % camber. It is thick at the root for strength (22 % of the chord) and thin outboard (8 %), never below 0.3 mm so it can be moulded. Round leading edge, 0.12 mm knife trailing edge.' },
  { title: 'Twist: steep at the hub, flat at the tip', focus: [], ring: 0, chart: 'beta',
    text: 'The tip moves much faster than the root, so it needs a flatter angle for the same pitch: β = atan(P / 2πr). Outboard the blade follows that curve; near the hub it blends to a flatter 26° for strength.' },
  { title: 'Check it with blade element momentum theory', focus: [], ring: 0, chart: 'thrust',
    text: 'The blade is cut into thin slices and the lift and drag of each are added up (BEM). Result: 1954 g of thrust at 30,000 rpm for 668 W, tip speed Mach 0.6. We plan with 80 % of that, 1564 g, until the thrust stand says otherwise.' },
  { title: 'Generated in Fusion, moulded in polycarbonate', focus: [], ring: 0, chart: null,
    text: 'The blade is not drawn by hand: a Fusion Python script builds it from the table of chords, thicknesses and angles, and the CCW prop is its exact mirror. Polycarbonate, injection moulded, 3.17 g. Next: a thrust-stand test against the estimate.' },
]
// the blade table from the handbook (section 16) and the performance estimate (section 17)
export const PROP_TABLE = [
  [7, 8.34, 26.2], [10, 10.35, 26.9], [15, 12.62, 28.9], [20, 14.1, 31.2], [25, 15.2, 32.6], [30, 14.97, 30.1], [35, 14.36, 26.4], [40, 13.58, 23.5],
  [45, 12.59, 21.1], [48.6, 11.71, 19.7], [50, 11.31, 19.2], [55, 9.61, 17.5], [60, 7.0, 16.2], [62.6, 5.0, 15.5], [63.9, 3.2, 15.2],
]
export const PROP_THRUST = [[10, 217], [12, 312], [14, 425], [16, 555], [18, 703], [20, 868], [22, 1050], [24, 1250], [26, 1468], [28, 1702], [30, 1954], [32, 2224], [34, 2511]]

// ------------------------------------------------------------------ the 2207 motor
export const MOTOR_DESIGN_STEPS = [
  { title: 'Start from the quad: how much thrust?', focus: [],
    text: 'Our worked example is a 700 g freestyle quad that needs 9 times its weight in thrust. 700 × 9 / 4 = 1575 g per motor. With our 5.1 × 4.3 prop that needs 36,657 rpm, 815 W and 0.212 N·m at full throttle.' },
  { title: 'Choose the KV', focus: [],
    text: 'Under load a motor runs at about 83 % of KV × volts. On 6S (23.0 V under load): 36,657 / (0.83 × 23.0) = 1922 rpm per volt. We picked the nearest standard value: 1850 KV.' },
  { title: 'Size the stator: 22 × 7 mm', focus: any('Stator'),
    text: 'Torque comes from the stator\'s size: its diameter and its height. A 22 mm × 7 mm stack is the common size for 5-inch quads, and the name 2207 says exactly that.' },
  { title: 'Choose slots and poles: 12N14P', focus: any('Stator', 'Magnet'),
    text: '12 coils and 14 magnets give a winding factor of 0.933 (how well the coils catch the magnets\' flux), low cogging, and 7 electrical turns per real turn. At 37,000 rpm the ESC must switch at about 4.3 kHz electrical.' },
  // the bell is left faded here (not focused) so the magnets inside it can be seen
  { title: 'Magnets and the air gap', focus: any('Magnet'),
    text: '14 N52SH neodymium arcs, R11.3–12.5 × 8 mm. The SH grade keeps its strength when hot. The gap to the stator teeth is only 0.3 mm, giving 0.96 tesla in the gap. The steel bell is the back iron that closes the magnetic circuit.' },
  { title: 'Turns of wire set the KV', focus: any('Stator'),
    text: 'For 6S each tooth gets 4 turns of 8 strands of 0.25 mm copper. The back-EMF calculation gives 1858 KV, right on the 1850 target. Fewer turns would give a higher KV for 4S (3 turns: 2477 KV).' },
  { title: 'Resistance and heat', focus: any('Stator', 'Phase Wires'),
    text: 'The winding is 31 mΩ between two wires. At full throttle the model gives 43 A, 994 W in, 841 W out: 87 % efficient, with 76 W lost as heat in the copper. That heat is why the bell has windows and the top has vents.' },
  { title: 'The mechanical parts', focus: any('Bearing', 'Shaft', 'C-Clip', 'Prop Nut', 'Base'),
    text: 'Two 684ZZ bearings far apart keep the shaft straight. The 5 mm titanium shaft is hollow (2 mm bore) to save weight. The base bolts on with M3 screws on 16 × 16 mm. The whole motor: 41.2 g.' },
  { title: 'Build a prototype and test it', focus: [],
    text: 'Every number so far is calculated. The plan: measure KV and back-EMF, run it on a thrust stand with our prop, log temperature, then correct the model. The datasheet marks electrical values as estimates until then.' },
]

// ------------------------------------------------------------------ the ER60 4-in-1 ESC
export const ESC_STEPS = [
  { title: 'Goals first', focus: [],
    text: 'Four motor controllers on one 30.5 mm board for 5–7 inch quads: 3–6S, 60 A class per motor, open-source AM32 firmware, and parts you can actually buy. All four channels use one identical layout, copied four times.' },
  { title: 'Power in: capacitors and a surge clamp', focus: any(/^C[1-4]1[0-2]$/, /^C(1|21|22)$/, /^D2$/),
    text: 'The battery enters on stitched pads into the inner copper planes. A 10 µF 50 V ceramic sits beside every half bridge, and an SMBJ26A TVS diode clamps spikes above about 29 V. A big electrolytic capacitor must still be soldered on: ceramics cannot soak up braking energy.' },
  { title: 'The power stage: 24 MOSFETs', focus: any(/^Q\d+$/),
    text: 'Each motor wire has a high-side switch (to battery) and a low-side switch (to ground): 6 per motor, 24 in all. Infineon BSZ018N04LS6: 40 V for margin over 25.2 V, 1.8 mΩ. High side on top, low side directly underneath, joined through the motor pad.' },
  { title: 'Gate drivers', focus: any(/^U[1-4]02$/, /^D[1-4]0[1-3]$/, /^C[1-4]0[1-3]$/, /^R[1-4](0[1-9]|1[0-2])$/), side: 'bottom',
    text: 'A 3.3 V microcontroller cannot switch a big MOSFET quickly. A TI DRV8300 per motor turns its signals into 10.5 V gate drive, with bootstrap capacitors and diodes for the high side and 4.7 Ω gate resistors to damp ringing. Most of this is on the bottom.' },
  { title: 'Four microcontrollers running AM32', focus: any(/^U[1-4]01$/),
    text: 'One STM32G071 per motor, at 64 MHz, running AM32 (BLHeli_32 is discontinued; AM32 is open source and has a stock target for this chip). It reads DShot from the flight controller and does the six-step commutation.' },
  { title: 'Sensing where the magnets are', focus: any(/^R[1-4]1[3-9]$/, /^R[1-4]2[0-2]$/),
    text: 'There is no position sensor. The ESC reads the floating wire\'s back-EMF through 10 k / 1.2 k dividers, which keep 6S below the chip\'s 3.3 V, and switches to the next step when it crosses the middle.' },
  { title: 'Measuring battery current', focus: any(/^RS\d$/, /^U3$/),
    text: 'Two 0.2 mΩ shunts in the battery negative (0.1 mΩ together) and an INA180 amplifier give 20 mV per amp to the flight controller, so Betaflight can show amps and mAh used (ibata_scale = 200).' },
  { title: 'Its own power supplies', focus: any(/^(U1|U2|L1)$/), side: 'bottom',
    text: 'A 65 V buck converter makes 10.5 V for the gate drivers; an LDO makes 3.3 V for the microcontrollers. The buck\'s enable divider keeps the ESC off below about 6.8 V.' },
  { title: 'A 6-layer board, checked by the computer', focus: [],
    text: 'Layer 1 parts and high-side FETs, 2 solid ground, 3 battery plane, 4 battery and gate drive, 5 ground, 6 parts and low-side FETs. 4542 track segments, 576 vias. The design rule check: 0 errors. Rev A has not been built yet; the bring-up plan starts on a current-limited bench supply.' },
]

// ------------------------------------------------------------------ the ER-H7 flight controller
export const FC_STEPS = [
  { title: 'Requirements', focus: [],
    text: '36 × 36 mm on the 30.5 mm stack, powered from the ESC connector, four bidirectional DShot outputs, a low-noise gyro, a barometer, 10 V and 5 V supplies, HD and analog video, 6+ UARTs, blackbox and USB-C. Each requirement has an ID (FC-01 to FC-13) and a reason.' },
  { title: 'The brain: STM32H743', focus: any(/^(U1|Y1)$/),
    text: 'A 480 MHz Cortex-M7 with 8 UARTs, supported by Betaflight, INAV and ArduPilot. The pins copy an existing Betaflight target (SPEDIXH743) exactly, so stock firmware runs with no custom build. LQFP-100: no BGA, easy to inspect.' },
  { title: 'The gyro, in a quiet zone', focus: any(/^(U2|U9)$/),
    text: 'The ICM-42688-P gyro sits at the centre of the board with its own ultra-low-noise 3.3 V regulator, at least 8 mm from the switching regulators. Flight performance depends on how clean this signal is.' },
  { title: 'Barometer, OSD and blackbox', focus: any(/^(U3|U4|U5|Y2)$/),
    text: 'A DPS310 barometer for altitude hold and GPS rescue, an AT7456E chip that draws the analog on-screen display, and 16 MB of flash to log every flight for PID and filter tuning.' },
  { title: 'The power tree', focus: any(/^(U6|U7|U8|L1|L2|Q1|D1|D2|FB1)$/),
    text: 'Two 3 A buck converters make 10 V (switchable by firmware, for the video transmitter) and 5 V (receiver, GPS, LEDs). From 5 V, two separate 3.3 V regulators: one for the digital chips, one only for the gyro, so switching noise stays away from it.' },
  { title: 'Connectors you can plug in', focus: any(/^(J[1-4]|U10|SW1)$/),
    text: 'An 8-pin connector wired 1:1 to our ER60 ESC, a 6-pin HD video connector, a GPS connector and USB-C with ESD protection. The board runs from USB alone, so you can set it up on the bench without a battery.' },
  { title: 'Six layers, routed and checked', focus: [],
    text: 'Parts on both sides, a solid ground plane under the gyro and USB, every ground pin with its own via. 0.1 mm tracks. The rule check passes with 0 errors and the board matches the schematic pin for pin (438 pins). Not yet built.' },
]

// ------------------------------------------------------------------ the frame (on the quad stage)
export const FRAME_STEPS = [
  { title: 'Start from the props and motors', focus: [],
    text: 'The frame exists to hold four motors and 5.1-inch props as stiffly and lightly as possible, with room for a 30.5 mm stack, a 19 mm camera and a 6S battery. Everything else follows from those parts.' },
  { title: 'Wheelbase: 240 mm, true X', focus: any(/Arm \(/, /^Prop/),
    text: 'Motor to opposite motor is 240 mm, so neighbouring motors are 240 / √2 = 169.7 mm apart: enough for 5.1 in props with 40 mm between the tips. True X means all four arms at the same angle, so the quad handles the same in roll and pitch.' },
  { title: 'Four 5 mm arms between two plates', focus: any(/Arm \(/, /Bottom plate/, /Middle plate/),
    text: 'The arms are 5 mm twill carbon, 18 mm wide at the body and narrower towards the 30 mm motor pads: strong where the bending is greatest, light at the tips. Two 3 mm plates clamp them, so a broken arm is changed alone.' },
  { title: 'Top plate and standoffs make a box', focus: any(/Top plate/, /Standoff/),
    text: 'A 2.5 mm top plate on eight 25 mm aluminium standoffs. Two plates held apart are far stiffer than one thick plate, the same idea as an I-beam.' },
  { title: 'Camera between side plates, tilted 20°', focus: any(/Camera side plate/, /^FPV Camera/),
    text: 'Two carbon side plates hold a 19 mm camera, tilted up 20° so the view is level when the quad leans forward. The curved slot lets you set more tilt for faster flying.' },
  { title: 'A soft-mounted 30.5 mm stack', focus: any(/^Stack/),
    text: 'Our ER60 ESC and ER-H7 flight controller sit on M3 bolts through rubber grommets, in the middle of the frame where the arms meet. The soft mounts keep motor vibration out of the gyro.' },
  { title: 'Antenna out the back, battery on top', focus: any(/^VTX Antenna/, /^Battery/),
    text: 'The video antenna leaves the back at 45°, clear of the carbon. The battery straps to the top plate through two slots, keeping the weight close to the middle.' },
  { title: 'Flat plates, cut from sheet', focus: any(/plate/, /Arm \(/),
    text: 'Every carbon part is flat, so a CNC cutter makes it from a sheet: that keeps a frame cheap and easy to repair. Worked out from the model, the frame weighs about 180 g with its screws, and the drone about 670 g with a 6S battery.' },
]

// ------------------------------------------------------------------ the stage
// state: { focus: [RegExp], side: 'top' | 'bottom' (boards), spin (turns a second), ring (mm, prop marker), picked, onPick }
// opts: { url, only (part names to keep), fill, min }
function makeViewer({ url, only, fill = 1.8, min = 60, lift = 20 }) {
  return function create({ THREE, scene, camera, controls }) {
    const turner = new THREE.Group() // turns the model about its own up axis (props)
    const holder = new THREE.Group()
    holder.rotation.x = -Math.PI / 2
    turner.position.y = lift
    turner.add(holder)
    scene.add(turner)
    let live = {}
    let parts = []
    let flip = 0
    let angle = 0
    let lastKey = ''
    let gone = false
    const frame = framer(THREE, camera, controls, { fill, min })
    const unpick = clickToPick(THREE, camera, controls.domElement, () => parts, (p) => live.onPick?.(p ? p.name : null, p?.userData))
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 96), new THREE.MeshBasicMaterial({ color: 0x3fa7ff }))
    ring.visible = false
    ring.position.z = 3
    holder.add(ring)

    loadModel(url).then((model) => {
      if (gone) return
      holder.add(model)
      for (const part of [...model.children]) {
        if (only && !only.includes(part.name)) { part.visible = false; continue }
        part.userData.isPart = true
        ownMaterials(part)
        parts.push(part)
      }
    }).catch(() => live.onError?.())

    return {
      update(state, seconds, dt) {
        live = state
        if (!parts.length) return
        const focus = state.focus?.length ? state.focus : null
        // a board turns over to show the side the step is about
        flip += ((state.side === 'bottom' ? 1 : 0) - flip) * Math.min(1, dt * 3)
        holder.rotation.x = -Math.PI / 2 + Math.PI * flip
        angle = (angle + dt * TAU * (state.spin || 0)) % TAU
        holder.rotation.z = angle
        const key = `${(state.focus || []).join()}|${state.side}`
        if (key !== lastKey) { frame.again(); lastKey = key }
        for (const part of parts) {
          const lit = focus && focus.some((r) => r.test(part.name))
          const isPicked = state.picked === part.name
          glow(part, isPicked ? '#3fa7ff' : '#ff8a1f', isPicked ? 0.6 : lit ? 0.45 + 0.2 * Math.sin(seconds * 5) : 0)
          const layer = part.userData.layer
          fade(part, !focus || lit || isPicked ? 1 : layer ? 0.45 : 0.12)
        }
        ring.visible = Boolean(state.ring)
        if (state.ring) ring.scale.setScalar(state.ring)
        frame.update(holder, dt)
      },
      dispose() {
        gone = true
        unpick()
        frame.dispose()
      },
    }
  }
}

export const createPropDesign = makeViewer({ url: MODELS.props, only: ['Prop 5143 CW'], fill: 1.8, min: 90, lift: 30 })
export const createMotorDesign = makeViewer({ url: MODELS.motor, fill: 2.6, min: 55, lift: 20 })
// boards are flat, so they need a bigger fill than the tall motor to fit the whole board in view
export const createEscDesign = makeViewer({ url: MODELS.esc, fill: 2.3, min: 60, lift: 25 })
export const createFcDesign = makeViewer({ url: MODELS.fc, fill: 2.4, min: 55, lift: 25 })

// what a clicked component on a board is, from the bill of materials
export function boardInfo(name, data = {}) {
  if (data.layer) return `${name}.`
  const what = data.desc || data.value
  return what ? `${name}: ${what}${data.maker ? ` (${data.maker} ${data.mpn})` : ''}. ${data.side === 'bottom' ? 'Bottom side.' : 'Top side.'}` : name
}
