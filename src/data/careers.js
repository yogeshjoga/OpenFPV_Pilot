// Why drones, for whom, and what is happening in India. Shown at the top of the Programs page.
// Every news item was read at its link before it was added. The words are ours, not the paper's, and the numbers are the article's.

// `jobs`: [job, what you do in it, what to make first]. No salaries: we have no reliable numbers for them.
export const GROUPS = [['engineering', 'Engineering and technology'], ['field', 'Work in the field'], ['any', 'Open to any subject']]
export const FIELDS = [
  {
    id: 'electrical',
    name: 'Electrical and electronics',
    picture: 'fc_board',
    alt: 'A flight controller board with its processor, sensors and connectors',
    title: 'The whole drone runs on your subject',
    text: 'A flight controller is a small computer on a circuit board. It reads its motion sensor thousands of times a second and tells the speed controllers how fast to turn each motor. Follow that signal from chip to motor and your textbook comes alive.',
    inside: ['The processor, the motion sensor and the circuit board that joins them', 'MOSFETs that switch the battery current on and off for each motor', 'Batteries, voltage regulators and electrical noise'],
    group: 'engineering',
    hires: 'Drone makers, electronics and electric vehicle companies, repair centres',
    jobs: [
      ['PCB design engineer', 'Draw the circuit boards that carry power and signals', 'A small board you designed, soldered and tested'],
      ['Embedded systems engineer', 'Write the code that runs on the chip of a flight controller or a sensor', 'A sensor read by a microcontroller, with your notes'],
      ['Power electronics engineer', 'Design motor drivers, chargers and battery protection', 'Heat and current measured on a speed controller'],
      ['Drone repair technician', 'Find the dead part with a multimeter and replace it', 'Three real faults you found and repaired'],
    ],
    start: 'Grade 1',
  },
  {
    id: 'computer',
    name: 'Computer science and AI',
    picture: 'ai_board',
    alt: 'A small AI computer board made to ride on a drone',
    title: 'Write code that has to work in the air',
    text: 'A drone is a computer that moves. Its software keeps it level, a camera shows it the world, and a small AI board can find a person, a crop or a crack in what it sees.',
    inside: ['Flight software and the control loop that keeps the drone level', 'Computer vision with Python and OpenCV', 'Live data from the drone, shown on a dashboard'],
    group: 'engineering',
    hires: 'Software and AI companies, mapping firms, drone start-ups',
    jobs: [
      ['Computer vision engineer', 'Teach a camera to find people, crops or cracks', 'A program that counts something in drone photos'],
      ['Drone software developer', 'Work on autopilots, missions and ground station apps', 'A mission flown in a simulator from your own code'],
      ['Data and dashboard developer', 'Turn flight logs and pictures into clear charts and reports', 'A dashboard made from a real flight log'],
      ['Security engineer for connected devices', 'Protect radio links, apps and data from attack', 'A written check of one device you own'],
    ],
    start: 'Grade 1',
  },
  {
    id: 'robotics',
    name: 'Robotics and automation',
    picture: 'robot_worlds',
    alt: 'Robots in the sea, on land, in the air and in space',
    title: 'A drone is a robot that flies',
    text: 'Sensors, motors, a controller and a task: a factory arm, a warehouse cart and a drone all work this way. Learn it on a drone and you can move to any of them.',
    inside: ['How sensors, control and motors work together', 'ROS 2 and simulation before the real machine', 'Finding a fault in a system with many parts'],
    group: 'engineering',
    hires: 'Factories, warehouses, robot makers, hospitals and research labs',
    jobs: [
      ['Robotics engineer', 'Join sensors, motors and software into one machine that does a task', 'A small robot or a drone task in ROS 2'],
      ['Automation engineer', 'Set up and improve robot arms and lines in a factory', 'A simple automatic process, filmed'],
      ['Robot service engineer', 'Visit customers, find the fault and get the robot working', 'Your repair log, with photos'],
      ['Research assistant', 'Build and test new ideas with a university or a lab team', 'One experiment, written up clearly'],
    ],
    start: 'Grade 1',
  },
  {
    id: 'mechanical',
    name: 'Mechanical and aerospace',
    picture: 'job_design',
    alt: 'A drone frame on a 3D printer beside its design on a laptop',
    title: 'Make it light, strong and quick to repair',
    text: 'Every gram on a drone costs flying time. Frame, arms, motor mounts and propellers are a mechanical design problem you can hold in one hand, print the same day and test the next.',
    inside: ['Frame design, carbon fibre and 3D printing', 'Propellers, thrust and vibration', 'Screws, fits and assembly'],
    group: 'engineering',
    hires: 'Drone makers, aerospace suppliers, 3D printing and product design studios',
    jobs: [
      ['CAD and product design engineer', 'Draw frames, mounts and cases that can be made at a fair cost', 'A frame you drew, printed and flew'],
      ['Prototype maker', 'Print, cut and assemble the first version in days', 'Photos of version one, two and three'],
      ['Test engineer', 'Measure thrust, vibration and strength, and write down what broke', 'A thrust test with a graph'],
      ['Assembly and quality engineer', 'Make sure the hundredth drone is as good as the first', 'A checklist that caught a real mistake'],
    ],
    start: 'Grade 1',
  },
  {
    id: 'civil',
    name: 'Civil, survey and mapping',
    picture: 'job_survey',
    alt: 'A drone above a town, scanning a square of ground',
    title: 'Measure a site from above',
    text: 'A drone takes hundreds of overlapping photos, and software turns them into a map or a 3D model. Roads, bridges, towers and roofs can be checked without a person climbing them.',
    inside: ['Planned flights and overlapping photos', 'Maps, 3D models and GIS', 'Inspecting buildings, towers and power lines'],
    group: 'engineering',
    hires: 'Survey firms, builders, mining companies, city and road departments',
    jobs: [
      ['Drone survey pilot', 'Fly planned lines over a site and bring back sharp, overlapping photos', 'A map of your college ground'],
      ['GIS and mapping analyst', 'Turn photos into maps, heights and 3D models', 'The same map with areas and distances marked'],
      ['Site progress reporter', 'Fly a building site each week and show what changed', 'Two flights compared in one page'],
      ['Structure inspector', 'Check bridges, roofs and towers for cracks', 'A short report on one building'],
    ],
    start: 'Grade 2',
  },
  {
    id: 'air',
    name: 'Air taxis and air ambulances',
    picture: 'job_air',
    alt: 'An electric air ambulance with eight propellers above a hospital landing pad',
    title: 'The same ideas, big enough to carry people',
    text: 'An electric air taxi uses what you find on a small drone: electric motors, propellers, batteries, sensors and a flight controller. Indian companies are building them now, and the goal is to fly passengers by 2028.',
    inside: ['Lift from many propellers instead of one', 'Battery power and safety backups', 'How an aircraft is tested before people may ride in it'],
    group: 'engineering',
    hires: 'Electric aircraft companies, aircraft maintenance firms, airports',
    jobs: [
      ['Electric aircraft engineer', 'Design and test wings, motors and battery packs', 'A power and weight sum for a small aircraft'],
      ['Flight test engineer', 'Plan each test, measure it, and decide if the next one is safe', 'A test plan and its results'],
      ['Aircraft maintenance technician', 'Inspect, replace and sign off parts (needs a licence course)', 'A maintenance log for your own drone'],
      ['Landing site and flight operations', 'Handle schedules, charging and safety on the ground', 'A safety checklist you use yourself'],
    ],
    start: 'Grade 1',
  },
  {
    id: 'agriculture',
    name: 'Agriculture',
    picture: 'job_farm',
    alt: 'A spraying drone over rows of crops, with two people watching from the edge of the field',
    title: 'Spray a field without walking through it',
    text: 'A spraying drone puts water, fertiliser and crop protection where the plants need them, and the operator stands clear of the spray. A camera drone shows which part of the field is weak before the eye can see it from the road.',
    inside: ['Tanks, pumps, nozzles and droplet size', 'Flying in straight, even lines at a steady height', 'Reading crop pictures from the air'],
    group: 'field',
    hires: 'Drone service companies, farmer groups, seed and crop protection companies, or yourself',
    jobs: [
      ['Agriculture drone pilot', 'Mix, fill and spray evenly over many acres in a day', 'Straight, even passes with plain water'],
      ['Crop survey and advice', 'Read pictures of a field and tell the farmer where to look', 'A field map with the weak areas marked'],
      ['Service owner', 'Buy or rent a drone and spray for farmers in your area', 'A cost sheet for one acre'],
      ['Trainer and support for users', 'Teach farmers to fly safely and keep the pump and nozzles working', 'A one-page guide in your own language'],
    ],
    start: 'Grade 2',
  },
  {
    id: 'energy',
    name: 'Energy and power lines',
    picture: 'job_energy',
    alt: 'A drone checks rows of solar panels, one of them glowing hot, beside power line towers',
    title: 'Find the fault before the lights go out',
    text: 'Solar parks, wind turbines and power lines are long, high and hard to reach. A drone with a heat camera flies past and shows the hot panel or the loose joint in minutes.',
    inside: ['Steady flying close to a structure', 'What a heat picture shows and what it does not', 'Power, current and safety distances'],
    group: 'field',
    hires: 'Solar and wind companies, power boards, oil and gas firms, inspection services',
    jobs: [
      ['Solar park inspector', 'Fly over the panels with a heat camera and list the bad ones', 'A practice report from sample heat pictures'],
      ['Power line and tower inspector', 'Photograph joints and insulators from a safe distance', 'Sharp photos of a tall object, taken from a legal distance'],
      ['Inspection data analyst', 'Sort thousands of pictures and mark what must be repaired', 'A sorted photo set with your findings'],
      ['Maintenance planner', 'Decide what gets repaired first, and check it afterwards', 'A one-page repair plan'],
    ],
    start: 'Grade 2',
  },
  {
    id: 'rescue',
    name: 'Disaster relief and forests',
    picture: 'job_rescue',
    alt: 'A drone lowers a lifebuoy to a person on the roof of a flooded house while a rescue boat comes closer',
    title: 'Reach people when the road is gone',
    text: 'After a flood or a fire, a drone shows a rescue team where people are and which road is open. Forest teams use drones to follow animals and see smoke early.',
    inside: ['Searching an area in a planned pattern', 'Heat cameras and flying in poor light', 'Staying calm and reporting clearly'],
    group: 'field',
    hires: 'Disaster response teams, fire services, forest departments, NGOs',
    jobs: [
      ['Search and rescue drone operator', 'Search an area quickly and guide the team on the ground', 'A search exercise with a friend as the missing person'],
      ['Forest and wildlife monitor', 'Count animals, watch for smoke and map damage', 'A map of trees or water near you'],
      ['Disaster mapping volunteer or analyst', 'Turn fresh pictures into a map that rescuers can use', 'A before-and-after map from open data'],
      ['Environment survey assistant', 'Follow rivers, coasts, lakes and waste sites over time', 'The same place, flown a month apart'],
    ],
    start: 'Grade 2',
  },
  {
    id: 'delivery',
    name: 'Medicine and parcel delivery',
    picture: 'heavy_lift',
    alt: 'A drone with six rotors lowers a parcel to a landing pad beside its operator',
    title: 'Carry what matters, where roads are slow',
    text: 'Medicine, blood samples and spare parts are light and urgent, which suits a drone. Behind each flight stand people who plan routes, load safely and watch the weather.',
    inside: ['How weight changes flying time', 'Routes, airspace and safe landing places', 'What happens when the link is lost'],
    group: 'field',
    hires: 'Delivery drone companies, hospitals, health departments, logistics firms',
    jobs: [
      ['Delivery drone operator', 'Prepare, load and watch over flights along a fixed route', 'A payload test with flying times'],
      ['Route and airspace planner', 'Choose routes that are short, legal and safe', 'A planned route with emergency landing places'],
      ['Fleet technician', 'Check batteries, motors and frames between flights', 'A battery log over twenty charges'],
      ['Health logistics coordinator', 'Make sure the right box reaches the right clinic, cold and on time', 'A simple packing and handover checklist'],
    ],
    start: 'Grade 2',
  },
  {
    id: 'defence',
    name: 'Defence and police',
    picture: 'long_range',
    alt: 'A long-range drone on its way over hills',
    title: 'Fly, set up and repair under pressure',
    text: 'The Indian Army is putting drone teams into its infantry battalions, and police forces use drones to watch crowds and roads. People who can fly well, set up a drone correctly and fix it in the field are useful there.',
    inside: ['FPV flying skills, first in the simulator', 'Setting up radio, video link and failsafe', 'Finding a fault and repairing it quickly'],
    group: 'field',
    hires: 'The forces and the police through their own recruitment, and companies that supply them',
    jobs: [
      ['Drone skills for the forces or the police', 'Watch an area, guide a team and report clearly', 'Many hours in a simulator, written down'],
      ['Drone maintenance technician', 'Keep a fleet ready and repair it in the field', 'A drone repaired against the clock'],
      ['Radio and electronics technician', 'Set up links that hold, and find out why one was lost', 'A range test with notes'],
      ['Engineer at a defence supplier', 'Design, build and test drones to strict rules', 'A project with drawings, tests and a report'],
    ],
    start: 'Grade 2',
  },
  {
    id: 'pilot',
    name: 'Film, media and sport',
    picture: 'cinewhoop',
    alt: 'A small camera drone with guards around its propellers',
    title: 'You do not need an engineering degree to fly',
    text: 'Weddings, films, sport, news, property and tourism all want pictures from the air. If you like flying and filming more than soldering, this is your way in.',
    inside: ['Simulator practice, then real flying', 'Smooth camera moves and following a subject', 'Where you may fly, and the safety check before each flight'],
    group: 'any',
    hires: 'Film and wedding studios, news channels, tourism and property firms, or yourself',
    jobs: [
      ['Drone camera operator', 'Film weddings, property, news and tourism with smooth, planned moves', 'A one-minute film of one place'],
      ['FPV film and event pilot', 'Fly close, fast shots that a normal camera drone cannot', 'One long shot without a cut'],
      ['Editor for aerial video', 'Choose, cut and colour the pictures into a story', 'The same footage cut in two ways'],
      ['Drone racer or show pilot', 'Race, or fly in light shows and events', 'Your best lap times in the simulator'],
    ],
    start: 'Grade 3',
  },
  {
    id: 'trade',
    name: 'Diploma and ITI',
    picture: 'wb_bench',
    alt: 'A workbench with a soldering iron, a multimeter and hand tools',
    title: 'Good hands are hard to find',
    text: 'Every drone company needs people who solder cleanly, assemble carefully and find a fault without guessing. This is skilled work, and you learn it at the bench.',
    inside: ['Soldering, crimping and wiring', 'Using a multimeter to find a fault', 'Assembly, checks and careful records'],
    group: 'any',
    hires: 'Drone makers, service centres, electronics factories, or your own repair shop',
    jobs: [
      ['Drone assembly technician', 'Build drones to a drawing, the same way each time', 'One complete build with photos of each step'],
      ['Soldering and wiring technician', 'Make joints that hold under vibration', 'A practice board with clean joints'],
      ['Service and repair technician', 'Take in broken drones, repair and test them', 'A before-and-after repair record'],
      ['3D printing operator', 'Keep printers running and parts to size', 'Five parts that fit together'],
    ],
    start: 'Grade 1',
  },
  {
    id: 'business',
    name: 'Business, commerce and law',
    picture: 'ecosystem',
    alt: 'A drone in a circle of people who build, fly, design and make its electronics',
    title: 'Someone has to run the company',
    text: 'Drone companies need people who can explain, sell, plan, buy, insure and follow the rules. If you also know what a drone can really do, you will sound different from everyone else in the room.',
    inside: ['What a drone can and cannot do, and what it costs to run', 'Drone rules, permissions and insurance in plain words', 'How to plan a service from the first call to the bill'],
    group: 'any',
    hires: 'Drone makers and service firms, insurers, consultants, or your own start-up',
    jobs: [
      ['Sales and customer advisor', 'Find out what a customer needs and suggest the right drone or service', 'A two-minute explanation on video'],
      ['Operations manager', 'Plan people, drones, batteries and permissions for each job', 'A plan for one day of flying'],
      ['Rules and compliance assistant', 'Keep registrations, pilot papers and flight permissions in order', 'A clear summary of the drone rules, with sources'],
      ['Start-up founder', 'Find one problem worth paying for and solve it well', 'Ten talks with possible customers, written down'],
    ],
    start: 'Grade 3',
  },
  {
    id: 'teaching',
    name: 'Teaching and training',
    picture: 'classroom',
    alt: 'A teacher in front of a class of students with laptops',
    title: 'Teach what you have learned',
    text: 'Schools, colleges and training centres look for people who can explain a drone simply and keep a class safe. Teaching is also the fastest way to find out what you really understand.',
    inside: ['Explaining flight, wiring and rules in simple words', 'Running a safe practice session', 'Planning a lesson that ends with something that works'],
    group: 'any',
    hires: 'Schools, colleges, robotics labs, training centres, or your own classes',
    jobs: [
      ['Drone and robotics lab teacher', 'Run a school or college lab and its projects', 'One lesson plan, tried on real students'],
      ['Simulator coach', 'Take beginners from their first crash to a steady hover', 'A friend you taught to hover'],
      ['Drone pilot instructor', 'Train pilots at an approved centre (needs its own qualification)', 'Your flight log and clean safety record'],
      ['Course and video maker', 'Turn a hard idea into a short, clear lesson', 'A three-minute lesson online'],
    ],
    start: 'Grade 2',
  },
]

