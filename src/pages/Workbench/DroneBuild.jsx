// The "Build a drone" track: from choosing an iron to the first time the battery goes in. Read it before the Wiring Lab.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check as Tick, X } from 'lucide-react'
import { Check, Options, Scene } from '@components/lesson/Scene.jsx'
import { ART } from '@config/academy'
import { Chapter } from '../DroneHardware/parts.jsx'
import { BatteryMatch, Connect, DataSheet, Harness, HeatGuide, MotorMap } from './BuildLabs.jsx'
import { PictureStory } from './Stories.jsx'
import { small } from '@lib/img'
import styles from './Build.module.css'

const Picture = ({ art, alt }) => <img {...small(ART(art), 559)} alt={alt} loading="lazy" />

/* ---- the two things you can build ---- */

export function TwoTracks() {
  return (
    <section className={styles.block} data-lesson="Two things to build">
      <h3>Two things to build</h3>
      <p>Everybody starts with the tools, the multimeter and the soldering station. After that there are two tracks. Read a track to its end before you heat an iron.</p>
      <div className={styles.ways}>
        <Link to="#xt60"><img {...small(ART('pk_6'), 445)} alt="" loading="lazy" /><b>Build a battery</b>Solder an XT60 plug, then see how six cells become one 6S pack.</Link>
        <Link to="#iron"><img {...small(ART('bd_4'), 445)} alt="" loading="lazy" /><b>Build a drone</b>Motors, ESC, flight controller, receiver, video and GPS: every joint, in the order you make it.</Link>
      </div>
    </section>
  )
}

/* ---- the iron ---- */

const IRONS = [
  { id: 'station', label: 'Station with a display', good: true, say: 'The best choice for a class or a home bench. Take 60 W or more, a temperature you can set, and tips you can change. It holds its heat when it touches thick wire.' },
  { id: 'smart', label: 'Smart iron, USB-C', good: true, say: 'Small, quick and good enough for a whole drone. It needs a strong supply: 60 W or more. With a weak phone charger it cannot do the battery wires.' },
  { id: 'cheap', label: 'Plain iron, no control', good: false, say: 'It is always too hot for small pads and too weak for thick wire. You cannot set the temperature, so you cannot learn from it. Leave it.' },
  { id: 'gun', label: 'Soldering gun', good: false, say: 'Made for pipes and thick cable. It is too big and too hot, and it can kill the chips on a flight controller. Never use it on a board.' },
]
function ChooseIron() {
  const [id, setId] = useState('station')
  const iron = IRONS.find((x) => x.id === id)
  return (
    <Scene
      name="Which soldering station"
      title="Which iron should you take?"
      say={<><b>{iron.good ? 'Yes.' : 'No.'}</b> {iron.say}</>}
      picture={<Picture art="bd_tips" alt="Three soldering tips on a block. The flat chisel tip and the slanted bevel tip have a green tick. The needle tip has a red cross" />}
      moreLabel="Which tip and which solder?"
      more={<><p><b>Tip:</b> a flat chisel or a slanted bevel. Both touch the pad with a wide face, so the heat gets in. A needle tip touches only one point, and the pad stays cold.</p><p><b>Solder:</b> 63/37 tin and lead with flux inside, 0.6 to 0.8 mm thick. It melts at 183 °C and sets at once. Wash your hands afterwards.</p><p><b>Keep the tip silver:</b> wipe it on brass wool, put a little fresh solder on it, and switch the iron off when you take a break.</p></>}
    >
      <Options label="Iron" value={id} onChange={setId} options={IRONS} />
    </Scene>
  )
}
export function IronChapter() {
  return (
    <Chapter id="iron" kicker="Build a drone · 1" title="The right iron and the right heat" lead="A drone has about forty joints. Three sizes of joint need three different settings. Set the iron before you touch the board.">
      <ChooseIron />
      <HeatGuide />
      <Check
        questions={[
          { ask: 'The solder does not flow on the battery pad at 400 °C. What do you try first?', options: ['Turn it up to 480 °C', 'A wider tip and some flux', 'Press harder'], right: 1, why: 'A wide tip carries more heat into the pad. Flux cleans the metal.', hint: 'The number on the display is not the problem.' },
          { ask: 'Which setting is right for a receiver pad?', options: ['320 to 350 °C', '400 to 420 °C'], right: 0, why: 'Small pads need little heat and a short touch.', hint: 'The pad is about 1 mm wide.' },
        ]}
        remember={['60 W or more, with a temperature you can set.', 'Chisel or bevel tip, never a needle.', 'Small pads 320 to 350, motors 340 to 370, battery 380 to 420 °C.', 'If it does not flow: wider tip and flux, not more heat.']}
      />
    </Chapter>
  )
}

