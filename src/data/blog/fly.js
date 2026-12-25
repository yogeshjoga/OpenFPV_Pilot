// New articles about flying, and about ready-made camera drones. The shape of a section is explained in ../posts.js.
const AUTHOR = 'EGIRE Team'
const DATE = '2026-12-25'

export const FLY = [
  {
    slug: 'learn-fpv-piloting',
    category: 'Fly',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'How to learn FPV piloting: a step-by-step plan from zero',
    description: 'The best way to learn FPV drone flying: gear in the right order, a simulator plan week by week, stick control, Angle to Acro, first real flights and the skills to check.',
    keywords: ['learn FPV piloting', 'how to learn FPV drone flying', 'FPV drone for beginners', 'Acro mode tutorial', 'FPV practice plan', 'FPV pilot training India', 'drone flying lessons'],
    cover: { id: 'race', alt: 'FPV pilots wearing goggles, and a row of racing drones ready to start' },
    lesson: { to: '/fpv-piloting', text: 'Practise the stick moves in our 3D piloting lessons' },
    intro: 'FPV looks impossible the first time. Then, one evening, your thumbs do it without you. That change comes from short, regular practice in the right order, not from talent. This is the order we use with our students.',
    sections: [
      {
        h: 'The whole path at a glance',
        table: {
          head: ['Stage', 'What you do', 'Move on when'],
          rows: [
            ['1. Radio and simulator', 'Learn the sticks', 'You can hover for one minute'],
            ['2. Acro mode', 'Fly without self-levelling', 'Ten laps without a crash'],
            ['3. Tiny whoop indoors', 'Real drone, small risk', 'You land where you want'],
            ['4. Open field', 'Bigger drone, with a spotter', 'Calm take-off, circuit and landing'],
            ['5. Your style', 'Freestyle, racing or film', 'It never ends, which is the fun part'],
          ],
        },
        p: ['With 20 to 30 minutes a day, many people reach stage 3 in about a month. Some need more time, and that is fine.'],
      },
      {
        h: 'Buy the radio first',
        p: ['Your thumbs learn one radio. Buy a real one with hall-effect sticks and ExpressLRS, connect it to the computer by USB and use it in the simulator. Later the same radio flies your real drone, and nothing you learned is lost.', 'Do not learn on a keyboard or a phone. Those habits do not carry over.'],
        pic: { id: 'radio_top', alt: 'A radio controller from above with its two sticks and switches', caption: 'Left stick: throttle and yaw. Right stick: pitch and roll. This is Mode 2, the most common layout.' },
      },
      {
        h: 'What the sticks do',
        list: ['Throttle: more or less power on all four motors.', 'Yaw: turn the nose left or right like a compass needle.', 'Pitch: tip forward to go forward, back to brake.', 'Roll: lean to the side.'],
        p: ['A clean turn uses roll, yaw and a little pitch at the same time, and a touch more throttle because a leaning drone loses lift. Hold the sticks in the way that feels steady: thumbs on top, or thumb and finger pinched.'],
        pic: { id: 'grip_pinch', alt: 'Two hands holding the radio sticks between thumb and finger', caption: 'Pinching gives finer control. Thumbs are quicker to learn. Both are fine.' },
      },
      {
        h: 'Angle first, then Acro',
        p: ['In Angle mode the drone levels itself when you let go of the stick. Use it to learn the throttle. In Acro mode the drone keeps the angle you gave it, so you must fly it back to level yourself.', 'Change to Acro early, in the first or second week. Nearly every video you admire is flown in Acro, and people who stay in Angle too long find the change harder.'],
        pic: { id: 'angle_acro', alt: 'Angle mode returns to level, Acro mode keeps the tilt', caption: 'Let go of the stick: Angle comes back to level, Acro stays tilted.' },
      },
      {
        h: 'Four weeks in the simulator',
        steps: ['Week 1: hover, then fly slowly around a square. Look where you want to go.', 'Week 2: Acro. Fly gentle circles both ways, then a figure of eight.', 'Week 3: gates. Go slowly and cleanly. Speed comes later by itself.', 'Week 4: roll, flip and power loop, always high up. Land on a chosen spot every time.'],
        p: ['Stop when you get tired. Two short sessions teach more than one long one. Our [simulator practice guide](/blog/fpv-simulator-practice) has more drills.'],
        pic: { id: 'figure8', alt: 'A drone flying a figure of eight around two cones', caption: 'The figure of eight trains left and right turns equally. Most people avoid their weak side.' },
      },
      {
        h: 'Your first real flight',
        p: ['Begin with a small drone with ducts, indoors, with people out of the way. It will feel heavier than the simulator and the picture will be worse. Fly slowly, at knee height, and land often.'],
        steps: ['Check the propellers, the strap and the battery voltage.', 'Tell everyone near you that you are about to fly.', 'Turn on the radio first, then the drone.', 'Arm, hover, listen. A strange sound means land.', 'Disarm before anyone walks to the drone.'],
        pic: { id: 'tinywhoop', alt: 'A tiny whoop, a palm-sized drone with ducts around the propellers', caption: 'A tiny whoop bounces off walls. It is the kindest first drone.' },
        tip: 'If you lose control, disarm. A short fall breaks a propeller. Full throttle in panic breaks everything.',
      },
      {
        h: 'Going outdoors',
        p: ['Choose an open field with no people, roads or animals. Bring a friend as a spotter, because you cannot see around you in goggles. Look at the airspace map and read our [guide to the drone rules in India](/blog/drone-rules-india) before you go.', 'Set the failsafe so that the motors stop when the radio link is lost, and test it on the ground with the propellers off.'],
        pic: { id: 'preflight', alt: 'Goggles, radio, drone, spare propellers, batteries and a checklist laid out before a flight', caption: 'Two minutes of checks before every flight.' },
      },
      {
        h: 'Mistakes that slow people down',
        list: ['Buying a fast 5 inch drone first.', 'Practising only what already works.', 'Changing rates and camera angle every day, so the thumbs never settle.', 'Flying down to an empty battery.', 'Learning alone. Ten minutes with a trainer can fix a habit that would cost you weeks.'],
      },
    ],
    faq: [
      { q: 'What is the best way to learn FPV?', a: 'Use a simulator with a real radio for a few weeks, move to Acro mode early, then fly a small ducted drone indoors, and only then a bigger drone in an open field with a spotter.' },
      { q: 'How long does it take to learn FPV drone flying?', a: 'With 20 to 30 minutes a day many people fly calm laps in the simulator after about a month. Freestyle takes months of practice.' },
      { q: 'Can I learn FPV without buying a drone?', a: 'Yes. A radio, a computer and a simulator are enough for the first weeks.' },
      { q: 'Is Mode 1 or Mode 2 better?', a: 'Neither is better. Mode 2, with throttle on the left, is the most common, so it is easier to get help and to borrow a radio.' },
    ],
  },
  {
    slug: 'how-does-a-drone-fly',
    category: 'Fly',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'How does a drone fly? The physics in simple words and pictures',
    description: 'How a quadcopter lifts, turns, tilts and hovers: thrust, torque, the four motors, the gyro and the flight controller explained in simple words with 3D pictures.',
    keywords: ['how does a drone fly', 'drone physics', 'quadcopter working principle', 'why drones have 4 propellers', 'drone thrust and torque', 'how drone turns', 'drone project for students'],
    cover: { id: 'four_forces', alt: 'A drone in flight with arrows for thrust, weight and drag' },
    lesson: { to: '/physics', text: 'See every force move in the 3D physics lessons' },
    intro: 'A drone has no rudder, no wings and no moving flaps. It flies, climbs, leans and turns with only one trick: changing the speed of its motors. Once you see that, everything else about drones becomes easy.',
    sections: [
      {
        h: 'It pushes air down',
        p: ['A propeller is a turning wing. It throws air down, and the air pushes the drone up with the same force. That is Newton\'s third law. Spin faster and more air goes down, so the drone climbs. When the push up equals the weight, it hovers.'],
        pic: { id: 'blade_section', alt: 'A cut through a propeller blade, with the air flowing over and under it', caption: 'Cut a propeller blade and you see the shape of a wing.' },
      },
      {
        h: 'Why four propellers, and why two turn the other way',
        p: ['When a motor turns a propeller one way, the drone\'s body wants to turn the other way. This turning force is called torque. A helicopter needs a tail rotor to fight it. A drone does it with pairs: two propellers turn clockwise and two anticlockwise, and the torques cancel.'],
        pic: { id: 'torque_yaw', alt: 'A drone from above with an arrow at each propeller showing which way it turns', caption: 'Diagonal propellers turn the same way.' },
      },
      {
        h: 'Forward, sideways and turning',
        table: {
          head: ['Movement', 'What the motors do'],
          rows: [['Climb', 'All four faster'], ['Go forward', 'Rear two faster, so the nose drops'], ['Go right', 'Left two faster, so it leans right'], ['Turn the nose', 'One diagonal pair faster, the other slower']],
        },
        p: ['When the drone leans, part of its push points sideways, and that part moves it. The part that points up becomes smaller, so a leaning drone needs more throttle to stay at the same height.'],
        pic: { id: 'motor_mix', alt: 'Four drones side by side, each moving another way, with the faster propellers in red', caption: 'Four motors, four movements.' },
      },
      {
        h: 'The brain that keeps it level',
        p: ['Four motors are never exactly equal, and the wind never stops. Without help a drone would tip over in less than a second. A gyro on the flight controller measures how fast the drone turns, thousands of times a second, and the software corrects each motor. The rule it uses is called [PID](/blog/pid-tuning-for-beginners).'],
        pic: { id: 'fc_board', alt: 'A flight controller board with its processor, gyro and connectors', caption: 'The flight controller: a small computer with a sense of balance.' },
      },
      {
        h: 'Near the ground it floats',
        p: ['Close to the floor the air cannot escape quickly and makes a kind of cushion. The drone needs less power there. This is ground effect, and it is why a landing drone seems to float for the last few centimetres.'],
        pic: { id: 'ground_effect', alt: 'The air under a drone high up, and spreading sideways under a drone close to the ground', caption: 'Ground effect is strong only within about one propeller width of the floor.' },
      },
      {
        h: 'How hard do the motors work?',
        p: ['Take a drone of 700 g with four motors. To hover, each motor must lift 175 g. If a motor can lift 1400 g at full power, it uses only one eighth of its strength to hover. The rest is there for climbing, stopping and turning.', 'A drone with twice the weight must throw down more air all the time, so the battery empties much faster. That is why builders count every gram.'],
        pic: { id: 'motor_push', alt: 'A motor and propeller pushing air down and lifting the drone', caption: 'Each motor carries a quarter of the weight in a hover.' },
      },
      {
        h: 'Why it falls when the motors stop',
        p: ['A plane can glide. A drone has no wings, so without power it falls. This is why a pilot lands with some battery left, and why the radio has a failsafe. The propellers are also too small and too stiff to spin freely and slow the fall, as a helicopter\'s rotor can.'],
      },
      {
        h: 'Try it yourself',
        steps: ['Hold a sheet of paper by one edge under your lip and blow over the top. It rises.', 'Sit on a turning chair, hold a spinning bicycle wheel and tilt it. You feel torque.', 'Balance a ruler on a finger. The small movements you make are what a flight controller does all the time.'],
        p: ['These three cost nothing and explain most of drone flight better than a formula.'],
      },
    ],
    faq: [
      { q: 'What is the working principle of a quadcopter?', a: 'Four propellers push air down to lift it. By changing the speed of each motor, the drone climbs, leans and turns.' },
      { q: 'Why do two propellers turn clockwise and two anticlockwise?', a: 'So that their turning forces on the body cancel. Otherwise the drone would spin round all the time.' },
      { q: 'Can a drone fly with three working motors?', a: 'A normal quadcopter falls or spins. Some special software can land it while it spins, but do not count on it.' },
      { q: 'Can a drone fly on Mars?', a: 'Yes. NASA\'s Ingenuity helicopter flew there from 2021 to 2024, with long, fast rotors because the air is very thin.' },
    ],
  },
  {
    slug: 'dji-drones-explained',
    category: 'Camera drones',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'DJI drones explained: Mini, Air, Mavic, Avata and Agras compared',
    description: 'What each DJI drone family is for, with weights, flight times and camera sensors from DJI\'s own data sheets, and what to check before you buy or fly one in India.',
    keywords: ['DJI drones explained', 'DJI Mini vs Air vs Mavic', 'DJI Mini 4 Pro weight', 'DJI Avata 2', 'DJI Agras T50', 'which DJI drone to buy', 'DJI drone India'],
    cover: { id: 'djiMini', alt: 'A DJI Mini 4 Pro camera drone in flight' },
    lesson: { to: '/intro', text: 'Start with the free Intro to Drones lesson' },
    intro: 'DJI makes the camera drones most people picture when they hear the word drone. The names are confusing, but each family has a clear job. We teach building and FPV and do not sell DJI drones, so this is simply a guide to what is what.',
    sections: [
      {
        h: 'The families side by side',
        p: ['The numbers are from DJI\'s specification pages, read in December 2026. Flight times are measured by DJI in calm air. Expect less in wind.'],
        table: {
          head: ['Drone', 'Weight', 'Longest flight', 'Main camera sensor'],
          rows: [
            ['Mini 4 Pro', 'under 249 g', '34 min', '1/1.3 inch'],
            ['Air 3S', '724 g', '45 min', '1 inch, plus a tele camera'],
            ['Mavic 4 Pro', 'about 1063 g', '51 min', '4/3 inch, plus two tele cameras'],
            ['Avata 2', 'about 377 g', 'about 23 min', '1/1.3 inch'],
          ],
        },
      },
      {
        h: 'Mini: small and light',
        p: ['The Mini stays under 250 g, which puts it in the lightest class in many countries, India included. It folds to the size of a hand and suits travel and learning to film. In strong wind it struggles, because it weighs so little.'],
        pic: { id: 'djiMiniParts', alt: 'A DJI Mini 4 Pro from above, with its four arms unfolded', caption: 'A Mini 4 Pro from above. The arms fold in, and the camera hangs on a small gimbal at the front.' },
      },
      {
        h: 'Air and Mavic: better cameras',
        p: ['A bigger sensor collects more light, so evening shots are cleaner. These drones also have a tele camera, which lets you film from further away and is safer near people and animals. The price and the weight go up together.'],
        pic: { id: 'djiAir', alt: 'A DJI Air 2S camera drone hovering over grass', caption: 'A DJI Air 2S, an earlier drone of the Air family. The gimbal keeps the camera still while the drone leans.' },
      },
      {
        h: 'Avata: a first taste of FPV',
        p: ['The Avata 2 has ducts around its propellers and is flown with goggles. It is ready to fly and has an easy mode, so you can feel FPV on day one. It is harder to repair than a drone you built, and DJI\'s sheet lists only downward and backward sensing, so it does not see what is in front of it.', 'If you want to learn how a drone works, [building one](/blog/build-fpv-drone-india) teaches far more.'],
        pic: { id: 'djiAvata', alt: 'A DJI Avata 2 on a shop table with its goggles and motion controller', caption: 'The Avata 2 with its goggles and the controller you hold in one hand.' },
      },
      {
        h: 'Agras: a flying sprayer',
        p: ['The Agras T50 has a 40 litre spray tank and weighs up to 92 kg at take-off when spraying. That is a working machine, not a toy, and it belongs in trained hands. Read [how agriculture drones are used in India](/blog/agriculture-drones-india).'],
        pic: { id: 'djiAgras', alt: 'A DJI Agras T50 agriculture drone in flight', caption: 'The T50 has two rotors on each of its four arms.' },
      },
      {
        h: 'Before you buy in India',
        list: ['India restricted the import of ready-to-fly drones in 2022. Ask the seller for the import papers and the warranty in writing.', 'Drones above 250 g need a registration number (UIN). Check that this model can be registered before you pay.', 'Look for a service centre near you and the price of a spare arm and battery.', 'Look at the airspace map for the places where you want to fly.'],
        p: ['Our [guide to the drone rules](/blog/drone-rules-india) explains weight classes, zones and certificates.'],
      },
      {
        h: 'Camera drone or FPV?',
        p: ['If you want good pictures this weekend, take a camera drone. If you want to understand, build, repair and fly with full control, take the FPV path. Many professionals use both. Our [DJI and FPV comparison](/blog/dji-vs-fpv-drones) helps you decide.'],
        pic: { id: 'racer', alt: 'A self-built racing drone with a carbon frame', caption: 'The other path: a drone made from parts you can replace.' },
      },
    ],
    faq: [
      { q: 'Which DJI drone is under 250 g?', a: 'The Mini family. DJI lists the Mini 4 Pro at under 249 g with its standard battery.' },
      { q: 'Is DJI Avata a real FPV drone?', a: 'It is flown with goggles and has a manual mode, so yes. It is a closed, ready-made product, while most FPV drones are built from parts.' },
      { q: 'Is EGIRE Robotics a DJI dealer?', a: 'No. We are an independent training company. DJI and its product names belong to DJI.' },
    ],
    sources: [
      ['DJI Mini 4 Pro specifications', 'https://www.dji.com/mini-4-pro/specs'],
      ['DJI Air 3S specifications', 'https://www.dji.com/air-3s/specs'],
      ['DJI Mavic 4 Pro specifications', 'https://www.dji.com/mavic-4-pro/specs'],
      ['DJI Avata 2 specifications', 'https://www.dji.com/avata-2/specs'],
      ['DJI Agras T50 specifications', 'https://ag.dji.com/t50/specs'],
    ],
  },
]