// The jobs that take turns in the big heading, with the field each one is in.
export const SHOWN_JOBS = [
  ['Drone survey pilot', 'civil'], ['Computer vision engineer', 'computer'], ['Agriculture drone pilot', 'agriculture'], ['PCB design engineer', 'electrical'],
  ['Search and rescue drone operator', 'rescue'], ['Robotics engineer', 'robotics'], ['FPV film and event pilot', 'pilot'], ['Electric aircraft engineer', 'air'], ['Solar park inspector', 'energy'],
]

// The highlight above the news: what happened with AI, and where drones are today. `queue` is how many people are drawn at the door; it shows the idea and counts nobody.
export const RUSH = [
  { id: 'ai', name: 'AI jobs', picture: 'ai_board', headline: 'The queue is already long', queue: 57, place: 'back', steps: [
    { when: 'Before 2022', text: 'Many students said: AI will not happen, it is not realistic for a job.' },
    { when: 'November 2022', text: 'ChatGPT opens to everyone, and the world notices.' },
    { when: 'Since 2024', text: 'AI agents and AI coding tools are here. Now everyone rushes for the same jobs.' },
  ] },
  { id: 'drones', name: 'Drone jobs', picture: 'cinewhoop', headline: 'You can still be near the front', queue: 4, place: 'front', steps: [
    { when: '2021', text: 'India brings in new, simpler drone rules.' },
    { when: 'Today', here: true, text: 'States plan drone policies, test sites and a drone city. This is the time to learn.' },
    { when: 'Next', text: 'As companies grow, they look for skilled people. You already have a project to show.' },
  ] },
]
// `from` is the news item below that gives the number
export const GOALS = [
  { number: '1 lakh+ jobs', text: 'Maharashtra\'s goal for drones and robots', from: 'mantralaya' },
  { number: '5,000 direct jobs', text: 'hoped for at Drone City, Kurnool', from: 'civilAviation' },
  { number: '2028', text: 'the goal for India\'s first electric air taxis', from: 'evtol' },
]