/* ---- the data sheets ---- */

export function SheetsChapter() {
  return (
    <Chapter id="sheets" kicker="Build a drone · 2" title="Read the data sheet first" lead="Every ESC and flight controller has a page of numbers and a drawing. Ten minutes with it can save both boards. Here are the pages of our own boards, line by line.">
      <DataSheet kind="esc" question="What does the ESC sheet tell you?" />
      <DataSheet kind="fc" question="What does the flight controller sheet tell you?" />
      <Harness />
      <Check
        questions={[
          { ask: 'The sheet says 3S to 6S. May you plug in an 8S battery for one second?', options: ['Yes, if it is short', 'No, never'], right: 1, why: 'Too much voltage destroys the chips at once, faster than you can pull the plug.', hint: 'A chip needs far less than a second.' },
          { ask: 'The cable fits into both plugs. Is that enough?', options: ['Yes', 'No, compare the order of the pins'], right: 1, why: 'Brands use the same plug with a different order. Names count, not shape.', hint: 'Look at the second example above.' },
        ]}
        remember={['Voltage first, then current, then the plug.', 'Compare the pins name by name.', 'Print the drawing and mark every pad you will use.', 'Each talking part gets its own UART. Write the numbers down.']}
      />
    </Chapter>
  )
}

/* ---- the battery ---- */

export function MatchChapter() {
  return (
    <Chapter id="match" kicker="Build a drone · 3" title="Match the battery to the ESC" lead="The ESC sets the limit for the voltage. The motor decides how many cells it likes. The battery must give enough current for both. Try it here, where nothing burns.">
      <BatteryMatch />
      <Check
        questions={[
          { ask: 'Your motors are 1950 KV and your ESC takes 3S to 6S. Which battery?', options: ['4S', '6S', '8S'], right: 1, why: '6S gives this motor the speed it is made for, and the ESC takes it.', hint: 'Low KV wants more volts, up to the limit of the ESC.' },
          { ask: 'You put a 2700 KV motor from a 4S drone on 6S. What happens?', options: ['It is just faster', 'It pulls too much current and burns'], right: 1, why: 'It wants to turn half as fast again, and the current grows much more than that.', hint: 'Set it in the tool above and read the red line.' },
        ]}
        remember={['Never more cells than the ESC allows.', '5-inch: about 2300 to 2800 KV on 4S, 1600 to 2000 KV on 6S.', 'Amps = Ah times C.', 'On 6S use a capacitor for 35 V or more.']}
      />
    </Chapter>
  )
}

/* ---- the motors ---- */

