// The names on the pictures of the build cards: what each part is called and where it is (percent from the left and the top).
// Made together with public/images/parts/*.webp by teaching/3d-library/scripts/to_site.py, from the 3D models.
export const PICTURE_LABELS = {
  'soldering-iron': [
    { text: 'Temperature display', to: [18.0, 62.9], row: 'top' },
    { text: 'Iron stand', to: [46.2, 48.3], row: 'top' },
    { text: 'Hot tip', to: [54.4, 89.2], row: 'bottom' },
  ],
  'solder-wire': [
    { text: 'Wound on a spool', to: [25.8, 27.2], row: 'top' },
    { text: 'Flux core inside (cut open, enlarged)', to: [65.7, 77.8], row: 'top' },
    { text: 'Tin-lead or lead-free wire', to: [62.4, 89.5], row: 'bottom' },
  ],
  'flux': [
    { text: 'Flux paste', to: [53.5, 35.4], row: 'top' },
    { text: 'Plunger', to: [87.6, 29.9], row: 'top' },
    { text: 'Fine needle tip', to: [26.1, 47.2], row: 'bottom' },
  ],
  'solder-wick': [
    { text: 'Copper braid', to: [50.8, 75.3], row: 'bottom' },
    { text: 'Soaks up old solder', to: [75.4, 69.7], row: 'bottom' },
  ],
  'solder-sucker': [
    { text: 'Heat-proof nozzle', to: [6.2, 63.9], row: 'top' },
    { text: 'Push button', to: [60.7, 39.2], row: 'top' },
    { text: 'Spring pushes the plunger', to: [82.4, 43.0], row: 'bottom' },
  ],
  'helping-hands': [
    { text: 'Alligator clip', to: [39.8, 46.1], row: 'top' },
    { text: 'Magnifier', to: [64.8, 5.0], row: 'top' },
    { text: 'Bendy arm', to: [25.8, 60.1], row: 'bottom' },
  ],
  'heat-gun': [
    { text: 'On / off switch', to: [33.5, 16.7], row: 'top' },
    { text: 'Hot-air nozzle', to: [82.8, 12.9], row: 'top' },
    { text: 'Handle', to: [37.5, 76.5], row: 'bottom' },
  ],
  'wire-stripper': [
    { text: 'Insulated handles', to: [41.0, 34.5], row: 'top' },
    { text: 'Notches for each wire size', to: [66.5, 28.8], row: 'top' },
    { text: 'Cuts the jacket, not the copper', to: [70.9, 54.4], row: 'bottom' },
  ],
  'wire-cutter': [
    { text: 'Return spring', to: [51.1, 55.1], row: 'top' },
    { text: 'Flat cutting edge', to: [80.2, 39.2], row: 'top' },
    { text: 'Grip handles', to: [56.0, 74.5], row: 'bottom' },
  ],
  'needle-nose-pliers': [
    { text: 'Soft grips', to: [45.5, 33.5], row: 'top' },
    { text: 'Long tapered jaws', to: [85.3, 23.8], row: 'top' },
    { text: 'Pivot', to: [65.0, 36.4], row: 'bottom' },
  ],
  'hex-drivers': [
    { text: 'Grooved metal handle', to: [38.6, 33.4], row: 'top' },
    { text: 'Size marked on each one', to: [28.8, 88.1], row: 'bottom' },
    { text: 'Hex tip fits the screw', to: [72.5, 72.1], row: 'bottom' },
  ],
  'screwdriver-set': [
    { text: 'Cross (Phillips) tip', to: [8.4, 46.5], row: 'top' },
    { text: 'Insulated grip', to: [74.0, 13.9], row: 'top' },
    { text: 'Flat tip', to: [12.6, 69.1], row: 'bottom' },
  ],
  'tweezers': [
    { text: 'Fine pointed tips', to: [21.7, 45.8], row: 'top' },
    { text: 'Spring arms', to: [52.8, 25.3], row: 'top' },
    { text: 'ESD-safe: no static zaps', to: [89.5, 27.0], row: 'bottom' },
  ],
  'multimeter': [
    { text: 'Reads volts', to: [52.2, 11.6], row: 'top' },
    { text: 'Probes in the battery plug', to: [52.5, 76.1], row: 'bottom' },
    { text: 'Mode dial', to: [59.3, 32.0], row: 'bottom' },
  ],
  'smoke-stopper': [
    { text: 'Battery goes here: pins', to: [5.5, 59.1], row: 'top' },
    { text: 'Green: all is well. Red: a short', to: [56.0, 37.8], row: 'top' },
    { text: 'Drone goes here: sockets', to: [90.7, 39.6], row: 'top' },
    { text: 'Trips at 1 A or 2 A', to: [59.8, 43.9], row: 'bottom' },
  ],
  'digital-caliper': [
    { text: 'Fixed jaw', to: [7.9, 48.0], row: 'top' },
    { text: 'Digital reading (mm)', to: [34.6, 32.9], row: 'top' },
    { text: 'Scale in millimetres', to: [80.6, 35.5], row: 'bottom' },
  ],
  'hot-glue-gun': [
    { text: 'Glue stick', to: [19.0, 12.8], row: 'top' },
    { text: 'Hot nozzle', to: [88.6, 18.0], row: 'top' },
    { text: 'Squeeze the trigger', to: [58.7, 46.3], row: 'bottom' },
  ],
  'double-sided-tape': [
    { text: 'Roll of foam tape', to: [26.5, 20.4], row: 'top' },
    { text: 'Sticky on both sides', to: [51.9, 53.4], row: 'bottom' },
    { text: 'Holds a flight controller', to: [81.0, 51.9], row: 'bottom' },
  ],
  'zip-ties': [
    { text: 'Bundles wires neatly', to: [39.9, 42.0], row: 'top' },
    { text: 'Locking head', to: [8.9, 73.4], row: 'bottom' },
    { text: 'Toothed strap', to: [60.2, 74.9], row: 'bottom' },
  ],
  'electrical-tape': [
    { text: 'Insulating vinyl tape', to: [24.5, 43.7], row: 'top' },
    { text: 'Stretches to seal', to: [44.3, 68.8], row: 'bottom' },
    { text: 'Covers bare joints', to: [70.0, 74.6], row: 'bottom' },
  ],
  'silicone-14awg': [
    { text: 'Silicone jacket', to: [42.3, 32.9], row: 'top' },
    { text: '14 AWG: battery power', to: [87.3, 34.8], row: 'top' },
    { text: 'Copper strands inside', to: [57.2, 77.1], row: 'bottom' },
  ],
  'silicone-16awg': [
    { text: 'Silicone jacket', to: [57.2, 47.9], row: 'top' },
    { text: 'Copper strands inside', to: [93.4, 54.9], row: 'top' },
    { text: '16 to 18 AWG: motor wires', to: [54.8, 63.6], row: 'bottom' },
  ],
  'silicone-20awg': [
    { text: 'Soft jacket', to: [41.7, 42.1], row: 'top' },
    { text: 'Thin copper strands', to: [77.5, 35.1], row: 'top' },
    { text: 'Signal wires: 20 to 30 AWG', to: [62.3, 50.3], row: 'bottom' },
  ],
  'coax-cable': [
    { text: 'Outer jacket', to: [29.0, 41.5], row: 'top' },
    { text: 'Braided shield', to: [60.7, 35.2], row: 'top' },
    { text: 'Insulator', to: [75.6, 44.6], row: 'bottom' },
    { text: 'Centre wire carries the video signal', to: [91.2, 36.5], row: 'bottom' },
  ],
  'xt60': [
    { text: '+ is red, − is black', to: [21.3, 50.0], row: 'top' },
    { text: '60 A: the battery plug', to: [69.1, 62.6], row: 'top' },
    { text: 'Male plug: pins', to: [29.1, 68.2], row: 'bottom' },
    { text: 'Female plug: sockets', to: [65.0, 80.6], row: 'bottom' },
  ],
  'xt30': [
    { text: '30 A: smaller drones', to: [50.2, 66.6], row: 'top' },
    { text: 'XT60, for size', to: [78.0, 46.9], row: 'top' },
    { text: 'Male plug: pins', to: [22.7, 69.9], row: 'bottom' },
    { text: 'Female plug: sockets', to: [46.8, 79.0], row: 'bottom' },
  ],
  'balance-jst-xh': [
    { text: 'LiPo battery', to: [21.4, 16.2], row: 'top' },
    { text: 'One thin wire per cell, plus one', to: [76.9, 59.6], row: 'top' },
    { text: 'JST-XH plug: lets a charger check every cell', to: [86.9, 89.8], row: 'bottom' },
  ],
  'jst-connectors': [
    { text: 'Bigger plug, more current', to: [21.7, 51.6], row: 'top' },
    { text: 'Tiny: cameras, GPS', to: [53.7, 58.5], row: 'top' },
    { text: 'Clip locks it in place', to: [80.9, 57.2], row: 'top' },
  ],
  'dupont-servo': [
    { text: 'Servo plug: ground, power, signal', to: [15.5, 46.1], row: 'top' },
    { text: 'Dupont jumper: socket', to: [61.3, 76.2], row: 'bottom' },
    { text: 'Dupont jumper: pin', to: [74.3, 79.9], row: 'bottom' },
  ],
  'capacitor': [
    { text: 'Capacity and voltage', to: [18.5, 27.5], row: 'top' },
    { text: 'Stripe marks the minus leg', to: [29.9, 16.8], row: 'top' },
    { text: 'Two legs: the longer one is +', to: [20.2, 68.9], row: 'bottom' },
  ],
  'bec': [
    { text: 'Battery in (6 to 25 V)', to: [18.9, 53.5], row: 'top' },
    { text: 'Coil and chip steady the voltage', to: [53.4, 36.5], row: 'top' },
    { text: 'Steady 5 V out', to: [84.2, 42.6], row: 'bottom' },
  ],
  'sma-connectors': [
    { text: 'SMA plug: a pin', to: [21.6, 51.9], row: 'top' },
    { text: 'SMA socket: a hole', to: [62.2, 38.4], row: 'top' },
    { text: 'RP-SMA plug: a hole', to: [23.2, 87.8], row: 'bottom' },
    { text: 'RP-SMA socket: a pin', to: [77.4, 69.7], row: 'bottom' },
  ],
  'ufl-mmcx': [
    { text: 'U.FL: tiny, presses on', to: [31.8, 44.3], row: 'top' },
    { text: 'Thin cable to the antenna', to: [60.4, 37.0], row: 'top' },
    { text: 'MMCX: round, snaps on', to: [71.3, 67.9], row: 'bottom' },
  ],
  'frame-screws-nuts': [
    { text: 'Hex socket head', to: [28.3, 29.6], row: 'top' },
    { text: 'Nylon ring: will not shake loose', to: [71.9, 53.9], row: 'top' },
    { text: 'Thread: M3', to: [28.9, 50.4], row: 'bottom' },
    { text: 'Smaller M2', to: [50.6, 60.7], row: 'bottom' },
  ],
  'standoffs': [
    { text: 'Keeps the plates apart', to: [67.1, 41.2], row: 'top' },
    { text: 'Aluminium: strong', to: [13.1, 63.7], row: 'bottom' },
    { text: 'Nylon: light and cheap', to: [61.9, 82.9], row: 'bottom' },
  ],
  'rubber-grommets': [
    { text: 'Flight controller board', to: [36.1, 34.0], row: 'top' },
    { text: 'Soft rubber mount (enlarged)', to: [85.7, 25.5], row: 'top' },
    { text: 'Stops the frame shaking the gyro', to: [23.9, 60.4], row: 'bottom' },
  ],
  'carbon-arms': [
    { text: 'Carbon-fibre weave', to: [39.4, 35.2], row: 'top' },
    { text: 'Motor mount holes', to: [65.5, 19.4], row: 'top' },
    { text: 'Bolts to the frame body', to: [22.4, 70.0], row: 'bottom' },
  ],
  'battery-strap': [
    { text: 'Metal buckle', to: [71.5, 10.5], row: 'top' },
    { text: 'Strap holds the battery', to: [71.7, 30.4], row: 'top' },
    { text: 'Rubber pad stops sliding', to: [78.3, 49.9], row: 'bottom' },
  ],
  'flight-controller': [
    { text: 'USB: tune it here', to: [17.0, 48.4], row: 'top' },
    { text: 'Chip for on-screen data', to: [43.7, 27.8], row: 'top' },
    { text: 'Plugs for the other parts', to: [71.5, 64.7], row: 'bottom' },
  ],
  'esc-4in1': [
    { text: 'Power chips drive the motors', to: [67.6, 22.6], row: 'top' },
    { text: 'Motor pads: three for each motor', to: [16.1, 58.3], row: 'bottom' },
    { text: 'Battery pads', to: [68.8, 68.6], row: 'bottom' },
  ],
  'receiver': [
    { text: 'Antenna', to: [40.5, 12.5], row: 'top' },
    { text: 'Radio chip', to: [50.0, 38.9], row: 'top' },
    { text: '4 wires to the flight controller', to: [35.8, 79.5], row: 'bottom' },
  ],
  'vtx-camera': [
    { text: 'Antenna: always on before power', to: [37.1, 9.6], row: 'top' },
    { text: 'VTX: sends the picture by radio', to: [64.8, 40.9], row: 'top' },
    { text: 'Camera: the eye of the drone', to: [19.1, 61.1], row: 'bottom' },
  ],
  'heat-shrink': [
    { text: 'Tube before heating', to: [20.3, 38.1], row: 'top' },
    { text: 'Shrinks tight around the wire', to: [35.1, 61.6], row: 'bottom' },
    { text: 'Bare solder joint: a short risk', to: [58.4, 59.5], row: 'bottom' },
  ],
  'lipo-checker': [
    { text: 'Plugs into the balance lead', to: [79.3, 50.4], row: 'top' },
    { text: 'Beeps if a cell is low', to: [90.1, 63.3], row: 'top' },
    { text: 'Voltage of every cell in turn', to: [83.1, 82.3], row: 'bottom' },
  ],
  'lipo-bag': [
    { text: 'Charge and store the battery inside', to: [45.0, 48.9], row: 'top' },
    { text: 'Fold the flap down and shut it', to: [55.8, 29.8], row: 'top' },
    { text: 'Fire-resistant bag', to: [66.9, 69.5], row: 'bottom' },
  ],
  'usb-c-cable': [
    { text: 'USB-C plug: into the drone', to: [6.5, 79.2], row: 'top' },
    { text: 'Must be a data cable, not charge-only', to: [74.3, 35.7], row: 'top' },
    { text: 'USB-A plug: into the computer', to: [62.7, 74.1], row: 'bottom' },
  ],
  'raspberry-pi': [
    { text: 'Pins connect sensors', to: [45.2, 16.6], row: 'top' },
    { text: 'USB and network ports', to: [88.2, 37.5], row: 'top' },
    { text: 'Processor: the computer’s brain', to: [40.4, 44.2], row: 'bottom' },
  ],
}
