// New articles about designing, building, soldering, powering and debugging a drone. The shape of a section is explained in ../posts.js.
const AUTHOR = 'EGIRE Team'
const DATE = '2026-12-25'

export const BUILD = [
  {
    slug: 'how-to-design-fpv-drone',
    category: 'Build',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'How to design an FPV drone: frame, motor, propeller and battery',
    description: 'Learn to design an FPV drone in the right order: job, propeller size, weight, thrust, motor KV, ESC and battery, with worked numbers for a 5 inch drone.',
    keywords: ['how to design a drone', 'FPV drone design', 'drone design for students', 'motor KV and propeller', 'thrust to weight ratio drone', 'drone flight time calculation', '5 inch FPV drone design'],
    cover: { id: 'exploded', alt: 'A 5 inch FPV drone pulled apart into frame, motors, propellers, ESC, flight controller and battery' },
    lesson: { to: '/drone-lab/configurator', text: 'Try your own design in the drone configurator' },
    intro: 'Good drones are designed on paper first. If you choose the parts in the right order, each choice makes the next one easy. If you start with a motor because it looks good, you will fight the drone later. Here is the order we teach, with real numbers.',
    sections: [
      {
        h: 'Step 1: write down the job',
        p: ['One sentence is enough: "It must carry an action camera for four minutes", or "It must fly inside a room without hurting anyone". The job decides the size, and the size decides nearly everything else.'],
        table: {
          head: ['Job', 'Usual propeller', 'Why'],
          rows: [
            ['Practise indoors', '1.2 to 1.6 inch, in ducts', 'Light, and the ducts protect people and walls'],
            ['Film close to people', '2.5 to 3.5 inch, in ducts', 'Smooth and safer, but less efficient'],
            ['Freestyle and racing', '5 inch', 'Strong motors, many spare parts'],
            ['Long range', '7 inch', 'A bigger, slower propeller wastes less energy'],
            ['Lifting a load', '10 inch and more', 'Large propellers lift more for each watt'],
          ],
        },
        pic: { id: 'job_design', alt: 'A 3D printer with a drone frame, a caliper, and a laptop with the same frame on its screen', caption: 'Design first, buy later. Changing a number costs nothing.' },
      },
      {
        h: 'Step 2: estimate the weight',
        p: ['Add up every part, including screws, wires and the battery. A 5 inch freestyle drone with a 6S 1300 mAh battery is often around 650 to 750 g ready to fly. Weigh real parts when you can, because shop pages often leave out the wires.'],
        tip: 'Heavy things belong in the middle. A battery far from the centre makes the drone slow to turn and harder to tune.',
      },
      {
        h: 'Step 3: decide how much thrust you need',
        p: [
          'Thrust-to-weight ratio is the total thrust of all motors divided by the weight. At 1 to 1 the drone can only just hang in the air. It needs more to climb and to turn.',
          'A camera drone is comfortable at about 2 to 1. A freestyle drone usually has 6 to 1 or more, which is why it can stop a dive so quickly.',
        ],
        pic: { id: 'four_forces', alt: 'The four forces on a flying drone: thrust up, weight down, drag back and forward pull', caption: 'Thrust must beat weight, with plenty left over for control.' },
      },
      {
        h: 'Step 4: match motor, KV and voltage',
        p: [
          'KV tells you how fast a motor spins for each volt with no load. A 1950 KV motor on a full 6S battery (25.2 V) would spin at about 49,000 turns a minute without a propeller. The propeller pulls that down a lot.',
          'High voltage goes with low KV, and low voltage with high KV. Put a 4S motor on 6S and it spins far too fast, draws far too much current and burns.',
        ],
        table: {
          head: ['5 inch drone', 'Battery', 'Usual KV'],
          rows: [['Older or cheaper builds', '4S', '2400 to 2700'], ['Most builds today', '6S', '1700 to 1950']],
        },
        pic: { id: 'motor_exploded', alt: 'A brushless motor pulled apart: bell with magnets, coils, bearings and base', caption: 'Magnets outside, coils inside. More turns of wire on the coils give a lower KV.' },
      },
      {
        h: 'Step 5: choose the ESC and the battery',
        p: [
          'The ESC must survive the battery voltage and the highest current one motor can draw. If the motor maker lists 38 A at full throttle, a 45 A or 60 A ESC leaves room.',
          'The battery must be able to give the total current. Multiply capacity in Ah by the C rating: 1.3 Ah times 100 C is 130 A on paper. Treat that number as optimistic. Our [LiPo battery guide](/blog/lipo-battery-guide) explains why.',
        ],
        pic: { id: 'pk_6', alt: 'A finished battery pack with its main plug and balance plug', caption: 'The battery is often the heaviest single part.' },
      },
      {
        h: 'Step 6: calculate the flight time',
        p: ['Energy in the battery is volts times amp-hours. A 6S 1300 mAh pack holds about 22.2 × 1.3 = 29 Wh. Use only 80 percent of it, so 23 Wh. If the drone needs 300 W on average, that gives 23 ÷ 300 = 0.077 hours, or about four and a half minutes.'],
        tip: 'A bigger battery does not always help. It adds weight, the motors work harder, and after a point the flight gets shorter.',
      },
      {
        h: 'Step 7: check the design before you buy',
        p: ['Go through this list with the data sheets open.'],
        list: ['Do the propellers clear each other and the frame?', 'Do the motor screw holes match the arm?', 'Is the stack 20 × 20, 25.5 × 25.5 or 30.5 × 30.5 mm, and does the frame have those holes?', 'Is every part rated for the battery voltage?', 'Is there a place for the antennas away from carbon, which blocks radio?', 'Can you change an arm without taking the whole drone apart?'],
        pic: { id: 'frame_assembly', alt: 'A drone frame pulled apart: plates, arms, spacers, motors and screws', caption: 'A frame with single arms is quick to repair.' },
      },
    ],
    faq: [
      { q: 'What should I choose first when I design a drone?', a: 'The job, then the propeller size. The frame, motors, ESC and battery follow from the propeller.' },
      { q: 'What thrust-to-weight ratio does a drone need?', a: 'About 2 to 1 is enough for calm camera work. Freestyle and racing drones usually have 6 to 1 or more.' },
      { q: 'Which software can I use to design a drone frame?', a: 'Any CAD program works. Fusion, FreeCAD and Onshape are common with students. Export the plates as DXF files for cutting carbon fibre.' },
    ],
  },
  {
    slug: 'solder-fpv-drone',
    category: 'Build',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'How to solder an FPV drone: temperature, motors, ESC, ELRS, VTX and GPS',
    description: 'A clear soldering guide for FPV drones: the right iron and temperature, motors to ESC, ESC to flight controller, ELRS receiver, DJI or analog video and GPS, with do\'s and don\'ts.',
    keywords: ['how to solder FPV drone', 'soldering temperature for drone', 'solder motors to ESC', 'ELRS receiver wiring', 'DJI O4 wiring flight controller', 'GPS wiring Betaflight', 'soldering for beginners'],
    cover: { id: 'bd_1', alt: 'A soldering iron and solder wire at the motor pads of a four-in-one ESC' },
    lesson: { to: '/workbench', text: 'Open the full Workbench lesson with every wire in 3D' },
    intro: 'Most drones that do not work have one bad joint, not one bad part. Soldering is a skill you can learn in an afternoon if you use the right heat and practise on an old board first. This guide goes through a whole drone, joint by joint.',
    sections: [
      {
        h: 'The iron, the tip and the solder',
        p: ['Take a soldering station or a smart iron with a temperature you can set, 60 W or more. A plain iron with no control is either too cold for the battery wires or too hot for the small pads.', 'Use a chisel or bevel tip of 2 to 3 mm. A fine needle tip looks precise, but it carries very little heat. Use thin leaded 63/37 solder with a flux core while you learn, extra flux, and a fan that takes the smoke away.'],
        pic: { id: 'bd_tips', alt: 'Three soldering tips side by side: chisel, bevel and needle', caption: 'Chisel and bevel tips are good for drones. The needle tip is the wrong choice.' },
      },
      {
        h: 'How hot should the iron be?',
        p: ['Big pads and thick wires take heat away, so they need more. These are starting points for leaded solder. Lead-free solder needs about 30 °C more.'],
        table: {
          head: ['Joint', 'Temperature', 'Time on the joint'],
          rows: [['Small signal pads', '320 to 350 °C', '1 to 2 seconds'], ['Motor wires', '340 to 370 °C', '2 to 4 seconds'], ['Battery wires', '380 to 420 °C', '4 to 6 seconds']],
        },
        tip: 'If solder does not flow, do not turn the heat up first. Clean the tip, add flux and touch the pad and the wire at the same time.',
      },
      {
        h: 'One good joint, in five steps',
        steps: ['Slide heat-shrink on the wire if the joint will need it.', 'Tin the pad: a small dome of solder.', 'Tin the wire: twist it, then let solder soak in.', 'Hold the wire on the pad and heat both until the two pools become one.', 'Take the iron away and hold still for two seconds.'],
        p: ['A good joint is smooth and shiny and rises gently to the wire. A dull ball that sits on top is a cold joint. Heat it again with flux.'],
        pic: { id: 'bd_joints', alt: 'Four solder joints next to each other: one good, three bad', caption: 'Learn to recognise the good one. Then check all your joints with a magnifier.' },
      },
      {
        h: 'Motors to the ESC',
        p: ['Each motor has three wires and the ESC has three pads for it. Which wire goes to which pad does not matter for safety. It only decides the direction, and you can turn that round later in software.', 'What does matter: no wire strand may touch the next pad, and the wire must be long enough that a crash does not pull on the joint.'],
        pic: { id: 'bd_3', alt: 'Three motor wires on the ESC pads, with the iron on the last one', caption: 'Three wires, three pads, no loose strands between them.' },
      },
      {
        h: 'Battery lead and capacitor',
        p: ['Red goes to plus, black goes to minus. Check it twice, because this is the mistake that kills every part at once. Solder the low-ESR capacitor on the same two pads with short legs, and mind its minus stripe. It soaks up the voltage spikes the motors make.'],
        pic: { id: 'bd_5', alt: 'An ESC with a red and a black battery wire, a yellow XT60 plug and a blue capacitor', caption: 'The thickest joints on the drone. Let the iron heat up fully first.' },
      },
      {
        h: 'ESC to flight controller',
        p: ['Most stacks use one eight-pin cable: ground, battery voltage, four motor signals, current and telemetry. The plugs often look the same between brands, but the order of the pins can differ. Compare both data sheets pin by pin before you plug it in.'],
        pic: { id: 'bd_6', alt: 'A flight controller above an ESC, joined by one flat cable', caption: 'Same plug does not mean same order. Read both sheets.' },
      },
      {
        h: 'ELRS receiver: four wires',
        p: ['5V to 5V, ground to ground, then the receiver\'s TX to an RX pad and its RX to the matching TX pad. One talks, the other listens, so the names cross. In Betaflight turn on Serial RX for that port and choose CRSF as the receiver protocol.'],
        pic: { id: 'bd_rx', alt: 'An ExpressLRS receiver with four wires to the flight controller', caption: 'TX goes to RX, and RX goes to TX.' },
      },
      {
        h: 'Video: DJI or analog',
        p: ['A digital air unit such as the DJI O4 needs power, ground and a serial connection (TX and RX) so that the drone can show its data in the goggles. The O4 Pro accepts 7.4 to 26.4 V, while the small O4 accepts only 3.7 to 13.2 V, so the small one must never go straight on a 6S battery.', 'With analog, the camera signal goes to the CAM pad, the video transmitter to the VTX pad, and one more wire (SmartAudio or Tramp) goes to a free TX pad to change channels.'],
        tip: 'Never power a video transmitter without its antenna. The energy has nowhere to go and the transmitter can burn.',
        pic: { id: 'bd_dji', alt: 'A digital video air unit wired to the flight controller', caption: 'Read the input voltage of your own unit before you choose a pad.' },
      },
      {
        h: 'GPS and compass',
        p: ['The GPS uses 5V, ground, TX and RX, again crossed. If it has a compass, two more wires go to SDA and SCL, and these are not crossed. Mount the module high and far from the battery wires, because their magnetic field disturbs the compass.'],
        pic: { id: 'bd_gps', alt: 'A GPS module with its wires on the flight controller', caption: 'SDA to SDA, SCL to SCL. Only TX and RX cross.' },
      },
      {
        h: 'Before the first battery',
        steps: ['Look at every joint with a magnifier.', 'Measure between battery plus and minus with a multimeter. A steady beep means a short circuit: stop.', 'Leave the propellers off.', 'Connect through a smoke stopper.', 'If anything gets hot or smells, unplug at once.'],
        p: ['After that, [practise the wiring on the screen](/wiring-lab/lessons) as often as you like. Burning a drawing costs nothing.'],
        pic: { id: 'bd_smoke', alt: 'A smoke stopper between the battery and the drone for the first power-up', caption: 'A smoke stopper limits the current, so a mistake costs a minute and not a drone.' },
      },
    ],
    faq: [
      { q: 'What temperature should I use to solder a drone?', a: 'For leaded solder, 320 to 350 °C for small pads, 340 to 370 °C for motor wires and 380 to 420 °C for battery wires.' },
      { q: 'Does the order of the three motor wires matter?', a: 'Not for safety. It only decides which way the motor turns, and you can change the direction in the ESC settings.' },
      { q: 'Can I solder a drone with a cheap iron?', a: 'You can practise with one, but an iron with a temperature you can set gives better joints and saves boards.' },
      { q: 'Is lead solder dangerous?', a: 'Wash your hands after soldering, do not eat at the bench and use a fan for the smoke. The smoke comes mostly from the flux and irritates the lungs.' },
    ],
    sources: [
      ['ExpressLRS: receiver wiring', 'https://www.expresslrs.org/quick-start/receivers/wiring-up/'],
      ['DJI O4 Air Unit specifications', 'https://www.dji.com/o4-air-unit/specs'],
    ],
  },
  {
    slug: 'fpv-drone-troubleshooting',
    category: 'Build',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'FPV drone not working? How to debug it step by step',
    description: 'Debug an FPV drone that will not arm, flips on take-off, shakes, has no video or loses signal. A simple method, a fault table and the tools you need.',
    keywords: ['FPV drone troubleshooting', 'drone will not arm Betaflight', 'drone flips on take off', 'no video FPV goggles', 'motor twitching ESC', 'debug drone', 'drone repair India'],
    cover: { id: 'betaflight', alt: 'A drone connected to a laptop for checks in the configuration software' },
    lesson: { to: '/workbench', text: 'Learn to measure and repair at the Workbench' },
    intro: 'Debugging is not guessing. A good technician changes one thing, tests, and writes it down. With that habit you will find most drone faults in less than half an hour, usually without buying anything.',
    sections: [
      {
        h: 'The method: split the problem in half',
        steps: ['Take the propellers off. Always.', 'Say exactly what happens, and when. "It is broken" cannot be fixed. "Motor 3 twitches when I arm" can.', 'Ask what changed last. New part, new setting, last crash?', 'Look first: loose plugs, cut wires, burnt smell, bent motor bell.', 'Split the drone into halves. Power or signal? Software or hardware? Test one half.', 'Change one thing, test again and write down the result.'],
        p: ['A swap is the strongest test. If motor 3 twitches, put its wires on the pads of motor 4. If the fault moves with the motor, the motor is bad. If it stays on the pads, look at the ESC.'],
      },
      {
        h: 'Quick table: what you see and where to look',
        p: ['Start with the first cause. It is the most common one.'],
        table: {
          head: ['What you see', 'Look here first', 'Then here'],
          rows: [
            ['Nothing turns on', 'Battery voltage and main plug', 'Short circuit or broken battery joint'],
            ['It will not arm', 'The arming message in the software', 'Throttle not at zero, drone not level'],
            ['It flips on take-off', 'Propellers on the wrong motors', 'Motor order or direction, board turned'],
            ['One motor twitches', 'One of its three joints', 'Damaged motor wire or ESC'],
            ['It shakes in the air', 'Bent propeller or loose screw', 'Frame crack, then tuning'],
            ['Motors come down hot', 'D gain too high, noisy motors', 'Too much KV or propeller'],
            ['No picture', 'Channel, antenna, camera wire', 'Video transmitter power'],
            ['Radio link drops', 'Antenna position and damage', 'Receiver wires, packet settings'],
            ['It drifts slowly', 'Normal without GPS in Angle mode', 'Calibrate the accelerometer'],
          ],
        },
      },
      {
        h: 'It will not arm',
        p: ['Betaflight tells you why. Connect USB and read the arming flags on the Setup page, or type status in the command line.', 'RXLOSS means no radio signal. THROTTLE means the stick is not at the bottom. ANGLE means the drone is tilted too much. MSP means the configurator is still connected, which is normal on the bench.'],
        pic: { id: 'radio_link', alt: 'A radio controller and the link to the receiver on the drone', caption: 'No link, no arming. That is a safety feature.' },
      },
      {
        h: 'It flips over at take-off',
        p: ['Nearly always one of three things: a propeller on the wrong motor, a motor that turns the wrong way, or motors in the wrong order. Check with the propellers off: spin each motor alone in the Motors tab and compare it with the drawing.'],
        pic: { id: 'torque_yaw', alt: 'A drone from above with an arrow at each propeller showing which way it turns', caption: 'Diagonal propellers turn the same way. Neighbours turn opposite ways.' },
        tip: 'If you see the drone move correctly on the Setup page when you tilt it by hand, the flight controller knows which way is up.',
      },
      {
        h: 'It shakes or makes a rough sound',
        p: ['Change the propellers first. They are cheap, and a small bend you cannot see is enough. Next, turn each motor by hand and feel for grit. Then press on the arms and look for a crack. Only after that should you touch the [PID settings](/blog/pid-tuning-for-beginners).'],
        pic: { id: 'frame_assembly', alt: 'A drone frame pulled apart: plates, arms, spacers, motors and screws', caption: 'Check in this order: propellers, screws, arms, motors. Tuning comes last.' },
      },
      {
        h: 'No video in the goggles',
        steps: ['Are the goggles and the transmitter on the same band and channel?', 'Is the antenna tight, and is the transmitter warm? Cold means no power.', 'Measure the voltage at the transmitter pad.', 'Black picture with text on it: the camera or its wire is the fault.', 'No picture and no text: look at the transmitter.'],
        p: ['Digital systems need to be linked and may need activation or matching firmware on both sides.'],
        pic: { id: 'video_wiring', alt: 'A camera and a video transmitter with antenna wired to a flight controller', caption: 'Follow the signal: camera, flight controller, transmitter, goggles.' },
      },
      {
        h: 'Tools worth having',
        list: ['A multimeter: it finds shorts, dead batteries and broken wires.', 'A smoke stopper for the first power-up after any repair.', 'Spare propellers, at least three sets.', 'A magnifier or phone camera for solder joints.', 'A notebook. The same fault will come back one day.'],
        p: ['In our workshops we put faults into a drone on purpose and let students find them. It is the fastest way to stop being afraid of a dead drone.'],
        pic: { id: 'wb_bench', alt: 'A workbench with soldering station, multimeter and drone parts', caption: 'A tidy bench finds faults faster.' },
      },
    ],
    faq: [
      { q: 'Why does my FPV drone not arm?', a: 'Open the Setup page in Betaflight and read the arming flags. The usual reasons are no radio signal, throttle not at zero, a tilted drone or the configurator still connected.' },
      { q: 'Why does my drone flip when I take off?', a: 'A propeller on the wrong motor, a motor turning the wrong way or motors in the wrong order. Take the propellers off and check each motor alone.' },
      { q: 'Why are my drone motors hot?', a: 'Often the D gain is too high or the motors are noisy. A bent propeller, too much KV or a propeller that is too large can also cause it. Land early and check.' },
    ],
  },
  {
    slug: 'lipo-battery-guide',
    category: 'Build',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'LiPo battery guide for drones: S, mAh, C rating, charging and safety',
    description: 'What S, mAh and C mean on a drone battery, how to charge and store a LiPo safely, which battery fits which ESC and motor, and when to throw one away.',
    keywords: ['LiPo battery for drone', 'what is C rating', '4S vs 6S', 'LiPo charging safety', 'LiPo storage voltage', 'drone battery guide', 'Li-ion vs LiPo drone'],
    cover: { id: 'pk_3', alt: 'Battery cells in a holder, joined with metal strips' },
    lesson: { to: '/workbench', text: 'See how a battery pack is made, step by step' },
    intro: 'The battery is the part that most often hurts people and the part beginners understand least. Three numbers on the label tell you almost everything. Learn them once and you will buy better and fly longer.',
    sections: [
      {
        h: 'S: how many cells',
        p: ['One LiPo cell is 3.7 V on average and 4.2 V when full. S counts the cells in a row, and their voltages add up.'],
        table: {
          head: ['Pack', 'Average', 'Full', 'Land at about'],
          rows: [['1S', '3.7 V', '4.2 V', '3.5 V'], ['4S', '14.8 V', '16.8 V', '14.0 V'], ['6S', '22.2 V', '25.2 V', '21.0 V']],
        },
        tip: 'Your ESC, flight controller and video transmitter all have a highest voltage. A full pack must stay below it, not the average.',
      },
      {
        h: 'mAh: how much it holds',
        p: ['1300 mAh means the pack can give 1.3 A for one hour, or 13 A for six minutes. More mAh means more energy and more weight. For a 5 inch drone on 6S, 1000 to 1400 mAh is common.'],
      },
      {
        h: 'C: how fast it can give it',
        p: ['Multiply C by the capacity in Ah. A 1.3 Ah pack marked 100C promises 130 A. Makers test this in different ways, so compare packs by weight, reviews and voltage sag in the air rather than by the number alone.', 'A pack that is too weak drops its voltage when you punch the throttle. It gets hot, swells and dies early.'],
        pic: { id: 'pk_6', alt: 'A finished pack with a thick main plug and a thin balance plug', caption: 'Thick wires carry the current. The thin plug lets the charger see each cell.' },
      },
      {
        h: 'Charge it safely',
        steps: ['Use a balance charger and connect both plugs.', 'Set the right number of cells. Check it again.', 'Charge at 1C unless the label allows more: 1.3 A for a 1300 mAh pack.', 'Charge on a surface that cannot burn, away from beds and curtains.', 'Stay in the room. Never charge while you sleep.'],
        p: ['Stop at once if a pack swells, hisses or gets hot. Carry it outside if it is safe to do so, and keep away from the smoke.'],
      },
      {
        h: 'Store it at 3.8 V per cell',
        p: ['A full LiPo that waits for a week loses life every day. An empty one can fall below 3.0 V and be ruined. Use the storage mode of the charger if you will not fly within two days. Do not leave packs in a parked car in summer.'],
      },
      {
        h: 'LiPo or Li-ion?',
        p: ['Li-ion cells such as 18650 and 21700 hold more energy for their weight but give it more slowly. They suit long, calm flights. LiPo gives a lot of current at once and suits freestyle and racing.'],
        table: { head: ['', 'LiPo', 'Li-ion'], rows: [['Best for', 'Freestyle, racing', 'Long range, mapping'], ['Current', 'Very high', 'Limited'], ['Energy for its weight', 'Good', 'Better'], ['Case', 'Soft, easy to damage', 'Metal can']] },
        pic: { id: 'long_range', alt: 'A long-range drone flying past mountains', caption: 'A calm 7 inch cruiser is a good home for Li-ion cells.' },
      },
      {
        h: 'When to stop using a pack',
        list: ['It is swollen, dented or cut.', 'One cell is much lower than the others after charging.', 'It gets hot on an easy flight.', 'It smells sweet, like nail polish remover.'],
        p: ['Do not put it in the bin. Discharge it fully with a charger or a bulb in a safe place and take it to an e-waste collection point.'],
      },
    ],
    faq: [
      { q: 'Is 4S or 6S better for a drone?', a: '6S gives the same power with less current, so the voltage drops less and the parts run cooler. 4S packs are cheaper. The motor KV must match the choice.' },
      { q: 'What voltage should I store a LiPo at?', a: 'About 3.8 V per cell. Most chargers have a storage mode that does it for you.' },
      { q: 'Can I use a 6S battery on a 4S drone?', a: 'Only if the ESC, flight controller, video transmitter and motors are all made for 6S. A 4S motor on 6S will usually overheat.' },
    ],
  },
  {
    slug: 'pid-tuning-for-beginners',
    category: 'Build',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'PID tuning for beginners: what P, I and D do on a drone',
    description: 'PID tuning explained with pictures: what P, I and D do, how each one looks in flight, a safe tuning order in Betaflight and the mistakes that burn motors.',
    keywords: ['PID tuning drone', 'PID tuning for beginners', 'what is PID', 'Betaflight tuning', 'P I D explained', 'drone oscillation fix', 'PID controller example'],
    cover: { id: 'gyro_axes', alt: 'The three turning axes of a drone: roll, pitch and yaw' },
    lesson: { to: '/pid-tuning', text: 'Move the sliders yourself in the PID tuning lab' },
    intro: 'A drone cannot stay level by itself. Thousands of times a second it compares what you asked for with what the gyro measures, and corrects the difference. PID is the rule for how hard it corrects. The same rule runs ovens, cruise control and robot arms, so you will use it for life.',
    sections: [
      {
        h: 'The loop in one picture',
        steps: ['Your stick says: turn at 200 degrees a second.', 'The gyro says: we turn at 150.', 'The difference, 50, is the error.', 'P, I and D each work out a correction from that error.', 'The motors speed up or slow down. Then it all starts again.'],
        p: ['Everything in tuning is about how that error becomes smaller: quickly, without shaking, and without heating the motors.'],
      },
      {
        h: 'P: push harder when the error is bigger',
        p: ['P reacts to the error right now. Too little and the drone feels soft and late, like a boat. Too much and it overshoots, comes back, overshoots again, and you hear a fast shake.'],
        pic: { id: 'pid_p', alt: 'Three cars: far from the middle of the lane, nearer, and exactly in it. The push back gets smaller each time', caption: 'P is steering back to the middle of the lane. Far away you turn hard, close to it only a little.' },
      },
      {
        h: 'I: remember the error that stays',
        p: ['Wind or a battery that sits off-centre pushes the drone all the time. P alone never quite wins. I adds up the small error over time until it is gone. Too little and the nose drifts when you change throttle. Too much and the drone feels stiff and wobbles slowly.'],
        pic: { id: 'pid_i', alt: 'Wind blows from the side. One car is pushed off its line, the other has learned to steer against the wind', caption: 'I is patience. It keeps steering into the wind until the car is back on its line.' },
      },
      {
        h: 'D: brake before you arrive',
        p: ['D looks at how fast the error is changing and slows the movement down before it overshoots. It lets you use more P. But D also reacts to tiny vibrations, and that becomes heat in the motors.'],
        pic: { id: 'pid_d', alt: 'A car that slows down step by step before a stop sign', caption: 'D is the brake before the stop line. Without it you roll over the line.' },
        tip: 'After every change of D, fly for 30 seconds, land and touch the motors. If you cannot keep a finger on them, lower D.',
      },
      {
        h: 'A safe order for tuning',
        steps: ['Repair first: new propellers, tight screws, no cracks.', 'Start with the default settings of your Betaflight version. They are good for most 5 inch drones.', 'Use the sliders and move one at a time, in small steps.', 'Raise P and D together until you hear a rough sound after a sharp move. Then go back a little.', 'Raise I if the nose moves when you punch the throttle.', 'Save your settings as text before each session.'],
        p: ['Change filters only when you can read a Blackbox log. Fewer filters mean less delay but more noise in the motors.'],
      },
      {
        h: 'What you see and what to change',
        table: {
          head: ['In the air', 'Try this'],
          rows: [['Fast shake after a flip', 'A little more D, or less P'], ['Bounce at the end of a roll', 'More D'], ['Nose drifts on throttle', 'More I'], ['Feels late and soft', 'More P'], ['Hot motors, no visible shake', 'Less D, check the propellers'], ['Shakes when falling through its own wash', 'More D, fly forward out of it']],
        },
        p: ['The last one is called prop wash. No tune removes it fully, because the propellers are biting into air that is already moving.'],
      },
    ],
    faq: [
      { q: 'What does PID stand for?', a: 'Proportional, integral and derivative: the error now, the error added up over time, and how fast the error is changing.' },
      { q: 'Do I need to tune a new drone?', a: 'Usually not at first. The default settings fly most common builds well. Tune when you can describe what you want to change.' },
      { q: 'Can bad PID settings burn motors?', a: 'Yes. Too much D or P makes the motors correct all the time, and that turns into heat.' },
    ],
  },
]