const MOTOR_STEPS = [
  { art: 'bd_1', title: 'Tin the twelve pads', alt: 'A soldering iron and solder on a motor pad of the ESC. The pads that are done look like small silver hills', say: 'The ESC is screwed down or held in a clamp. Put a small silver hill on each of the twelve pads, before any wire comes near.', how: ['Set 350 °C, with a chisel or bevel tip.', 'Put a little flux on the pads.', 'Heat the pad for two seconds, feed solder into the pad, take the solder away, then the iron.'], watch: 'Each hill is shiny and stays on its own pad. Nothing touches the next pad.' },
  { art: 'bd_2', title: 'Cut, strip and tin the wires', alt: 'A motor with three black wires. Two ends are silver. A soldering iron heats the third copper end', say: 'Screw the motors to the arms first. Then lay the wires along the arm and cut them where they reach their pads, with a little spare.', how: ['Strip only 2 to 3 mm, as long as the pad.', 'Twist the threads and tin them until they are silver.', 'Cut off any thread that sticks out.'], watch: 'Use the right screws. A long screw goes into the windings and kills the motor.' },
  { art: 'bd_3', title: 'Join wire and pad', alt: 'Three motor wires lie on the ESC pads. The iron presses on the last one', say: 'Now both parts have solder. You only melt them together, so you need no new solder and both your hands are free.', how: ['Lay the silver end flat on the hill, with the plastic close to the edge of the pad.', 'Press with the flat of the tip until the wire sinks in, two to four seconds.', 'Take the iron away and hold the wire still for three seconds.'], watch: 'Pull gently. The wire must not move, and the pad must not lift.', why: 'If the wire moves while the solder sets, it cracks inside. It looks fine on the bench and comes off in the air.' },
  { art: 'bd_4', title: 'Do all four, then check', alt: 'A drone frame from above with four motors. All twelve motor wires are soldered to the ESC in the middle', say: 'Work around the drone, one motor after the other. Leave the wires a little loose, not tight like a string.', how: ['Set the meter to continuity.', 'Touch each motor pad and the battery minus pad: it must stay silent. Then each pad and battery plus: silent again.', 'Turn each motor by hand. It must turn freely, and no wire may touch the bell.'], watch: 'The three pads of one motor do beep together. They are joined through the motor, so that is right.' },
]
export function MotorsChapter() {
  return (
    <Chapter id="motors" kicker="Build a drone · 4" title="Solder the motors to the ESC" lead="Four motors, three wires each, twelve joints. After the third one your hands know it.">
      <MotorMap />
      <PictureStory steps={MOTOR_STEPS} />
      <Check
        questions={[
          { ask: 'A motor turns the wrong way. What do you do?', options: ['Swap plus and minus', 'Swap any two of its three wires, or reverse it in the setup'], right: 1, why: 'A motor has no plus and minus. The order of the three wires sets the direction.', hint: 'There are three equal wires.' },
          { ask: 'The meter beeps between a motor pad and battery minus. What now?', options: ['Normal, go on', 'Stop: solder or a thread touches something'], right: 1, why: 'That is a short. It burns the ESC the moment you plug in.', hint: 'Only the three pads of one motor may beep together.' },
        ]}
        remember={['Tin the pad, tin the wire, then join.', 'Hold still until it is hard.', 'M1 rear right, M2 front right, M3 rear left, M4 front left.', 'Check every pad against plus and minus.']}
      />
    </Chapter>
  )
}

/* ---- power and the stack ---- */

const STACK_STEPS = [
  { art: 'bd_5', title: 'Battery wires and capacitor', alt: 'The ESC with a thick red and a thick black wire to a yellow XT60 plug, and a blue capacitor on its two pads', say: 'These wires carry the current of all four motors. The capacitor beside them catches voltage spikes, which can kill the video and the flight controller.', how: ['Solder the XT60 to its wires first, as in the battery track.', 'Set 400 °C with your widest tip. Tin the two big pads and the two wires well.', 'Red to BAT+, black to BAT-. Hold each wire still until the solder is hard.', 'Capacitor: 470 to 1000 µF, 35 V or more for 6S, low ESR. The leg on the side with the stripe is minus.'], danger: true, watch: 'A capacitor the wrong way round can burst. Read plus and minus twice, and cover its bare legs.' },
  { art: 'bd_6', title: 'Flight controller on the ESC', alt: 'The flight controller stands above the ESC on orange rubber rings. A cable with eight coloured wires joins them', say: 'The flight controller stands on soft rubber rings, so the shaking of the motors does not reach its gyro.', how: ['Put the rubber rings into the holes. The arrow on the board points to the front of the drone.', 'Compare the two plug lines of the data sheets once more.', 'Push in the eight-wire cable. It goes in one way only. Do not force it.', 'Tighten the nuts only until the rubber just begins to press.'], watch: 'No solder joint of the ESC touches the board above. Leave at least 3 mm of air.', why: 'No plug on your boards? Then solder the same eight names with 28 to 30 AWG wire at 330 °C: GND to GND, VBAT to VBAT, M1 to M1, and so on.' },
]
export function StackChapter() {
  return (
    <Chapter id="stack" kicker="Build a drone · 5" title="Power, and ESC to flight controller" lead="Two thick wires, one capacitor and one small cable. This is the heart of the drone, and the place where a mistake costs the most.">
      <PictureStory steps={STACK_STEPS} />
      <Check
        questions={[
          { ask: 'What does the capacitor do?', options: ['It makes the battery last longer', 'It catches voltage spikes'], right: 1, why: 'When motors brake they push voltage back. The capacitor soaks it up.', hint: 'It sits as close as possible to the ESC.' },
          { ask: 'Why is the flight controller on rubber?', options: ['To keep it dry', 'To keep the shaking away from the gyro'], right: 1, why: 'A gyro that shakes sends wrong numbers, and the motors get hot.', hint: 'Which sensor feels every movement?' },
        ]}
        remember={['Red to BAT+, black to BAT-.', 'Stripe on the capacitor is minus.', 'Compare all eight names before you push the cable in.', 'Arrow to the front, soft on the rubber.']}
      />
    </Chapter>
  )
}

