// Groups of pilots for "Flying together", with the channel of each. `verdict` is what the lesson says about it, and the test checks it.
export const GROUPS = [
  { id: 'near', label: 'Two, too close', channels: [['F', 3], ['F', 4]], verdict: 'overlap', says: 'F3 and F4 are only 20 MHz apart. The two pictures run into each other, and both pilots see stripes or the picture of the other one.' },
  { id: 'trap', label: 'Three, with a ghost', channels: [['F', 2], ['F', 4], ['F', 6]], verdict: 'ghost', says: '40 MHz apart looks fine. But F2 and F4 together make a ghost at 5840 MHz, exactly on F6. And F4 and F6 make one on F2. Two of the three pilots get a bad picture.' },
  { id: 'three', label: 'Three pilots', channels: [['R', 1], ['R', 4], ['R', 8]], verdict: 'good', says: 'Wide gaps, and every ghost lands in an empty place. In India, R1 and R8 are outside the licence-free range.' },
  { id: 'four', label: 'Four pilots', channels: [['R', 1], ['R', 3], ['R', 6], ['R', 8]], verdict: 'good', says: 'A favourite at races. In India, R1 and R8 are outside the licence-free range.' },
  { id: 'five', label: 'Five pilots', channels: [['R', 1], ['R', 2], ['F', 2], ['F', 4], ['E', 5]], verdict: 'good', says: 'Three bands mixed, because Raceband alone has no five channels free of ghosts here. All five should use low power.' },
  { id: 'india', label: 'Four pilots, India', channels: [['R', 3], ['R', 4], ['B', 6], ['A', 1]], verdict: 'good', india: true, says: 'All four channels are between 5725 and 5875 MHz. This is the group to use in class, at 25 mW.' },
]