// `area`: ap = Andhra Pradesh, states = other states, forces = Army and police, air = air taxis and air ambulances, farm = farming
// `pic` is a photo in data/photos.js: free to use, and never the newspaper's own. `at: 'top'` keeps faces and flying drones in the frame.
export const NEWS = [
  { area: 'ap', pic: 'civilAviation', alt: 'Civil Aviation Minister Ram Mohan Naidu speaking at an aviation event', at: 'top', title: 'Drone City at Orvakal, Kurnool', text: 'Union Civil Aviation Minister Ram Mohan Naidu said it could bring in up to ₹5,000 crore, with about 5,000 direct and 25,000 indirect jobs once it is fully running. 600 acres are set aside for it.', paper: 'Deccan Chronicle', date: '2026-08-18', url: 'https://www.deccanchronicle.com/southern-states/andhra-pradesh/drone-city-in-kurnool-to-attract-rs-5000-crore-investments-ram-mohan-1980254' },
  { area: 'ap', pic: 'chiefMinister', alt: 'Chief Minister Chandrababu Naidu talking with navy officers in Visakhapatnam', title: 'Chief Minister Chandrababu Naidu: use drones on farms', text: 'He asked the state Drone Corporation to grow its services and use drones to cut the pesticide and fertiliser farmers need. Officials told him 45 uses for drones were ready.', paper: 'The Hans India', date: '2025-08-12', url: 'https://assets.thehansindia.com/andhra-pradesh/cm-for-deploying-drones-to-curb-pesticide-use-995899' },
  { area: 'ap', pic: 'lokesh', alt: 'Minister Nara Lokesh with other guests at a business summit in Visakhapatnam', at: 'top', title: 'Minister Nara Lokesh: skill training in clusters', text: 'The plan names drones for Rayalaseema and quantum computing for Amaravati. He said 4.10 lakh young people were trained in the state in 2024-25.', paper: 'Deccan Chronicle', date: '2025-12-31', url: 'https://www.deccanchronicle.com/southern-states/andhra-pradesh/year-2025-lokesh-heralded-a-vibrant-era-for-it-1927532' },
  { area: 'ap', pic: 'quantum', alt: 'A quantum computer on show, with gold plates and many thin cables', title: 'Amaravati Quantum Valley', text: 'Nara Lokesh asked the central government to make it a national project, and said more than 1.06 lakh learners had received training in quantum technology.', paper: 'Deccan Chronicle', date: '2026-12-21', url: 'https://www.deccanchronicle.com/southern-states/andhra-pradesh/nara-lokesh-meets-fm-seeks-national-project-status-for-amaravati-quantum-valley-2016059' },
  { area: 'ap', pic: 'elephants', alt: 'Three Indian elephants, one of them young, on the bank of a lake', title: 'Deputy Chief Minister Pawan Kalyan: drones to follow elephants', text: 'As forest minister, he told the Forest Department to use drones to track a wild herd near villages in Tirupati district.', paper: 'Telangana Today', date: '2026-08-16', url: 'https://telanganatoday.com/pawan-kalyan-directs-officials-to-use-drones-as-wild-elephants-threaten-villages-in-tirupati' },
  { area: 'forces', pic: 'djiAir', alt: 'A camera drone in flight', title: 'Kakinada police fly 13 drones', text: 'The district police chief said 96 of the police staff are trained to fly them, and 60 more will be.', paper: 'Deccan Chronicle', date: '2025-06-08', url: 'https://deccanchronicle.com/southern-states/andhra-pradesh/drones-make-policing-smarter-faster-in-kakinada-district-1884067' },
  { area: 'states', pic: 'mantralaya', alt: 'Mantralaya, the main office of the Maharashtra government in Mumbai', title: 'Maharashtra: a policy for drones and robots', text: 'The state cabinet approved it with a goal of about ₹25,000 crore of investment and more than one lakh jobs. It also plans to train around 5,000 drone pilots.', paper: 'Free Press Journal', date: '2026-06-16', url: 'https://www.freepressjournal.in/mumbai/maharashtra-unveils-unmanned-systems-policy-2026-eyes-25000-crore-investment-1-lakh-jobs' },
  { area: 'states', pic: 'droneTest', alt: 'A delivery drone with a parcel on a test field in Karnataka', title: 'Karnataka: a drone test site near Bengaluru', text: 'The state wants to speed up a flight test centre and make approvals simpler. Minister Priyank Kharge met the industry to plan it, and training workers was on the list.', paper: 'Analytics India Magazine', date: '2026-05-18', url: 'https://analyticsindiamag.com/ai-news/karnataka-fast-tracks-drone-testing-facility-near-bengaluru-policy-framework' },
  { area: 'states', pic: 'soldiersNano', alt: 'Two soldiers with a tiny drone at a joint exercise of the Indian and Australian armies', at: 'top', title: 'Tamil Nadu: drone labs for soldiers', text: 'The state drone corporation and the company Zuppa agreed to set up labs and certified training for Agniveers, about 1,000 people a year.', paper: 'Asianet Newsable (ANI)', date: '2026-09-29', url: 'https://newsable.asianetnews.com/india/zuppa-tnuavc-to-set-up-drone-training-labs-for-agniveers-personnel-articleshow-oooo3i2' },
  { area: 'forces', pic: 'soldiersDrone', alt: 'Soldiers watching a large drone take off at a joint exercise of the Indian and Australian armies', at: 'top', title: 'Indian Army: a drone platoon in each infantry battalion', text: 'Defence officials described courses of two to three weeks. They begin with 15 to 20 hours on a simulator, before any real flying.', paper: 'IANS', date: '2026-05-05', url: 'https://ianslive.in/indian-army-raises-drone-warriors-in-a-year-every-formation-now-has-ashni-platoon--20260505201810' },
  { area: 'air', pic: 'evtol', alt: 'A small electric aircraft for passengers, with rotors around its cabin, on a landing pad', title: 'Electric air taxis by 2028', text: 'That is the goal of Ram Mohan Naidu, the Civil Aviation Minister. He said a trip from airport to city could drop from two hours to 20 or 30 minutes.', paper: 'Times of Oman (ANI)', date: '2026-08-09', url: 'https://timesofoman.com/article/175400-india-aims-to-see-electric-air-taxis-fly-by-2028-testing-to-gather-pace-next-year' },
  { area: 'air', pic: 'airAmbulance', alt: 'A 3D model of an electric air ambulance with eight propellers above a landing pad', title: 'An electric air ambulance made in India', text: 'The ePlane Company has built its first prototype. It plans to start with air ambulances and hopes to fly commercially in 2028.', paper: 'StartupFeed', date: '2026-07-22', url: 'https://startupfeed.in/india-first-evtol-prototype-eplane-pt-01/' },
  { area: 'farm', pic: 'paddySprayClose', alt: 'A drone spraying a green rice field', title: 'Women who spray fields by drone', text: 'Members of women\'s self-help groups said drones let them cover more land at lower cost, and that they now earn a decent income from it.', paper: 'News On AIR (Akashvani)', date: '2025-05-25', url: 'https://www.newsonair.gov.in/drone-didis-helping-farmers-by-providing-fertilisers-with-less-cost' },
]
export const AREAS = [['all', 'All news'], ['ap', 'Andhra Pradesh'], ['states', 'Other states'], ['forces', 'Army and police'], ['farm', 'Farming'], ['air', 'Air taxis']]