/* ---- the receiver ---- */

const RX_STEPS = [
  { art: 'bd_rx', title: 'Four thin wires', alt: 'A small receiver with four thin wires to the edge of the flight controller, and a T-shaped antenna', say: 'The receiver is hardly bigger than a fingernail. Work with a small tip and short touches.', how: ['Set 330 °C. Use 28 to 30 AWG silicone wire, about 5 cm long.', 'Tin the four pads and the four wires, then join them as you did with the motors.', 'Slide heat-shrink over the receiver, and leave the antenna plug free.'], watch: 'Look with a magnifying glass. A hair of solder between two pads is enough to stop it.' },
]
export function ReceiverChapter() {
  return (
    <Chapter id="receiver" kicker="Build a drone · 6" title="Solder the ELRS receiver" lead="ELRS means ExpressLRS. The receiver hears your radio and tells the flight controller what your thumbs do. Four wires, and one rule: TX goes to RX.">
      <Connect
        jobs={[{ id: 'receiver', label: 'ELRS receiver' }]}
        name="Receiver, wire by wire"
        title="Where does each wire go?"
        moreLabel="And then in Betaflight?"
        more={<><p>In Ports, switch on Serial RX for the UART you soldered to. Here that is UART 6. In Receiver, choose Serial and then CRSF.</p><p>Give the radio and the receiver the same binding phrase, and the same main version of ExpressLRS. Move the sticks and watch the bars move.</p></>}
      />
      <PictureStory steps={RX_STEPS} />
      <Check
        questions={[
          { ask: 'TX on the receiver goes to...', options: ['TX on the flight controller', 'RX on the flight controller', '5V'], right: 1, why: 'TX talks and RX listens. Two mouths together hear nothing.', hint: 'Think of a phone: mouth to ear.' },
          { ask: 'The receiver has light, but the sticks do nothing. What is likely?', options: ['TX and RX are swapped, or the wrong UART is on', 'The battery is empty'], right: 0, why: 'Power is there, so the signal is missing. Swapping TX and RX does no harm: change them and try again.', hint: 'Light means 5 V and ground are right.' },
        ]}
        remember={['5V, GND, TX to RX, RX to TX.', 'Same number for both: RX6 and TX6.', 'Keep the antenna away from carbon and battery wires.', 'Never switch the radio module on without its antenna.']}
      />
    </Chapter>
  )
}

/* ---- the video ---- */

