// New articles about farming, robotics and jobs. The shape of a section is explained in ../posts.js.
const AUTHOR = 'EGIRE Team'
const DATE = '2026-12-25'

export const WORK = [
  {
    slug: 'agriculture-drones-india',
    category: 'Agriculture',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'Agriculture drones in India: spraying, mapping, schemes and jobs',
    description: 'How agriculture drones work in India: spraying and crop mapping, water saved, the Namo Drone Didi scheme, the parts of a spray drone, safety and how to become an agri drone pilot.',
    keywords: ['agriculture drones India', 'spraying drone', 'Namo Drone Didi', 'agri drone pilot', 'drone in farming', 'NDVI drone', 'drone subsidy for farmers', 'agriculture drone training'],
    cover: { id: 'djiAgrasSpray', alt: 'A DJI Agras T50 agriculture drone spraying during a demonstration' },
    lesson: { to: '/prerequisites', text: 'See the robots that work on land, water and in the air' },
    intro: 'Walking through a wet field with 15 litres of pesticide on your back is slow, tiring and bad for your health. A drone does the same job from above in minutes. That is why farming is one of the first places in India where drones became everyday work.',
    sections: [
      {
        h: 'Two different jobs: treat and look',
        table: {
          head: ['', 'Spray drone', 'Mapping drone'],
          rows: [['Job', 'Puts liquid or seed on the field', 'Takes pictures of the crop'], ['Size', '25 kg and more when loaded', 'Often under 2 kg'], ['Flies', 'Low, 2 to 3 m above the crop', 'High and in straight lines'], ['Result', 'A treated field', 'A map that shows weak plants']],
        },
        p: ['The two work well together. The map shows where the problem is, and the spray drone treats only that part. This is called precision farming.'],
        pic: { id: 'job_farm', alt: 'A 3D scene of a drone spraying rows of crops', caption: 'Low, slow and in straight lines: the work of a spray drone.' },
      },
      {
        h: 'What the studies say',
        p: ['An Indian study on chickpea compared 20 litres of water per hectare with a drone to 500 litres with a knapsack sprayer. A government paper says a drone can cover at least ten times the area of a knapsack sprayer in a day.', 'Less water also means stronger drops, so dose, nozzle, height and weather must be right. Researchers still ask for field tests for each crop. A drone is a better tool, not a magic one.'],
        pic: { id: 'paddySpray', alt: 'A small drone spraying low over a green paddy field', caption: 'A drone at work over a paddy field. Nobody has to walk through the wet crop.' },
      },
      {
        h: 'The parts of a spray drone',
        list: ['A frame with six or eight strong motors, or four arms with two motors each.', 'A tank, a pump and a flow meter, so that it knows how much it has sprayed.', 'Nozzles that make drops of the right size. Too fine and the wind takes them away.', 'A radar or laser that follows the height of the crop.', 'GPS with centimetre accuracy (RTK) for straight, even lines.', 'Large batteries that are changed every flight.'],
        p: ['Everything a student learns on a small drone, from motors and ESCs to PID, is in this machine too. It is only bigger.'],
        pic: { id: 'heavy_lift', alt: 'A drone with six large propellers lifting a parcel', caption: 'Big, slow propellers lift more for each watt.' },
      },
      {
        h: 'Namo Drone Didi and other help',
        p: ['Under the Namo Drone Didi scheme the central government planned drones for 14,500 women\'s self-help groups between 2024-25 and 2025-26. The support covers 80 percent of the cost of the drone package, up to ₹8 lakh, and the rest can be a loan. The package includes 15 days of training for one member.', 'Schemes change with each budget. Ask your Krishi Vigyan Kendra or the state agriculture office what is open now before you plan with the money.'],
        tip: 'Nobody has to pay an agent to apply for a government scheme. Go to the office yourself.',
      },
      {
        h: 'Mapping: seeing what the eye cannot',
        p: ['Healthy leaves reflect a lot of near-infrared light, which we cannot see. A multispectral camera can. Software compares it with red light and gives each point a number called NDVI. Green areas on the map are strong, red areas need a visit.', 'You can learn this with free tools: OpenDroneMap for joining pictures and QGIS for maps.'],
        pic: { id: 'ndvi', alt: 'An NDVI map of round and square fields in many shades of green', caption: 'An NDVI map of watered fields. Dark green is thick, healthy crop, pale is thin crop or bare soil.' },
      },
      {
        h: 'Safety on the farm',
        list: ['Nobody stands downwind or under the drone.', 'Wear gloves, a mask and eye protection when you mix the liquid.', 'Do not spray when the wind is strong or rain is near.', 'Use only products and doses approved for drone use.', 'Keep away from power lines, wells, beehives and houses.', 'Wash the tank and nozzles after work.'],
        pic: { id: 'agri', alt: 'A large agriculture drone on show at a farm fair', caption: 'Take a good look at the size of the propellers. Keep people far away.' },
      },
      {
        h: 'How to become an agri drone pilot',
        steps: ['Learn to fly in a simulator, then on a small drone.', 'Learn batteries, motors and simple repairs. Fields are far from workshops.', 'Get a remote pilot certificate for the right class from an approved training organisation. The minimum age is 18.', 'Learn the farming side: crops, pests, nozzles and doses.', 'Start with an operator or a farmer producer group and write down every flight.'],
        p: ['The work is seasonal. People who can also map fields and repair drones have work for more months of the year. Read more in [drone and robotics careers](/blog/drone-robotics-careers-india).'],
      },
    ],
    faq: [
      { q: 'How much area can an agriculture drone spray in a day?', a: 'It depends on the tank, the batteries and the field. Reports from India speak of about 15 to 20 acres a day, against 2 to 3 acres with a knapsack sprayer.' },
      { q: 'Do I need a licence to fly a spray drone in India?', a: 'Spray work is commercial and the drones are heavy, so the pilot needs a remote pilot certificate and the drone needs a registration number.' },
      { q: 'Who can get the Namo Drone Didi subsidy?', a: 'Selected women\'s self-help groups under DAY-NRLM. The support is 80 percent of the package cost, up to ₹8 lakh.' },
      { q: 'What is NDVI?', a: 'A number from near-infrared and red light that shows how much healthy green leaf there is. It helps farmers find weak areas early.' },
    ],
    sources: [
      ['AgroPages: area sprayed per day', 'https://news.agropages.com/News/print-51850.htm'],
      ['PIB: guidelines of the Namo Drone Didi scheme', 'https://pib.gov.in/PressReleasePage.aspx?PRID=2070029'],
      ['PIB: drones in agriculture, government paper', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2022/mar/doc202231124201.pdf'],
      ['Indian Journal of Agricultural Sciences (ICAR): drone and knapsack spraying', 'https://epubs.icar.org.in/index.php/IJAgS/article/view/168231'],
      ['DJI Agras T50 specifications', 'https://ag.dji.com/t50/specs'],
    ],
  },
  {
    slug: 'agricultural-robots',
    category: 'Agriculture',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'Agricultural robots: how robots weed, pick, milk and drive on farms',
    description: 'Agri robotics explained for students: weeding robots, driverless tractors, picking arms and drones, the sensors and AI inside them, and a small farm robot you can build.',
    keywords: ['agricultural robots', 'agri robotics', 'weeding robot', 'autonomous tractor', 'fruit picking robot', 'smart farming India', 'robotics project agriculture', 'AI in agriculture'],
    cover: { id: 'weeder', alt: 'A FarmWise Titan robot removing weeds between rows of vegetables at night' },
    lesson: { to: '/prerequisites', text: 'Meet more robots in the first Academy lesson' },
    intro: 'A farm is one of the hardest places for a robot. The ground is soft, the light changes, and no two plants look the same. That makes it one of the best places to learn robotics, because every solution helps someone.',
    sections: [
      {
        h: 'The main kinds of farm robot',
        table: {
          head: ['Robot', 'What it does', 'The hard part'],
          rows: [['Weeding robot', 'Removes weeds between the plants', 'Telling a weed from a crop'], ['Driverless tractor', 'Ploughs and sows along a set path', 'Staying safe near people'], ['Picking arm', 'Picks fruit and vegetables', 'Holding a tomato without crushing it'], ['Milking robot', 'Milks a cow when she wants', 'Finding the udder of a moving animal'], ['Drone', 'Sprays and makes maps', 'Short flight time']],
        },
        p: ['All of them follow the same loop: sense, think, act.'],
        pic: { id: 'milkingRobot', alt: 'A cow standing in a milking robot', caption: 'A milking robot. The cow walks in when she wants, and a sensor guides the arm.' },
      },
      {
        h: 'Weeding robots',
        p: ['A camera looks down at the row. A neural network, trained on many thousands of pictures, marks each plant as crop or weed. Then small blades, a drop of liquid or a laser removes only the weed. The farmer uses far less weedkiller.'],
      },
      {
        h: 'How the robot finds its way',
        p: ['Normal GPS can be several metres wrong, which is wider than a row of crops. Farm robots use RTK: a second GPS receiver on a known point sends corrections, and the error shrinks to a few centimetres. Cameras and lidar then watch for people, animals and stones.'],
        pic: { id: 'robotTractors', alt: 'Two driverless compact tractors between rows in a vineyard', caption: 'Driverless tractors in a vineyard in Texas. The rows leave little room for error.' },
      },
      {
        h: 'The parts you would recognise',
        list: ['Brushless motors with controllers, as on a drone.', 'Lithium batteries, often with solar panels.', 'A small computer such as a Raspberry Pi or Jetson for the camera.', 'A microcontroller for the motors.', 'ROS 2, the software that lets the parts talk to each other.'],
        p: ['If you have built one drone, you already know half of a farm robot.'],
        pic: { id: 'companion', alt: 'A small computer connected to a flight controller', caption: 'Many robots have two brains: one keeps balance, the other understands the picture.' },
      },
      {
        h: 'Robots for Indian farms',
        p: ['Most farms in India are small, so a huge machine does not fit. Useful ideas are small, shared and easy to repair: a drone that serves a whole village, a light weeder for cotton rows, a sensor that opens the drip line only when the soil is dry.', 'A robot that a local mechanic can fix is worth more than a clever one that waits for a part.'],
        pic: { id: 'job_farm', alt: 'A drone spraying rows of crops', caption: 'One drone can serve many small farms in a village.' },
      },
      {
        h: 'Build a small one: a plant-row follower',
        steps: ['Take a two-wheel robot car with a microcontroller and a motor driver.', 'Add a camera on a small computer, looking down and forward.', 'Find green in the picture with OpenCV and work out the middle of the row.', 'Steer towards the middle with a simple P controller. It is the same P as in a drone.', 'Test it on a row of pots, then outside, and note where it fails.', 'Next step: train a small model to tell two kinds of leaf apart.'],
        p: ['This makes a strong college project because you can measure it: how far does it go without a mistake? Our [robotics learning path](/blog/learn-robotics-ai-ros2) shows what to learn first.'],
        pic: { id: 'vision_loop', alt: 'A drone camera sees a person and draws a box around them', caption: 'The camera sees, the computer finds, the motors follow. On a farm the target is a row of plants.' },
      },
    ],
    faq: [
      { q: 'What are agricultural robots used for?', a: 'Weeding, spraying, sowing, picking, milking and watching the crop. Drones are the most common farm robots today.' },
      { q: 'Is agri robotics a good project for students?', a: 'Yes. A row follower, a leaf disease detector or an automatic drip controller can be built with common parts and tested in a real garden.' },
      { q: 'What should I learn for agri robotics?', a: 'Python, basic electronics, OpenCV for pictures, ROS 2, and a little about crops from someone who grows them.' },
    ],
  },
  {
    slug: 'drone-robotics-careers-india',
    category: 'Careers',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'Drone and robotics careers in India: growing sectors and how to start',
    description: 'Which drone and robotics sectors are growing in India, the jobs in each one, the skills employers ask for, and a plan for students from any branch, without false promises.',
    keywords: ['drone careers India', 'drone pilot jobs India', 'robotics careers India', 'drone engineer', 'booming sectors in India', 'future technology careers', 'drone job after btech', 'drone pilot salary'],
    cover: { id: 'job_design', alt: 'A 3D printer with a drone frame, a caliper, and a laptop with the same frame on its screen' },
    lesson: { to: '/academy', text: 'Follow the Academy roadmap, step by step' },
    intro: 'Drones are often called a booming sector. That is partly true and partly advertising. This article shows where there is real work, what people in it do all day, and how a student can get there honestly.',
    sections: [
      {
        h: 'How big is it now?',
        p: ['A government paper from February 2026 counts 38,575 registered drones in India, 39,890 remote pilot certificates and 244 approved training organisations.', 'Look at those two numbers together. There are about as many certified pilots as registered drones. A certificate alone will not get you a job. A pilot who can also map, repair, write code or understand crops stands out.'],
        pic: { id: 'ecosystem', alt: 'A drone in a circle of people who build, fly, design and make its electronics', caption: 'Flying is one job of many around a drone.' },
      },
      {
        h: 'Where the work is',
        table: {
          head: ['Sector', 'What people do', 'Skills that help'],
          rows: [
            ['Agriculture', 'Spray and map fields', 'Flying, crops, repair'],
            ['Survey and construction', 'Make maps and 3D models', 'GIS, photogrammetry, accuracy'],
            ['Inspection', 'Check towers, lines, solar parks', 'Calm flying, reports, thermal cameras'],
            ['Film and events', 'FPV and camera shots', 'Flying, editing, working with a crew'],
            ['Manufacturing', 'Design, build and test drones', 'CAD, electronics, soldering, test logs'],
            ['Software and AI', 'Autopilots, vision, data', 'C++, Python, ROS 2, computer vision'],
            ['Training', 'Teach and maintain fleets', 'Experience and patience'],
          ],
        },
        p: ['Factory robots, warehouse robots and hospital robots use the same skills as the software and manufacturing rows, so you are not tied to drones.'],
        pic: { id: 'job_survey', alt: 'A drone photographing a small town from above', caption: 'Survey work pays for accurate maps, not for flying time.' },
      },
      {
        h: 'Which branch fits where?',
        list: ['Electronics and electrical: ESCs, flight controllers, power, radio.', 'Computer science: autonomy, vision, mission software.', 'Mechanical and aerospace: frames, propellers, vibration, testing.', 'Civil: survey, volume measurement, site progress.', 'Agriculture: spraying, crop health, advice to farmers.', 'Diploma and ITI: assembly, soldering, repair and field service. Good hands are hard to find.'],
      },
      {
        h: 'What employers look at',
        p: ['Something you made and can explain. A short video of your drone, a page about what went wrong and how you fixed it, a flight log with your notes, or code that others can run. That tells more than a list of course names.', 'In an interview you may get a dead drone and a multimeter. Our [debugging guide](/blog/fpv-drone-troubleshooting) is good practice for that.'],
        pic: { id: 'build_lab', alt: 'Students building drones at benches in a lab', caption: 'Build one, break it, repair it, write about it.' },
      },
      {
        h: 'A one-year plan beside college',
        steps: ['Months 1 to 2: simulator and the basics of [how a drone flies](/blog/how-does-a-drone-fly).', 'Months 3 to 5: solder and build one drone. Write down every fault.', 'Months 6 to 7: tune it, fly it, read a log.', 'Months 8 to 10: pick one direction (mapping, vision, FPV film or repair) and do a real project for someone.', 'Months 11 to 12: put it online, apply for internships, and get a remote pilot certificate if the job needs flying.'],
        p: ['One finished project beats five that are nearly done.'],
      },
      {
        h: 'Be careful with big promises',
        list: ['Nobody can guarantee a job. We give job support and readiness training, not a job guarantee.', 'Ask for the name on the DGCA list of approved training organisations before you pay for a pilot certificate course.', 'Very high salaries in advertisements are usually the best case. Ask people who do the work.', 'Never pay for a job offer.'],
        tip: 'Ask any course: how many hours do I fly myself, and may I talk to a former student?',
      },
    ],
    faq: [
      { q: 'Is drone technology a good career in India?', a: 'It is growing in farming, survey, inspection, film and manufacturing. It is a good choice if you add a second skill to flying, such as mapping, repair, electronics or programming.' },
      { q: 'What is the salary of a drone pilot in India?', a: 'It varies a lot with the sector, the place and your second skill, and we do not have a reliable average to give you. Ask operators in your area, and be careful with numbers in advertisements.' },
      { q: 'Can I work with drones without an engineering degree?', a: 'Yes. Flying, spraying, assembly, repair and filming do not need one. For a remote pilot certificate you need to be at least 18 and have passed class 10.' },
      { q: 'Which programming language should I learn for drones?', a: 'Python first, for logs, pictures and simple missions. Then C or C++ if you want to work on flight controllers.' },
    ],
    sources: [
      ['PIB: India\'s drone ecosystem, February 2026', 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026217793801.pdf'],
      ['IANS: registered drones pass 38,500', 'https://ianslive.in/indias-registered-drone-count-crosses-38500-mark-as-ecosystem-surges--20260217132704'],
      ['Airbitola: drone pilot certificate, rules and careers', 'https://www.airbitola.com/insights/drone-pilot-certificate-india-rules-and-careers'],
    ],
  },
  {
    slug: 'learn-robotics-ai-ros2',
    category: 'Robotics',
    author: AUTHOR,
    published: DATE,
    updated: DATE,
    title: 'How to learn robotics and AI: from a first motor to ROS 2',
    description: 'A robotics learning path for students in India: electronics, Python, control, computer vision, ROS 2 and AI, with a small project at every step and what to skip at first.',
    keywords: ['how to learn robotics', 'robotics for beginners India', 'learn ROS 2', 'AI and robotics course', 'robotics roadmap', 'robotics projects for students', 'computer vision drone'],
    cover: { id: 'robot_worlds', alt: 'Robots on land, in water, in the air and in space' },
    lesson: { to: '/prerequisites', text: 'Begin with the free lesson: what is a robot?' },
    intro: 'Robotics feels endless because it mixes three subjects: things that move, things that sense and things that think. You do not need to master all three before you start. You need one small robot that works, and then a better one.',
    sections: [
      {
        h: 'Every robot does three things',
        p: ['It senses with cameras, gyros or distance sensors. It decides with a program. It acts with motors. Then it looks again, because the world has changed. A vacuum robot, a drone and a Mars rover all run this loop.'],
        pic: { id: 'vision_loop', alt: 'A drone camera sees a person and draws a box around them', caption: 'Sense: the camera sees a person. Think: the computer marks them. Act: the drone follows.' },
      },
      {
        h: 'The path, with a project at each step',
        table: {
          head: ['Step', 'Learn', 'Build'],
          rows: [
            ['1', 'Voltage, current, a microcontroller', 'A lamp that turns on in the dark'],
            ['2', 'Motors, drivers, batteries', 'A car you steer from a phone'],
            ['3', 'Sensors and simple control', 'A line follower with a P controller'],
            ['4', 'Python and OpenCV', 'A camera that follows a coloured ball'],
            ['5', 'ROS 2 and simulation', 'A robot that drives round a room in Gazebo'],
            ['6', 'Maps and planning', 'A robot that finds its own way to a point'],
            ['7', 'Machine learning', 'A detector you trained on your own pictures'],
          ],
        },
        p: ['Give each step two to four weeks. Move on when it works, not when it is perfect.'],
      },
      {
        h: 'Control: the part people skip',
        p: ['Many beginners jump from a blinking light to AI. In between is control: how do you make a motor go exactly where you want? A line follower that wobbles teaches you P. One that does not wobble teaches you D. The same idea keeps a drone level, as our [PID guide](/blog/pid-tuning-for-beginners) shows.'],
        pic: { id: 'pid_p', alt: 'Three cars: far from the middle of the lane, nearer, and exactly in it', caption: 'Far from the line, steer hard. Close to it, steer gently. That is P.' },
      },
      {
        h: 'What ROS 2 is, in plain words',
        p: ['A robot runs many small programs at once: one reads the camera, one drives the wheels, one plans the route. ROS 2 is the postal service between them. Each program is a node. Nodes send messages on named topics, and others listen.', 'Because of that you can swap a camera without touching the rest, and test everything in a simulator first. It is free and runs best on Ubuntu Linux.'],
        pic: { id: 'turtlebot', alt: 'Two TurtleBot robots on wheels, one following a person', caption: 'TurtleBots, small robots made for learning ROS. This one follows a person.' },
        tip: 'Pick a long-term support release of ROS 2 and stay with it. Most problems beginners have come from mixing versions.',
      },
      {
        h: 'Where AI fits in',
        p: ['AI is very good at one thing in robotics: understanding messy input such as pictures and sound. It is not the best tool for keeping balance, where a small, fast rule is safer and easier to check. Good robots use both.'],
        pic: { id: 'ai_board', alt: 'An AI computer mounted above a flight controller, with a camera', caption: 'A small computer on the robot can run a trained model without the internet.' },
      },
      {
        h: 'Why a drone is a good teacher',
        p: ['One drone gives you power electronics, sensors, control, radio, mechanics and software in something you can hold. If the code is wrong, you see it at once. That is why our robotics students build a drone too, and why our [article for engineers](/blog/experienced-professionals) starts there.'],
        pic: { id: 'companion', alt: 'A flight controller connected to a companion computer on a drone', caption: 'Add a small computer to a drone and you have a flying robot.' },
      },
      {
        h: 'What you do not need at first',
        list: ['An expensive robot arm. Simulate one.', 'A powerful graphics card. Train small models in a free online notebook.', 'All the mathematics. Learn vectors and a little trigonometry now, and matrices when a project asks for them.', 'Ten courses. One course and three projects are better.'],
      },
    ],
    faq: [
      { q: 'How do I start learning robotics with no experience?', a: 'Start with a microcontroller kit and make one sensor control one light. Then add motors. You can learn Python at the same time.' },
      { q: 'Should I learn Arduino or Raspberry Pi first?', a: 'A microcontroller such as Arduino or ESP32 first, for motors and sensors. A Raspberry Pi when you want cameras, Python and ROS 2.' },
      { q: 'Is ROS 2 difficult?', a: 'The idea is simple, but the setup takes patience. Learn basic Linux and Python first, then follow the official tutorials in order.' },
      { q: 'What age can children start robotics?', a: 'Simple kits and block programming work from about 7 or 8, with help from an adult. We teach learners from age 5 with guided activities.' },
    ],
    sources: [['ROS 2 documentation and tutorials', 'https://docs.ros.org/']],
  },
]