// What is planned for the coming years. Each fact and number was read at its source; `by` names it and `url` opens it.
const AP_POLICY = 'https://apdti.in/wp-content/uploads/2024/11/AP-Drone-Policy-4.0-2024-29-G.O.Ms_.-No.-18-dt.-19-11-2024.pdf'
const PIB = 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026217793801.pdf'
export const COMING = [
  { id: 'centres', picture: 'build_lab', title: 'Centres to invent and test', work: 'Work for researchers, engineers, test pilots and trainers', facts: [
    { text: 'A military drone technology hub opened at IIT Kanpur, with ₹500 crore to begin.', by: 'Daily Pioneer', url: 'https://dailypioneer.com/uttar-pradesh/rajnath-singh-inaugurates-national-military-drone-hub-iit-kanpur' },
    { text: 'Andhra Pradesh plans 50 drone centres in engineering colleges, ITIs and polytechnics.', by: 'Andhra Pradesh Drone Policy', url: AP_POLICY },
  ] },
  { id: 'factories', picture: 'wb_bench', title: 'Factories to build', work: 'Work for assembly, electronics, quality and design teams', facts: [
    { text: 'A drone factory opened in Noida. The region expects over 5,000 job opportunities.', by: 'News On AIR', url: 'https://www.newsonair.gov.in/up-drone-manufacturing-company-inaugurated-in-noida/' },
    { text: 'A Bengaluru maker wants to go from about 25 drones a month to 500 within a year.', by: 'Defence Star', url: 'https://www.defencestar.in/military/army/gopalan-aerospace-opens-new-manufacturing-line-in-bengaluru-targets-20-fold-increase-in-drone-output/13075/' },
  ] },
  { id: 'users', picture: 'job_farm', title: 'People who use them', work: 'Work for pilots, map makers, repair shops and service owners', facts: [
    { text: 'India had 38,575 registered drones and 39,890 certified pilots in February 2026.', by: 'Press Information Bureau', url: PIB },
    { text: 'Drones have mapped 3.28 lakh villages, and the tax on drones is down to 5%.', by: 'Press Information Bureau', url: PIB },
  ] },
]
// In order of time. The groups overlap, so nothing on the page adds them up.
export const FORECASTS = [
  { when: 'By 2027', jobs: '25,000', who: 'Gujarat', what: 'The goal of its five-year drone policy from 2022', by: 'The News Mill (ANI)', url: 'https://thenewsmill.com/2026/12/indias-global-drone-summit-2027-focuses-on-indigenous-innovation/' },
  { when: 'By 2029', jobs: '40,000', who: 'Andhra Pradesh', what: 'Its policy goal: 15,000 direct jobs and 25,000 around them, such as repair', by: 'Andhra Pradesh Drone Policy', url: AP_POLICY },
  { when: 'By 2033', jobs: '2 lakh+', who: 'Adecco India', what: 'A forecast for drones, aircraft and space companies together', by: 'The Hans India', url: 'https://www.thehansindia.com/business/indias-space-tech-industry-to-add-over-2l-jobs-by-2033-report-1030828' },
  { when: 'Coming years', jobs: '5 lakh', who: 'World Economic Forum', what: 'A 2022 estimate, if drones become normal in Indian farming', by: 'Daily Excelsior (PTI)', url: 'https://www.dailyexcelsior.com/drones-can-help-create-usd-100-bn-gdp-boost-lakhs-of-jobs-in-india-wef-report/' },
]

// From the first day to the first job application. `where` is the program that teaches it.
export const PATH = [
  { id: 'understand', picture: 'four_forces', title: 'Understand it', text: 'What keeps a drone in the air, what each part does and where you may fly.', where: 'In all three grades' },
  { id: 'simulate', picture: 'sim_desk', title: 'Fly the simulator', text: 'A real controller and a virtual drone. Crash as often as you need to.', where: 'Grade 3 starts here' },
  { id: 'fly', picture: 'cinewhoop', title: 'Fly a real drone', text: 'Safety check, take-off, hover, circles and landing, with a trainer beside you.', where: 'Grade 2 adds this' },
  { id: 'build', picture: 'build_lab', title: 'Build your own', text: 'Solder it, wire it, program it, test it. Then find out why it does not work, and fix it.', where: 'Grade 1 adds this' },
  { id: 'project', picture: 'ai_learning', title: 'Do a project in your field', text: 'A board, a frame, a program, a map or a film: one thing that joins drones to your own subject.', where: 'With our trainers\' guidance' },
  { id: 'job', picture: 'job_design', title: 'Get ready for work', text: 'Write up what you made, put it in your CV, and practise explaining it in an interview.', where: 'Job support' },
]