const VIDEO_STEPS = [
  { art: 'bd_dji', title: 'Digital: DJI, Walksnail or HDZero', alt: 'A black video unit with two antennas and a camera. A cable with six coloured wires goes to a plug of the flight controller', say: 'The camera plugs into the unit, and one cable goes to the flight controller. Most boards have a plug for it, so there may be nothing to solder.', how: ['Read the voltage on the unit or in its manual. The DJI O4 Air Unit takes 3.7 to 13.2 V. The O4 Air Unit Pro takes 7.4 to 26.4 V.', 'Compare the plug of the cable with the plug of the board, name by name.', 'In Betaflight, choose MSP and VTX (MSP + Displayport) for that UART, so the numbers appear in the goggles.'], danger: true, watch: 'A small O4 on battery voltage of a 6S pack burns. 25 V is almost twice what it takes.' },
  { art: 'vd_camera', title: 'Analog camera: the lens', alt: 'A small black camera with a big lens. An orange ring sits behind the lens, and two brass screw holes are in the side', say: 'The lens looks forward, between the two side plates of the frame.', how: ['The brass holes in both sides take the screws that hold the camera.', 'Loosen the orange ring and turn the lens until the picture is sharp. Then tighten the ring again.', 'Tilt the camera up a little. In fast flight the drone leans forward, and the camera then looks straight ahead.'] },
  { art: 'vd_back', title: 'Analog camera: the wires', alt: 'The back of the camera. A white plug with a red, a black, a yellow and a white wire sits below the names 5V, GND, VID and OSD', say: 'The names stand beside the plug, one for each wire.', how: ['5V and GND feed the camera.', 'VID carries the picture. This is the yellow wire.', 'OSD only opens the menu of the camera. Many builders leave it free.'], watch: 'Read what your own camera takes. Some take only 5 V, others take the battery voltage.' },
  { art: 'vd_vtx', title: 'The analog VTX', alt: 'A black video transmitter with metal fins and orange rubber rings. Six wires are soldered to pads named 5V, GND, VID, +V, GND and SA', say: 'It turns the picture into a radio signal for your goggles. That makes heat, so it has metal fins.', how: ['+V and GND feed it.', 'VID is where the picture comes in.', 'SA is SmartAudio. With this wire Betaflight sets the channel and the power.', '5V and GND beside VID can feed a camera that is wired straight to the VTX.'], danger: true, watch: 'The antenna goes on first, the power comes second. Without an antenna the VTX can overheat and burn.' },
  { art: 'bd_analog', title: 'Analog: join them', alt: 'A camera and a video transmitter with a black and orange antenna, each with thin wires to the pads of the flight controller', say: 'The picture goes from the camera to the flight controller, which writes the battery voltage on it. Then it goes on to the VTX and out of the antenna.', how: ['Solder three wires for the camera: plus, ground and video.', 'Solder four for the VTX: plus, ground, video and SmartAudio.', 'In Betaflight, choose TBS SmartAudio or IRC Tramp for that UART, as the VTX manual says.'], watch: 'Video in and video out are two different pads: CAM and VTX. If you swap them the screen stays black.' },
]
export function VideoChapter() {
  return (
    <Chapter id="video" kicker="Build a drone · 7" title="Solder the video: DJI or analog" lead="First decide which system your goggles use. A DJI unit needs DJI goggles, and an analog VTX needs analog goggles. Then follow its wires.">
      <Connect
        jobs={[{ id: 'dji', label: 'DJI air unit' }, { id: 'vtx', label: 'Analog VTX' }, { id: 'camera', label: 'Analog camera' }]}
        name="Video, wire by wire"
        title="Where does each video wire go?"
        moreLabel="Why not straight from the battery?"
        more={<p>Some units accept battery voltage. But when the motors brake, the battery line jumps, and you see stripes in the picture or lose the unit. The 10 V output of the flight controller is calm. Use it when the unit accepts 10 V.</p>}
      />
      <PictureStory steps={VIDEO_STEPS} />
      <Check
        questions={[
          { ask: 'What must be on the VTX before it gets power?', options: ['Its antenna', 'The propellers', 'The goggles'], right: 0, why: 'Without an antenna the power stays inside the VTX and overheats it.', hint: 'Where should the radio power go?' },
          { ask: 'Your DJI O4 Air Unit takes 3.7 to 13.2 V. Where does it get its power on a 6S drone?', options: ['From the battery pads', 'From the 10 V output'], right: 1, why: 'A full 6S battery has 25.2 V. The 10 V output is inside the range.', hint: 'Compare 25.2 with 13.2.' },
        ]}
        remember={['Antenna first, then power. Always.', 'Read the voltage of your own unit.', 'TX to RX, also for video.', 'On the table a video unit gets hot fast. Use a fan or keep it short.']}
      />
    </Chapter>
  )
}

/* ---- GPS and the small parts ---- */

