// The pictures of the parts catalog: their size, and the names of the parts (percent from the left and the top).
// Made together with public/images/catalog/*.webp by teaching/3d-library/scripts/to_catalog.py, from the 3D models.
export const CATALOG_PICTURES = {
  cat_motors: {
    width: 1200,
    height: 326,
    labels: [
      { text: '0802: tiny whoop', to: [4.7, 58.1], row: 'top' },
      { text: '2207: 5-inch', to: [24.6, 50.3], row: 'top' },
      { text: '3110: 10-inch', to: [61.0, 45.4], row: 'top' },
      { text: '1404: 3-inch', to: [12.0, 54.9], row: 'bottom' },
      { text: '2809: 7-inch', to: [41.3, 47.0], row: 'bottom' },
      { text: '5008: VTOL lift', to: [88.3, 66.0], row: 'bottom' },
    ],
  },
  cat_props: {
    width: 1200,
    height: 591,
    labels: [
      { text: '31 mm: whoop', to: [6.3, 79.6], row: 'top' },
      { text: '16 to 18-inch: VTOL lift', to: [35.3, 13.1], row: 'top' },
      { text: '10-inch: carries weight', to: [65.5, 30.9], row: 'top' },
      { text: '3-inch: 3 blades', to: [18.5, 76.2], row: 'bottom' },
      { text: '5-inch: freestyle', to: [40.0, 70.5], row: 'bottom' },
      { text: '7-inch: 2 blades, long range', to: [79.6, 70.5], row: 'bottom' },
    ],
  },
  cat_escs: {
    width: 1200,
    height: 455,
    labels: [
      { text: 'AIO: 5 to 12 A, whoops', to: [11.6, 62.5], row: 'top' },
      { text: 'High voltage: big VTOLs', to: [72.7, 17.3], row: 'top' },
      { text: '4-in-1: 45 to 60 A, 5-inch and up', to: [32.8, 64.1], row: 'bottom' },
      { text: 'Single ESC: one for each motor', to: [57.4, 68.2], row: 'bottom' },
    ],
  },
  cat_packs: {
    width: 1200,
    height: 386,
    labels: [
      { text: 'Li-ion 21700 pack: long range', to: [34.2, 34.0], row: 'top' },
      { text: '6S LiPo, 16 Ah: VTOL', to: [81.8, 20.2], row: 'top' },
      { text: '1S LiHV: tiny whoop', to: [10.8, 80.0], row: 'bottom' },
      { text: '4S LiPo: 3-inch', to: [25.3, 70.1], row: 'bottom' },
      { text: '6S LiPo: 5-inch', to: [51.0, 64.5], row: 'bottom' },
    ],
  },
  cat_cells: {
    width: 1200,
    height: 450,
    labels: [
      { text: 'LiPo: most power', to: [9.8, 41.3], row: 'top' },
      { text: 'LiHV: a little more in the same size', to: [54.8, 41.3], row: 'top' },
      { text: 'Li-ion: most energy, less power', to: [92.6, 29.6], row: 'top' },
    ],
  },
  cat_plugs: {
    width: 1167,
    height: 640,
    labels: [
      { text: 'PH 2.0: 1S whoops', to: [6.0, 90.6], row: 'top' },
      { text: 'XT60: 5 to 7-inch, 60 A', to: [54.1, 72.4], row: 'top' },
      { text: 'XT30: 2 to 4-inch, 30 A', to: [28.2, 81.9], row: 'bottom' },
      { text: 'XT90: heavy lift, 90 A', to: [87.9, 67.8], row: 'bottom' },
    ],
  },
  cat_fcs: {
    width: 1200,
    height: 397,
    labels: [
      { text: 'AIO, 25.5 mm holes: whoops', to: [12.2, 65.9], row: 'top' },
      { text: '30.5 mm holes: 5-inch and up', to: [52.9, 50.0], row: 'top' },
      { text: '20 mm holes: 3 to 4-inch', to: [33.3, 66.8], row: 'bottom' },
      { text: 'Autopilot: long range and VTOL', to: [88.9, 58.5], row: 'bottom' },
    ],
  },
  cat_video: {
    width: 1200,
    height: 443,
    labels: [
      { text: 'Analog transmitter', to: [32.9, 42.8], row: 'top' },
      { text: 'Digital air unit, with recording', to: [77.2, 42.8], row: 'top' },
      { text: 'Analog camera', to: [8.4, 58.6], row: 'bottom' },
      { text: 'Digital camera', to: [61.0, 60.4], row: 'bottom' },
    ],
  },
  cat_radio: {
    width: 1200,
    height: 495,
    labels: [
      { text: 'Radio in your hands', to: [29.1, 32.6], row: 'top' },
      { text: 'Receiver with 2 antennas', to: [74.9, 67.9], row: 'top' },
      { text: 'Tiny receiver: whoops', to: [62.8, 80.4], row: 'bottom' },
      { text: 'GPS', to: [91.8, 77.9], row: 'bottom' },
    ],
  },
  fly_whoop: {
    width: 926,
    height: 690,
    labels: [
      { text: 'Ducts guard the propellers', to: [44.9, 80.3], row: 'top' },
      { text: 'Camera under a soft canopy', to: [62.6, 45.1], row: 'top' },
      { text: '0802 motor', to: [20.9, 56.2], row: 'bottom' },
      { text: '1S battery below', to: [59.2, 73.6], row: 'bottom' },
    ],
  },
  fly_cine: {
    width: 958,
    height: 670,
    labels: [
      { text: '6S 1100 LiPo', to: [43.3, 20.0], row: 'top' },
      { text: 'Action camera films', to: [64.7, 21.5], row: 'top' },
      { text: '3.5-inch, 3 blades', to: [20.3, 54.9], row: 'bottom' },
      { text: 'Ducts: safer near people', to: [40.9, 82.5], row: 'bottom' },
    ],
  },
  fly_five: {
    width: 1082,
    height: 542,
    labels: [
      { text: '2207 motor', to: [12.0, 51.2], row: 'top' },
      { text: '6S 1300 LiPo', to: [49.7, 27.7], row: 'top' },
      { text: '5.1-inch, 3 blades', to: [40.2, 65.6], row: 'bottom' },
      { text: 'Boards in the middle', to: [45.9, 49.4], row: 'bottom' },
    ],
  },
  fly_seven: {
    width: 1097,
    height: 521,
    labels: [
      { text: 'Li-ion pack: long flights', to: [45.6, 27.4], row: 'top' },
      { text: 'GPS', to: [59.4, 39.0], row: 'top' },
      { text: '2809 motor', to: [18.6, 49.2], row: 'bottom' },
      { text: '7.5-inch, 2 blades', to: [57.3, 80.6], row: 'bottom' },
    ],
  },
  fly_ten: {
    width: 1097,
    height: 447,
    labels: [
      { text: '6S 8000, XT90 plug', to: [47.1, 27.6], row: 'top' },
      { text: '10-inch, 2 blades', to: [89.2, 39.3], row: 'top' },
      { text: '3110 motor', to: [18.8, 48.8], row: 'bottom' },
      { text: 'Cargo: 1 kg', to: [48.3, 65.6], row: 'bottom' },
    ],
  },
  fly_vtol: {
    width: 1200,
    height: 586,
    labels: [
      { text: 'Cruise propeller at the back', to: [43.3, 39.4], row: 'top' },
      { text: 'Wing carries it in cruise', to: [83.2, 28.2], row: 'top' },
      { text: 'Four lift motors go straight up', to: [86.0, 45.3], row: 'top' },
      { text: 'Cargo: 1 to 2 kg', to: [56.8, 72.7], row: 'bottom' },
      { text: '17-inch lift propeller', to: [65.1, 69.6], row: 'bottom' },
    ],
  },
}
