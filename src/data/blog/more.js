// Pictures, longer sections and corrections for the first twelve posts. Their original texts stay as they were in ../guides.js and
// ../blogPosts.js; ../posts.js puts the two together.
//   cover     the picture on the card, at the top of the post and in search results
//   pics      heading of an existing section -> its picture
//   replace   heading of an existing section -> the section that now stands in its place
//   add       new sections, placed after the existing ones
//   faq       replaces the questions; moreFaq adds to them
const DATE = '2026-12-25'

export const MORE = {
  'fpv-drones-india': {
    updated: DATE,
    cover: { id: 'racer', alt: 'An FPV racing drone with a carbon fibre frame' },
    lesson: { to: '/fpv-piloting', text: 'Learn the stick moves in our 3D piloting lessons' },
    pics: {
      'The main types of FPV drone': { id: 'cinewhoop', alt: 'A cinewhoop, an FPV drone with ducts around its propellers', caption: 'A cinewhoop. The ducts let it fly close to people and walls.' },
      'What you need to start': { id: 'radio_top', alt: 'A radio controller seen from above', caption: 'Buy the radio first. It works with the simulator and later with your drone.' },
      'Learning safely in India': { id: 'preflight', alt: 'Goggles, radio, drone, spare propellers, batteries and a checklist laid out before a flight', caption: 'Check the drone, the area and the airspace map before every flight.' },
    },
    add: [
      {
        h: 'What happens between your thumbs and the propellers',
        steps: ['You move a stick. The radio sends the position hundreds of times a second.', 'The receiver on the drone passes it to the flight controller.', 'The flight controller compares it with its gyro and decides how fast each motor should turn.', 'The ESC gives each motor that power.', 'The camera sends the picture back to your goggles.'],
        p: ['The whole circle takes a few hundredths of a second. That is why you feel as if you are inside the drone.'],
        pic: { id: 'exploded', alt: 'An FPV drone pulled apart to show all its parts', caption: 'All the parts of an FPV drone. You can learn each one in the Academy.' },
      },
      {
        h: 'Which size should you fly?',
        table: { head: ['Type', 'Propeller', 'Good for'], rows: [['Tiny whoop', '1.2 to 1.6 inch', 'Learning, indoors'], ['Cinewhoop', '2.5 to 3.5 inch', 'Film near people'], ['Freestyle, racing', '5 inch', 'Tricks and speed outdoors'], ['Long range', '7 inch', 'Hills and long, calm flights']] },
        p: ['Start at the top of the table. Our [step-by-step plan](/blog/learn-fpv-piloting) shows how to get from the first hover to an open field.'],
      },
    ],
  },

  'dji-vs-fpv-drones': {
    updated: DATE,
    cover: { id: 'djiAvata', at: 0.05, alt: 'A DJI Avata 2 with its goggles and motion controller' },
    lesson: { to: '/intro', text: 'Start with the free Intro to Drones lesson' },
    pics: {
      'Camera drones such as DJI Mini, Air and Mavic': { id: 'djiAir', alt: 'A DJI Air 2S camera drone hovering over grass', caption: 'A camera drone, here a DJI Air 2S: sensors to see walls, and a camera on a gimbal.' },
      'FPV drones': { id: 'racer', alt: 'A self-built FPV racing drone', caption: 'An FPV drone: carbon plates, strong motors and parts you can replace.' },
    },
    add: [
      {
        h: 'Side by side',
        table: {
          head: ['', 'Camera drone', 'FPV drone'],
          rows: [['Learning time', 'An afternoon', 'Weeks to months'], ['Lets go of the sticks', 'It hovers', 'It keeps going and falls'], ['Flight time', '30 to 50 minutes', '4 to 8 minutes for a 5 inch'], ['Speed', 'Moderate', 'Very high'], ['After a crash', 'Service centre', 'Your own bench'], ['Teaches you', 'Framing and light', 'Electronics, physics, control']],
        },
        p: ['Neither is better. They answer different questions. See [each DJI family explained](/blog/dji-drones-explained) if you lean towards a camera drone.'],
      },
      {
        h: 'What it costs over a year, not on day one',
        p: ['A camera drone costs more at the start and little afterwards, until the first crash. Then you pay a service centre or buy a new one. An FPV drone costs less for the drone itself, but you also need a radio, goggles, a charger and several batteries, and you will use up propellers every week. After that a crash usually means one arm or one motor.', 'Write both lists before you decide, with the price of two batteries and one repair in each.'],
      },
      {
        h: 'Three quick questions',
        steps: ['Do you want pictures this weekend? Camera drone.', 'Do you want to know why it flies, and repair it yourself? FPV.', 'Do you want both? Learn FPV first. A camera drone will feel easy afterwards.'],
        pic: { id: 'cinema', alt: 'A DJI Inspire film drone in the air', caption: 'Film crews often use both: a camera drone for calm shots and FPV for the chase.' },
      },
    ],
  },

  'drone-rules-india': {
    updated: DATE,
    cover: { id: 'airspace', alt: 'A map of airspace with green, yellow and red zones around an airport' },
    lesson: { to: '/where-to-fly', text: 'Try the practice map in our lesson: where to fly' },
    description: 'Drone rules in India in plain words: weight classes, registration (UIN) on eGCA, green, yellow and red zones, who needs a remote pilot certificate and what students should do.',
    pics: { 'Good habits that apply everywhere': { id: 'preflight', alt: 'Goggles, radio, drone, spare propellers, batteries and a checklist laid out before a flight', caption: 'A legal flight can still be an unsafe one. Check first.' } },
    replace: {
      'Weight classes': {
        h: 'Weight classes',
        p: ['Drones are grouped by their full weight with everything on board. The class decides what registration, certificate and permission you need.'],
        table: {
          head: ['Class', 'Weight', 'Example'],
          rows: [['Nano', 'up to 250 g', 'Tiny whoop, DJI Mini'], ['Micro', 'over 250 g to 2 kg', '5 inch FPV drone, DJI Air'], ['Small', 'over 2 kg to 25 kg', 'Survey drones, small sprayers'], ['Medium', 'over 25 kg to 150 kg', 'Large spray drones'], ['Large', 'over 150 kg', 'Cargo drones']],
        },
      },
      'The Digital Sky platform and airspace zones': {
        h: 'Airspace zones: green, yellow and red',
        p: ['The airspace map on the Digital Sky platform, run by the Directorate General of Civil Aviation (DGCA), divides the country into three colours. Look at it on the day of the flight, because it can change.'],
        table: {
          head: ['Zone', 'What it means'],
          rows: [['Green', 'You may fly up to 400 ft (120 m) without asking. Between 8 and 12 km from an airport the limit is 200 ft (60 m).'], ['Yellow', 'You need permission from air traffic control first.'], ['Red', 'No flying unless the central government allows it.']],
        },
        pic: { id: 'airspace', alt: 'Green, yellow and red airspace around an airport, drawn in 3D', caption: 'Around an airport the colours change quickly. Check the map every time.' },
      },
      'Training and certificates': {
        h: 'Who needs a remote pilot certificate?',
        p: ['You need one for paid work and for heavier drones. Nano drones are exempt, and so are micro drones (up to 2 kg) that are not used for business. The certificate comes after a course at an approved remote pilot training organisation. You must be at least 18 and have passed class 10. It is valid for ten years.', 'Learning with a trainer, starting in a simulator, is a good idea even when the law does not ask for it.'],
      },
    },
    add: [
      {
        h: 'Registration: the UIN',
        p: ['Every drone needs a Unique Identification Number (UIN) before it flies. Many websites say that nano drones up to 250 g need none. The text of the Drone Rules, 2021 does not say so: it frees them from the pilot certificate, the type certificate and the insurance, but not from the number. If you own a nano drone, ask the DGCA. A government paper from February 2026 says that registration, pilot certificates and training organisations have moved to the DGCA\'s eGCA portal. The airspace map and flight plans stay on Digital Sky. Older articles send you to Digital Sky for everything.'],
        tip: 'Drones you build yourself have no type certificate. When we looked on 25 December 2026, the DGCA portal said that registration of such drones was suspended until further notice. If you build a drone, ask the DGCA or your college what applies before you fly it outdoors.',
      },
      {
        h: 'A safe way for students',
        steps: ['Learn in the simulator. No rule applies there.', 'Fly a nano drone under 250 g, indoors first.', 'Fly bigger drones only with an organisation that has the papers and the place.', 'Ask your college in writing before you fly on campus.', 'Keep your drone in sight, or have a spotter next to you when you wear goggles.'],
      },
    ],
    faq: [
      { q: 'Do I need to register a small drone in India?', a: 'Above 250 g, yes: it needs a Unique Identification Number (UIN), now handled on the DGCA\'s eGCA portal. For 250 g or less, many websites say no, but the text of the Drone Rules, 2021 gives no such exception. Ask the DGCA before you fly outdoors.' },
      { q: 'Do I need a licence to fly a drone in India?', a: 'You need a remote pilot certificate for commercial flying and for drones above 2 kg. Nano drones, and micro drones that are not used for business, are exempt.' },
      { q: 'How high can I fly a drone in India?', a: 'Up to 400 ft (120 m) in a green zone, and 200 ft (60 m) between 8 and 12 km from an airport. Yellow and red zones need permission.' },
      { q: 'Can I fly a drone near my college?', a: 'Only if the airspace map shows a zone that allows it and the college agrees. Ask the college in writing.' },
      { q: 'Does EGIRE Robotics teach the rules?', a: 'Yes. Safe flying and the rules are part of our FPV piloting training.' },
    ],
    sources: [
      ['DGCA eGCA portal', 'https://www.dgca.gov.in/digigov-portal/'],
      ['Drone Rules, 2021 (Gazette text)', 'https://www.thc.nic.in/Central%20Governmental%20Rules/Drone%20Rules,%202021.pdf'],
      ['PIB: India\'s drone ecosystem, February 2026', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026217793801.pdf'],
      ['Airbitola: remote pilot certificate rules, October 2026', 'https://www.airbitola.com/insights/drone-pilot-certificate-india-rules-and-careers'],
      ['IMARC Engineering: how drone registration works, 2026', 'https://www.imarcengineering.com/blog/drone-registration-in-india-on-the-dgca-uas-portal'],
    ],
  },

  'build-fpv-drone-india': {
    updated: DATE,
    cover: { id: 'bd_4', alt: 'A drone frame from above with four motors soldered to the ESC in the middle' },
    lesson: { to: '/workbench', text: 'Follow the whole build in 3D at the Workbench' },
    pics: {
      'The parts': { id: 'exploded', alt: 'All parts of an FPV drone, pulled apart', caption: 'Frame, motors, ESC, flight controller, camera, video transmitter, receiver, propellers, battery.' },
      'A simple build order': { id: 'bd_6', alt: 'A flight controller above an ESC, joined by one flat cable', caption: 'The stack in the middle: ESC below, flight controller above.' },
      'Mistakes beginners make': { id: 'bd_joints', alt: 'Four solder joints next to each other: one good, three bad', caption: 'Most faults are bad joints. Learn to recognise a good one.' },
    },
    add: [
      {
        h: 'Which part does what',
        table: {
          head: ['Part', 'Its job', 'Check before you buy'],
          rows: [['Frame', 'Holds everything', 'Propeller size, stack holes'], ['Motors', 'Turn the propellers', 'KV fits the battery'], ['4-in-1 ESC', 'Feeds the motors', 'Current and highest voltage'], ['Flight controller', 'Balances the drone', 'Free UARTs, plug order'], ['Receiver', 'Hears your radio', 'Same system, such as ELRS'], ['Camera and transmitter', 'Send the picture', 'Voltage, same system as the goggles'], ['Battery', 'Energy', 'Cells, capacity, plug type']],
        },
        p: ['Want to understand the numbers? Read [how to design an FPV drone](/blog/how-to-design-fpv-drone).'],
      },
      {
        h: 'Build it in nine steps',
        steps: ['Lay out all parts and check them against your list.', 'Screw the motors to the arms. Screws that are too long touch the coils and kill the motor.', 'Mount the ESC on soft rubber mounts.', 'Solder motors, battery lead and capacitor.', 'Connect the flight controller after comparing the plug order.', 'Solder receiver, camera, video transmitter and GPS.', 'Check for a short circuit, then power up through a smoke stopper.', 'Set up Betaflight: motor order, direction, radio, modes, failsafe.', 'Fit the propellers last, outdoors or in a net.'],
        p: ['Our [soldering guide](/blog/solder-fpv-drone) gives the temperature and the pads for every wire.'],
        pic: { id: 'stack_exploded', alt: 'The layers of an FPV stack with its rubber mounts', caption: 'The stack in layers. The rubber mounts keep vibration away from the gyro.' },
      },
      {
        h: 'If it does not work the first time',
        p: ['Few first builds do. Take the propellers off and go through our [step-by-step debugging guide](/blog/fpv-drone-troubleshooting). Finding the fault yourself is the moment when you really start to understand your drone.'],
      },
    ],
  },

  'fresher-doubt-resolution': {
    updated: DATE,
    cover: { id: 'sim_desk', alt: 'A laptop with a drone simulator, a radio controller and goggles' },
    lesson: { to: '/simulator-setup', text: 'Set up a simulator on your computer' },
    pics: {
      'Is FPV too expensive to start?': { id: 'sim_setup', alt: 'A desktop computer with a simulator and a radio controller on a cable', caption: 'A computer and a radio are enough for the first weeks.' },
      'Will I crash?': { id: 'tinywhoop', alt: 'A tiny whoop drone with ducted propellers', caption: 'A tiny whoop survives most crashes. That is why we start with it.' },
      'Do I need to know how to code?': { id: 'betaflight', alt: 'A drone connected to a laptop with its settings on screen', caption: 'Settings, not programming.' },
    },
    add: [
      {
        h: 'Words you will hear on day one',
        table: { head: ['Word', 'In plain English'], rows: [['Acro', 'Flying with no self-levelling'], ['ESC', 'The part that feeds the motors'], ['FC', 'Flight controller, the brain'], ['ELRS', 'A common radio system'], ['VTX', 'The transmitter that sends the video'], ['KV', 'How fast a motor spins per volt'], ['LiPo', 'The battery'], ['PID', 'The rule that keeps the drone steady']] },
        p: ['Do not learn them by heart. Each one makes sense when you hold the part in your hand.'],
        pic: { id: 'preflight', alt: 'Goggles, radio, drone, spare propellers, batteries and a checklist', caption: 'Goggles, radio, drone, propellers, batteries. The checklist is part of the kit.' },
      },
      {
        h: 'I am not from an engineering branch. Can I do it?',
        p: ['Yes. Good pilots come from art, commerce, medicine and straight from school. You need patience and clean habits more than mathematics. If you are curious how it works, read [how a drone flies](/blog/how-does-a-drone-fly). It uses no formulas.'],
      },
      {
        h: 'What if I get stuck?',
        p: ['Everyone does, usually in week two, when Acro mode feels worse than Angle did. Fly slower, higher and with bigger gates for three days. Watch your own recording once: you will see that you look at the gate you just missed and not at the next one.', 'If the drone is the problem and not the flying, our [debugging guide](/blog/fpv-drone-troubleshooting) goes through it step by step.'],
      },
      {
        h: 'Laptop too weak?',
        p: ['Many simulators run on low settings on an older laptop. Try the free demo or check the needs of the game first. If it does not run, ask a friend or your college lab for an hour a day. Do not buy a new computer before you know that you enjoy it.'],
      },
    ],
  },

  'experienced-professionals': {
    updated: DATE,
    cover: { id: 'fc_board', alt: 'A flight controller with its processor, gyro and connectors' },
    lesson: { to: '/pid-tuning', text: 'Tune a real control loop in the PID lab' },
    pics: {
      'Embedded systems and firmware': { id: 'fc_board', alt: 'A flight controller board seen from above', caption: 'A 32-bit microcontroller, a gyro on SPI, and several UARTs, on a board smaller than a matchbox.' },
      'RF engineering': { id: 'radio_link', alt: 'The radio link between the controller and the drone', caption: 'Two links, two bands, and a carbon frame that blocks both. Antenna placement matters.' },
      'Aerodynamics, physics and control': { id: 'gyro_axes', alt: 'The roll, pitch and yaw axes of a drone', caption: 'Three axes, three control loops.' },
    },
    add: [
      {
        h: 'What you will meet, by field',
        table: {
          head: ['Your field', 'In the drone', 'A good first project'],
          rows: [['Embedded', 'Real-time loop, SPI, DMA, DShot', 'Build Betaflight and add a telemetry field'], ['Power electronics', 'Three-phase bridges, spikes, heat', 'Measure ESC temperature against current'], ['Control', 'Cascaded PID, filters, delay', 'Read a Blackbox log and explain one oscillation'], ['RF', 'LoRa link, antennas, polarisation', 'Plot signal strength around the drone'], ['Software', 'MAVLink, ROS 2, simulation', 'A mission in simulation, then outdoors'], ['Vision', 'Low latency, small models', 'Track a marker and hold position']],
        },
        p: ['Betaflight, ArduPilot, PX4 and ExpressLRS are all open source. You can read exactly how a product used by many thousands of people solves the problem.'],
      },
      {
        h: 'Betaflight, ArduPilot or PX4?',
        p: ['Betaflight is made for manual flying: small, fast and simple. ArduPilot and PX4 are autopilots for missions, waypoints and many vehicle types. Learn the first for feel and tuning, and one of the others for autonomy.'],
        pic: { id: 'companion', alt: 'A companion computer connected to a flight controller', caption: 'The flight controller keeps balance. The companion computer decides where to go.' },
      },
      {
        h: 'Three habits from work that help here',
        list: ['Version control: keep every configuration dump in Git with a note about the flight.', 'One change at a time: two changes in one flight teach you nothing.', 'Measure before you believe: a log beats a feeling, and a thrust stand beats a shop page.'],
        p: ['The reverse is true as well. A drone punishes sloppy margins at once, and that makes better engineers of all of us.'],
      },
      {
        h: 'A twelve-week plan beside a job',
        steps: ['Weeks 1 to 2: simulator, half an hour a day.', 'Weeks 3 to 5: design and build a 5 inch drone, and write down every decision.', 'Weeks 6 to 7: first flights, logging on.', 'Weeks 8 to 9: read the logs, change one thing, compare.', 'Weeks 10 to 12: one project from the table, published with data.'],
        pic: { id: 'esc_board', alt: 'A four-in-one ESC with its power stages', caption: 'Four three-phase power stages on one small board.' },
      },
    ],
  },

  'tactical-fpv-army': {
    updated: DATE,
    cover: { id: 'indoor_hover', alt: 'A small drone hovering in a marked square inside a room' },
    lesson: { to: '/simulator-training', text: 'See the ten simulator levels we use in training' },
    pics: {
      'Flying without GPS': { id: 'indoor_hover', alt: 'A small drone hovering in a marked square inside a room', caption: 'Inside a building there is no GPS. The pilot does the work.' },
      'Speed and agility': { id: 'track_race', alt: 'A race course with many gates, cones and people watching', caption: 'Gate courses train line, height and speed control.' },
      'Rugged and field-repairable': { id: 'frame_assembly', alt: 'A drone frame pulled apart: plates, arms, spacers, motors and screws', caption: 'Four screws, one new arm.' },
    },
    add: [
      {
        h: 'Uses that save lives',
        list: ['Looking into a damaged building before a rescue team goes in.', 'Searching for missing people after floods and landslides.', 'Checking a bridge, tower or tunnel without a climber.', 'Giving a commander a live picture of a fire.'],
        p: ['These need calm, exact flying more than speed, and a team that has practised together.'],
        pic: { id: 'dog', alt: 'A four-legged robot used by a security team', caption: 'Ground robots and drones often work as a pair.' },
      },
      {
        h: 'The pilot is one of three',
        p: ['A useful flight needs more than good thumbs. The pilot flies and looks only at the picture. The spotter watches the sky, people and time, and says when to come back. The third person plans the route, writes the log and looks after batteries and spares.'],
        steps: ['Before: weather, airspace, route, landing place, what to do if the link is lost.', 'During: short, clear words. "Left clear." "Battery three minutes." "Land now."', 'After: charge or store the batteries, check the drone, write down what happened.'],
      },
      {
        h: 'What makes a drone easy to repair in the field',
        list: ['Single arms that come off with a few screws.', 'Plugs instead of solder joints where vibration allows it.', 'The same screws everywhere, so one tool is enough.', 'A small kit: propellers, one arm, one motor, tape, straps, a battery-powered iron and a multimeter.', 'A printed wiring diagram, because there may be no internet.'],
        p: ['We practise this against the clock: one broken arm, one team, one box of parts.'],
      },
      {
        h: 'How group training is built up',
        table: { head: ['Phase', 'Content', 'Test'], rows: [['1', 'Simulator, safety, radio discipline', 'Clean laps in Acro'], ['2', 'Small drones indoors', 'Precise flight through doors'], ['3', 'Building, soldering, repair', 'Find and fix a fault'], ['4', 'Outdoor flying in teams', 'Pilot and spotter work together']] },
        p: ['We teach flying, building and maintenance. We do not teach weapons or attack methods.'],
      },
    ],
  },

  'kids-can-fly': {
    updated: DATE,
    cover: { id: 'classroom', alt: 'A trainer in front of a class of students at computers' },
    lesson: { to: '/prerequisites', text: 'Open the first lesson together: what is a robot?' },
    pics: {
      'The tiny whoop': { id: 'tinywhoop', alt: 'A palm-sized drone with ducts around the propellers', caption: 'It fits in a hand and weighs about as much as a few coins.' },
      'Why it works for kids': { id: 'ev_skater', alt: 'A person spins slowly with arms out and fast with arms pulled in', caption: 'Arms in, and you spin faster. A small, compact drone turns quickly for the same reason.' },
      'How to start': { id: 'sim_setup', alt: 'A desktop computer with a simulator and a radio controller on a cable', caption: 'The simulator first. Nothing breaks and nobody gets hurt.' },
    },
    add: [
      {
        h: 'What a first lesson looks like',
        steps: ['Look at a drone and name its parts together.', 'Fly the simulator for ten minutes.', 'Do one small experiment with air.', 'Watch the trainer fly, then hold the radio together.', 'Finish while it is still fun.'],
        p: ['Forty minutes is plenty for young children.'],
      },
      {
        h: 'What fits which age',
        table: { head: ['Age', 'Good activities', 'An adult does'], rows: [['5 to 7', 'Paper planes, balloon rockets, simulator games', 'Everything with batteries'], ['8 to 11', 'Tiny whoop indoors, simple circuits, block programming', 'Charging'], ['12 to 14', 'Soldering a practice kit, simulator in Acro', 'Stands beside the soldering iron'], ['15 and up', 'Building a full drone, Python, robotics projects', 'Checks the first power-up']] },
        p: ['Every child is different. Let interest decide the speed.'],
      },
      {
        h: 'Three experiments for the kitchen table',
        steps: ['Let a blown-up balloon fly along a string. Air goes back, the balloon goes forward.', 'Hold a paper strip under your lip and blow over it. It rises, like a wing.', 'Spin on an office chair with arms out, then pull them in. You turn faster.'],
        p: ['Each one shows a real part of drone flight. Our [simple physics article](/blog/how-does-a-drone-fly) explains what happened.'],
        pic: { id: 'ev_balloon', alt: 'A balloon pushing air down and moving up', caption: 'The balloon rocket: the easiest way to see thrust.' },
      },
      {
        h: 'What a child really learns',
        table: {
          head: ['While they are', 'They are learning'],
          rows: [['Hovering over a mark', 'Patience and fine hand control'], ['Asking why it drifts', 'To look for a cause before blaming'], ['Changing a propeller', 'To repair instead of throwing away'], ['Counting flight minutes', 'Energy, time and simple division'], ['Flying with a friend', 'To take turns and speak clearly']],
        },
        p: ['School subjects appear by themselves. A child who wants a longer flight will ask about weight, and then you are talking about physics.'],
      },
      {
        h: 'Safety rules for the family',
        list: ['Propeller guards always on.', 'Hair tied back, face away from the drone.', 'Charging only with an adult in the room.', 'Never fly over people, pets or roads.', 'If a battery is swollen, nobody touches it.'],
      },
    ],
  },

  'best-fpv-drone-for-beginners-india': {
    updated: DATE,
    cover: { id: 'tinywhoop', alt: 'A tiny whoop, a good first FPV drone' },
    lesson: { to: '/drone-lab/configurator', text: 'Compare drone setups in the configurator' },
    pics: {
      'Start with the simulator, not the drone': { id: 'sim_view', alt: 'The view inside a drone simulator', caption: 'The simulator tells you what you like before you spend money.' },
      'Tiny whoop, 3 inch or 5 inch?': { id: 'cinewhoop', alt: 'A 3 inch drone with ducts', caption: 'A 3 inch drone with ducts sits between a whoop and a 5 inch.' },
      'Radio, goggles and batteries': { id: 'radio_top', alt: 'A radio controller for FPV drones', caption: 'The radio is the part you will keep longest. Spend a little more here.' },
    },
    add: [
      {
        h: 'What to buy, in this order',
        steps: ['A radio with hall-effect sticks and ExpressLRS.', 'A simulator.', 'A tiny whoop with four or more batteries and spare propellers.', 'Simple goggles that match the video system of the drone.', 'A good charger with a storage mode.', 'Only now a bigger drone.'],
        p: ['If you stop after step 2 because it is not for you, you have lost little. That is the idea.'],
      },
      {
        h: 'Which one fits you?',
        table: { head: ['You want to', 'Take', 'Wait with'], rows: [['Learn at home', 'Tiny whoop', '5 inch'], ['Film people and rooms', 'Tiny whoop, then a cinewhoop', 'Racing drone'], ['Do tricks outdoors', 'Tiny whoop, then a 5 inch', 'Long range'], ['Understand the technology', '5 inch kit with a trainer', 'Ready-to-fly drones']] },
      },
      {
        h: 'Questions for the seller',
        list: ['Are spare arms, motors and propellers in stock in India?', 'Which radio system is in the receiver, and does it match my radio?', 'Analog or digital video, and which goggles fit?', 'What is the full weight with battery? Above 250 g it needs registration.', 'Who helps me if it arrives broken?'],
        p: ['Read the [LiPo battery guide](/blog/lipo-battery-guide) before you order batteries. It explains the numbers on the label.'],
        pic: { id: 'pk_6', alt: 'A drone battery with main plug and balance plug', caption: 'Check the plug type: small drones and 5 inch drones use different ones.' },
      },
    ],
  },

  'fpv-simulator-practice': {
    updated: DATE,
    cover: { id: 'sim_view', alt: 'The view from a drone in a simulator, with gates ahead' },
    lesson: { to: '/simulator-training', text: 'Follow our ten simulator levels with pass marks' },
    pics: {
      'What you need': { id: 'sim_setup', alt: 'A desktop computer with a simulator and a radio controller on a cable', caption: 'One USB cable turns your radio into a game controller.' },
      'A four-week plan': { id: 'track_square', alt: 'A pilot flying a drone around a square marked with cones', caption: 'Week one: a slow square, both ways round.' },
      'Moves to master first': { id: 'figure8', alt: 'A drone flying a figure of eight around two cones', caption: 'The figure of eight shows you your weak side.' },
      'When to move to a real drone': { id: 'hover_box', alt: 'A drone hovering inside a marked box', caption: 'If you can stay in the box for a minute, you are nearly ready.' },
    },
    add: [
      {
        h: 'Which simulator?',
        p: ['Uncrashed looks close to real life and is good for freestyle. Liftoff has many drones and tracks. VelociDrone is popular with racers. Tryp FPV has large, beautiful places. All of them teach the same sticks. Take the one your computer runs smoothly, because a smooth picture matters more than a pretty one.'],
        tip: 'Buy one simulator, not three. Changing all the time feels like practice, but it is not.',
      },
      {
        h: 'A session of 25 minutes',
        steps: ['3 minutes: hover and easy circles to warm up.', '10 minutes: one drill only, for example left turns.', '7 minutes: a track, slowly and without a crash.', '5 minutes: play. Fly what you like.'],
        p: ['Write one line afterwards: what went well, what comes next. After a month you will see how far you came.'],
        pic: { id: 'track_slalom', alt: 'A drone flying a slalom between poles with flags', caption: 'Slalom: a good drill for smooth roll and yaw together.' },
      },
      {
        h: 'Drills that fix common problems',
        table: {
          head: ['If this happens', 'Practise this', 'What to watch'],
          rows: [
            ['You climb or sink in turns', 'Slow circles around one pole', 'Add a little throttle as you lean'],
            ['You drift wide after a gate', 'Two gates at a right angle', 'Start the turn before the gate, not after it'],
            ['You overshoot when you stop', 'Fly fast, then stop in the box', 'Lean back early and gently'],
            ['You lose your direction', 'Figure of eight, slowly', 'Look at the horizon, not at the ground'],
            ['Your landings are hard', 'Twenty landings in a row', 'Lower the throttle in small steps'],
          ],
        },
        p: ['Pick the row that annoys you most and do only that drill for three days. It feels boring, and it works faster than anything else.', 'When you crash, do not press reset at once. Ask what your thumbs did in the last second. The answer is nearly always one movement that came too late.'],
      },
      {
        h: 'Make it feel real',
        list: ['Use the same rates in the simulator and on your drone.', 'Set the camera angle low, about 15 to 25 degrees, while you learn.', 'Turn on wind once you are steady.', 'Sit as you will sit outdoors, with your elbows on your body.'],
        pic: { id: 'sit_good', alt: 'A pilot sitting upright at a simulator with relaxed arms', caption: 'A relaxed seat gives steady thumbs.' },
      },
    ],
  },

  'drone-pilot-training-india': {
    updated: DATE,
    cover: { id: 'course', alt: 'A training field with a landing pad, gates, a trainer and students' },
    lesson: { to: '/academy', text: 'See the 16 steps of our Academy roadmap' },
    pics: {
      'What a good course covers': { id: 'build_lab', alt: 'Students at benches building drones', caption: 'Flying, building and theory belong together.' },
      'Questions to ask before you join': { id: 'track_gates', alt: 'A drone flying through training gates', caption: 'Ask how many hours you will hold the radio yourself.' },
    },
    add: [
      {
        h: 'Three kinds of training, side by side',
        table: { head: ['', 'FPV course', 'College workshop', 'Remote pilot certificate'], rows: [['Goal', 'Fly and build well', 'First contact and a project', 'Permission for commercial flying'], ['Given by', 'Any good trainer', 'A trainer at your college', 'Only organisations approved by the DGCA'], ['Paper at the end', 'Course certificate', 'Course certificate', 'Official certificate, valid for ten years'], ['Minimum age', 'None', 'None', '18']] },
        p: ['A course certificate from us or any other trainer is not a remote pilot certificate. If someone tells you it is, be careful. The [guide to the drone rules](/blog/drone-rules-india) has the details.'],
      },
      {
        h: 'What a good first week looks like',
        steps: ['Day 1: safety, batteries, the radio, first simulator flights.', 'Day 2: Angle mode, hover and square.', 'Day 3: Acro mode, circles.', 'Day 4: how a drone works, with one taken apart on the table.', 'Day 5: first indoor flights with a small drone.', 'Day 6: gates and landings.', 'Day 7: a short flight test and honest feedback.'],
        pic: { id: 'classroom', alt: 'A trainer in front of a class of students at computers', caption: 'Small groups mean more time on the sticks.' },
      },
      {
        h: 'How to check your own progress',
        steps: ['Hover for one minute inside a two-metre box.', 'Fly a square and land on the starting point.', 'Fly a figure of eight at one height.', 'Say aloud what you do if the video goes black. The right answer is to stay calm, level out and land or disarm.', 'Find a fault that someone else has put into the drone.', 'Explain the airspace colours for the place where you stand.'],
        p: ['If you can do all six, you are a safe beginner. Many people with a certificate cannot.'],
      },
      {
        h: 'After the course',
        p: ['Skills fade without practice. Keep the simulator, join or start a club, and choose one direction. Our article on [drone and robotics careers](/blog/drone-robotics-careers-india) shows where the work is.'],
      },
    ],
  },

  'indian-drones-egire-robotics': {
    updated: DATE,
    cover: { id: 'job_survey', alt: 'A drone photographing a small town from above' },
    lesson: { to: '/academy', text: 'Start the Academy roadmap' },
    pics: {
      'Where Indian drones are used': { id: 'job_farm', alt: 'A drone spraying rows of crops', caption: 'Farming is one of the largest uses in India.' },
      'Why building skills matter': { id: 'build_lab', alt: 'A lab with students building drones', caption: 'A country that repairs its own drones does not have to wait for parts.' },
      'Rules and responsibility': { id: 'airspace', alt: 'Airspace zones around an airport', caption: 'Look at the zone before each flight.' },
    },
    add: [
      {
        h: 'The numbers',
        p: ['A government paper from February 2026 counts more than 38,500 registered drones. Under the Namo Drone Didi scheme the government planned drones for 14,500 women\'s self-help groups. Read more in [agriculture drones in India](/blog/agriculture-drones-india).'],
      },
      {
        h: 'India has built flying machines for decades',
        p: ['Long before hobby drones, Indian engineers built unmanned aircraft such as the Lakshya target drone and the Nishant. The same basics are in a small drone today: a frame, a motor, a sensor for balance and a radio link.'],
        pic: { id: 'lakshya', alt: 'The Indian Lakshya unmanned target aircraft', caption: 'Lakshya, an unmanned target aircraft developed in India.' },
      },
      {
        h: 'What it takes to make a drone in India',
        table: {
          head: ['Part', 'What a student team can do itself'],
          rows: [['Frame', 'Design it in CAD and have the carbon plates cut'], ['Small plastic parts', 'Print them on a 3D printer'], ['Circuit boards', 'Design them in free software and assemble them'], ['Battery pack', 'Join tested cells with a trainer beside you'], ['Software', 'Set up and change open-source firmware'], ['Motors and chips', 'Usually bought. This is the hard part to make locally']],
        },
        p: ['Much of a drone can be designed and assembled here today. Motors, magnets, sensors and chips are where most of the imports still are, and that is also where good engineers are needed.'],
        pic: { id: 'far_parts', alt: 'A factory, a container ship and a drone builder waiting for parts', caption: 'Every part that comes from far away costs time as well as money.' },
      },
      {
        h: 'What we build and teach with',
        p: ['We design our own teaching boards and drones, so students can see every wire and every line of the design. The pictures in our lessons are 3D models from our own library.'],
        pic: { id: 'hero_quad', alt: 'A 3D model of an EGIRE Robotics 5 inch training drone', caption: 'Our 5 inch training drone as a 3D model.' },
      },
      {
        h: 'Ideas for a student team',
        list: ['A drone that counts trees or cattle from the air.', 'A cheap test stand that measures the thrust of a motor.', 'A map of your campus with free software.', 'A small robot that follows a row of plants. Our article on [agricultural robots](/blog/agricultural-robots) shows how to begin.'],
      },
    ],
    sources: [['PIB: India\'s drone ecosystem, February 2026', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026217793801.pdf'], ['PIB: guidelines of the Namo Drone Didi scheme', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2070029']],
  },
}