const GPS_STEPS = [
  { art: 'bd_gps', title: 'GPS: six wires, two of them for the compass', alt: 'A square GPS module with six coloured wires to a plug of the flight controller', say: 'With GPS the drone knows where it is. It can show the way home, and come back when the radio link is lost.', how: ['5V, GND, TX to RX and RX to TX are enough for the position.', 'SDA and SCL are for the compass. If your module has none, leave them out.', 'In Ports, switch on GPS for that UART. In GPS, choose UBLOX for most modules.'], watch: 'The flat ceramic side looks at the sky. Keep it far from the video antenna and the battery wires.', why: 'The compass feels magnets. Motors and battery wires make strong magnetic fields, so a compass in the middle of the drone shows the wrong way.' },
]
function SmallParts() {
  return (
    <section className={styles.block} data-lesson="Buzzer and lights">
      <h3>Buzzer and lights</h3>
      <p><b>Buzzer:</b> plus to BZ+, minus to BZ-. It helps you find the drone in high grass. A buzzer has a plus side, so look for the mark.</p>
      <p><b>LED strip:</b> 5V, GND and the pad marked LED. Follow the arrow on the strip: the signal goes in at its start. Long strips need a lot of current, so add them to your 5 V sum.</p>
      <p><b>Everything else</b> follows the same three questions. How many volts does it take? Where is its ground? Who talks and who listens?</p>
    </section>
  )
}
export function GpsChapter() {
  return (
    <Chapter id="gps" kicker="Build a drone · 8" title="Solder the GPS and the small parts" lead="By now you know the pattern: power, ground, TX to RX. The GPS adds two wires for its compass.">
      <Connect jobs={[{ id: 'gps', label: 'GPS with compass' }]} name="GPS, wire by wire" title="Where does each GPS wire go?" moreLabel="When may you trust it?" more={<p>Wait outside until it sees at least 8 satellites, before you arm. Then the home point is right. Try the rescue function first high above an open field, with your hand ready to take over.</p>} />
      <PictureStory steps={GPS_STEPS} />
      <SmallParts />
      <Check
        questions={[
          { ask: 'Which two GPS wires do not cross?', options: ['TX and RX', 'SDA and SCL'], right: 1, why: 'SDA goes to SDA and SCL to SCL. They are a shared line, not mouth and ear.', hint: 'Look at the names on both ends.' },
          { ask: 'Where is a bad place for the compass?', options: ['On a mast above the battery', 'Beside the battery wires'], right: 1, why: 'The current in the wires makes a magnetic field that is stronger than the Earth\'s.', hint: 'What does a compass feel?' },
        ]}
        remember={['5V, GND, TX to RX, RX to TX.', 'SDA to SDA, SCL to SCL.', 'Ceramic side to the sky.', 'At least 8 satellites before you arm.']}
      />
    </Chapter>
  )
}

/* ---- the first power, and the rules ---- */

const POWER_STEPS = [
  { art: 'bd_joints', title: 'Look and pull', alt: 'Four pairs of solder joints. The first pair, with smooth sloping sides, has a green tick. A cold pair, a pair with too little solder and a bridged pair have red crosses', say: 'Take a lamp and a magnifying glass. Look at every joint before any power comes near.', how: ['Good joints are smooth, with sloping sides.', 'Heat dull balls and thin joints again, with a little flux.', 'Look for bridges and loose threads. Pull every wire gently.'] },
  { art: 'xt_6', title: 'Ask the meter', alt: 'A multimeter touches the two pins of an XT60 plug. The screen shows O L', say: 'Set the meter to continuity and touch the two pins of the battery plug.', how: ['A short beep that stops is the capacitor filling up. That is fine.', 'A beep that stays is a short. Do not plug in. Find it first.', 'Check 5V against GND and 10V against GND in the same way.'], danger: true, watch: 'Never try with the battery "just to see". A LiPo gives more than 100 A into a short.' },
  { art: 'betaflight', title: 'First only USB', alt: 'A drone beside a laptop that shows the setup program', say: 'USB gives a little current and only 5 V. It wakes the flight controller without the ESC.', how: ['Connect it to Betaflight. Tilt the drone and watch the picture tilt the same way.', 'Set the Ports: who sits on which UART.', 'Move the sticks and watch the bars.'] },
  { art: 'bd_smoke', title: 'Then the battery, through a smoke stopper', alt: 'An orange battery, a smoke stopper with a green light and a drone without propellers, plugged together one after the other', say: 'A smoke stopper sits between the battery and the drone. If there is a short, it cuts the current before anything burns. The chapter before this one shows how to use it.', how: ['Propellers off. Antenna on.', 'Plug in and look: no light on the stopper that means "short", no smell, no heat.', 'The motors play their start melody. Touch the boards with a finger: warm is fine, hot is not.'], danger: true, watch: 'Smoke, smell or something hot: pull the plug at once, then look for the reason.' },
  { art: 'torque_yaw', title: 'Motors, one at a time', alt: 'A drone from above with an arrow at each propeller showing which way it turns', say: 'Still without propellers. In the Motors page, start each motor slowly.', how: ['Motor 1 must be the one at the rear right.', 'Compare each direction with the drawing on the screen.', 'Put the propellers on last, outdoors, just before the first flight.'] },
]

const DO = ['Read both data sheets before you start.', 'Hold the board in a clamp, with good light.', 'Use flux on every joint.', 'Tin the pad and the wire first.', 'Heat-shrink on the wire before you solder.', 'Clean flux away with isopropyl alcohol and a soft brush.', 'Take a photo of each step.', 'Use a smoke stopper the first time.']
const DONT = ['Do not solder with a battery or USB plugged in.', 'Do not turn the iron up when solder does not flow.', 'Do not stay longer than five seconds on a small pad.', 'Do not trust the colour of a wire. Trust the name of the pad.', 'Do not plug in a cable because it fits.', 'Do not power a VTX without its antenna.', 'Do not test motors with propellers on.', 'Do not breathe the smoke. Use a fan.']

function Rules() {
  return (
    <section className={styles.block} data-lesson="Do's and don'ts">
      <h3>Do&apos;s and don&apos;ts</h3>
      <div className={styles.twoLists}>
        <div><h4>Do</h4><ul>{DO.map((x) => <li key={x}><Tick size={20} aria-hidden="true" />{x}</li>)}</ul></div>
        <div data-tone="bad"><h4>Don&apos;t</h4><ul>{DONT.map((x) => <li key={x}><X size={20} aria-hidden="true" />{x}</li>)}</ul></div>
      </div>
    </section>
  )
}
function Practise() {
  return (
    <section className={styles.block} data-lesson="Now practise it">
      <h3>Now practise it</h3>
      <p>You have read the whole build. Next, wire a drone on the screen in the Wiring Lab. There you may burn as many boards as you like. After that, do it on a real bench with a trainer.</p>
      <Link className={styles.go} to="/wiring-lab/lessons">Open the wiring lessons <ArrowRight size={18} aria-hidden="true" /></Link>
      <p className={styles.sources}>Checked against: <a href="https://www.expresslrs.org/quick-start/receivers/wiring-up/" target="_blank" rel="noreferrer">ExpressLRS wiring guide</a>, <a href="https://www.dji.com/o4-air-unit/specs" target="_blank" rel="noreferrer">DJI O4 Air Unit specifications</a>, <a href="https://betaflight.com/docs/wiki/guides/current/Gps" target="_blank" rel="noreferrer">Betaflight GPS guide</a>, and the design files of our ER60 and ER-H7 boards.</p>
    </section>
  )
}
export function PowerChapter() {
  return (
    <Chapter id="power-up" kicker="Build a drone · 10" title="First power, and the rules" lead="Most boards die in the first second of power. Five checks, always in this order, and yours will not.">
      <PictureStory steps={POWER_STEPS} />
      <Rules />
      <Check
        questions={[
          { ask: 'What comes first?', options: ['Battery', 'Meter, then USB, then battery with a smoke stopper'], right: 1, why: 'Each step gives a little more power than the one before.', hint: 'Start with the thing that cannot burn anything.' },
          { ask: 'When do the propellers go on?', options: ['Before the motor test', 'Last of all, outdoors'], right: 1, why: 'A motor on the table can start at any moment. A propeller cuts deep.', hint: 'Nobody needs them for a test.' },
        ]}
        remember={['Look, measure, USB, smoke stopper, motors.', 'A beep that stays means stop.', 'Antenna on, propellers off.', 'If it smells, pull the plug.']}
      />
      <Practise />
    </Chapter>
  )
}
