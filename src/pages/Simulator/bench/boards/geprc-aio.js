// GEPRC all-in-one boards (flight controller and 4-in-1 ESC on one board), from the maker's product manuals
// (https://geprc.com/electronics/fc-manual/). The names of the pads, the sizes and the specs are from the manuals. The pads
// are placed along the edges of our own drawing, in the order the manual shows them, so the exact spacing is approximate.
// See aio.js for how an edge is described.
import { aioBoard } from './aio.js'
import { BRAND } from './geprc.js'

const aio = (o) => aioBoard({ ...BRAND, ...o })

/** The pad layout shared by the F722 AIO family. */
const F722_AIO = {
  top: [{ usb: true }, { grow: true }, { motor: 'M3' }],
  right: [{ motor: 'M4' }, { grow: true }, { pads: ['G 5V', 'T2 R2', 'G 5V', 'T5 R5', 'G 5V'] }],
  bottom: [{ pads: ['T3 R3', 'T1 R1', 'VO G', 'VI 5V', 'G T4', '5V R4'] }, { grow: true }, { motor: 'M2' }],
  left: [{ motor: 'M1' }, { grow: true }, { pads: ['5V LED', 'GND BZ-'] }, { bat: '-+' }],
}

export const GEPRC_AIO = [
  aio({
    id: 'geprc-taker-f722-35a-aio',
    model: 'TAKER F722 35A AIO',
    mm: [35, 34.3],
    mount: 25.5,
    mcu: 'STM32F722',
    blurb: 'F722 flight controller and 35 A 4-in-1 ESC on one 25.5 mm board, for 2S to 6S.',
    specs: ['STM32F722, ICM-42688-P gyro, 16 MB blackbox', 'ESC: 35 A, 2S to 6S, BLHeli32', '35 x 34.3 mm, 25.5 mm mounting', '5 V 3 A regulator, 5 UARTs'],
    edges: F722_AIO,
  }),
  aio({
    id: 'geprc-taker-f722-45a-aio',
    model: 'TAKER F722 45A AIO',
    mm: [35, 34.3],
    mount: 25.5,
    mcu: 'STM32F722',
    blurb: 'F722 flight controller and 45 A 4-in-1 ESC on one 25.5 mm board, for 2S to 6S.',
    specs: ['STM32F722, ICM-42688-P gyro, 16 MB blackbox', 'ESC: 45 A, 2S to 6S, BLHeli32', '35 x 34.3 mm, 25.5 mm mounting', '5 V 3 A regulator, 5 UARTs'],
    edges: F722_AIO,
  }),
  aio({
    id: 'geprc-f722-45a-aio-v2',
    model: 'GEP-F722-45A AIO V2',
    mm: [32, 32],
    mount: 25.5,
    mcu: 'STM32F722',
    blurb: 'F722 flight controller with OSD and 45 A 4-in-1 ESC on one 32 mm board, for 2S to 6S.',
    specs: ['STM32F722, ICM-42688-P gyro, OSD, 16 MB blackbox', 'ESC: 45 A (55 A for 10 s), 2S to 6S', '32 x 32 mm, 25.5 mm mounting', '5 V 2.5 A regulator, micro USB'],
    edges: F722_AIO,
  }),
  aio({
    id: 'geprc-f722-35a-aio',
    model: 'GEP-F722-35A AIO',
    mm: [32, 32],
    mount: 26.5,
    mcu: 'STM32F722',
    blurb: 'F722 flight controller with OSD and 35 A 4-in-1 ESC on one 32 mm board, for 2S to 6S.',
    specs: ['STM32F722, MPU6000 gyro, OSD, 16 MB blackbox', 'ESC: 35 A (40 A for 10 s), 2S to 6S', '32 x 32 mm, 26.5 mm mounting', '5 V 1 A regulator, micro USB'],
    edges: F722_AIO,
  }),
  aio({
    id: 'geprc-f7-35a-aio',
    model: 'GEP-35A-F7 AIO',
    mm: [32, 32],
    mount: 26.5,
    mcu: 'STM32F722',
    blurb: 'F722 flight controller with OSD and 35 A 4-in-1 ESC on one 32 mm board, for 2S to 6S.',
    specs: ['STM32F722, MPU6000 gyro, OSD', 'ESC: 35 A (45 A for 10 s), 2S to 6S', '32 x 32 mm, 26.5 mm mounting', '5 V 1 A regulator, micro USB'],
    edges: F722_AIO,
  }),
  aio({
    id: 'geprc-f411-20a-aio',
    model: 'GEP-F411-20A AIO',
    mm: [32, 32],
    mount: 26.5,
    mcu: 'STM32F411',
    blurb: 'F411 flight controller with OSD and 20 A 4-in-1 ESC on one 32 mm board, for 2S to 4S.',
    specs: ['STM32F411, MPU6000 gyro, OSD', 'ESC: 20 A (30 A for 10 s), 2S to 4S', '32 x 32 mm, 26.5 mm mounting', '5 V 1 A regulator, micro USB'],
    edges: {
      top: [{ usb: true }, { pads: ['T1', 'R1'] }, { grow: true }, { motor: 'M3' }],
      right: [{ motor: 'M4' }, { pads: ['T2', 'GND', '5V', 'nR2', '3V3', 'R2'] }],
      bottom: [{ pads: ['T1', 'VO', 'VI', 'G', '5V'] }, { grow: true }, { motor: 'M2' }],
      left: [{ motor: 'M1' }, { pads: ['LED', 'BZ-', '5V', 'GND'] }, { grow: true }, { bat: '+-' }],
    },
  }),
  aio({
    id: 'geprc-f411-35a-aio',
    model: 'GEP-F411-35A AIO',
    mm: [32, 32],
    mount: 26.5,
    mcu: 'STM32F411',
    blurb: 'F411 flight controller with OSD and 35 A 4-in-1 ESC on one 32 mm board, for 2S to 6S.',
    specs: ['STM32F411, MPU6000 gyro, OSD', 'ESC: 35 A (40 A for 10 s), 2S to 6S', '32 x 32 mm, 26.5 mm mounting', '5 V 1 A regulator, micro USB'],
    edges: {
      top: [{ usb: true }, { grow: true }, { motor: 'M3' }],
      right: [{ motor: 'M4' }, { pads: ['G BAT', 'R11 T11', 'G 5V', '3V3 RT2', 'R2 T2', 'G 5V'] }],
      bottom: [{ pads: ['5V', 'G', 'T1', 'R1', 'VO', 'VI', 'G', '5V'] }, { grow: true }, { motor: 'M2' }],
      left: [{ motor: 'M1' }, { pads: ['LED', 'BZ-', '5V', 'GND'] }, { grow: true }, { bat: '+-' }],
    },
  }),
  aio({
    id: 'geprc-f411-35a-aio-v2',
    model: 'GEP-F411-35A AIO V2',
    mm: [32, 32],
    mount: 26.5,
    mcu: 'STM32F411',
    blurb: 'F411 flight controller and 35 A 4-in-1 ESC on one 32 mm board, for 2S to 6S, with a better gyro and a blackbox.',
    specs: ['STM32F411, ICM-42688-P gyro, 16 MB blackbox', 'ESC: 35 A (40 A for 10 s), 2S to 6S, BLHeli_S or Bluejay', '32 x 32 mm, 26.5 mm mounting', '5 V 1 A regulator, micro USB'],
    edges: {
      top: [{ usb: true }, { grow: true }, { motor: 'M3' }],
      right: [{ motor: 'M4' }, { pads: ['G BAT', 'R11 T11', 'G 5V', '3V3 RT2', 'R2 T2', 'G 5V'] }],
      bottom: [{ pads: ['5V', 'G', 'T1', 'R1', 'VO', 'VI', 'G', '5V'] }, { grow: true }, { motor: 'M2' }],
      left: [{ motor: 'M1' }, { pads: ['LED', 'BZ-', '5V', 'GND'] }, { grow: true }, { bat: '+-' }],
    },
  }),
  aio({
    id: 'geprc-taker-f411-12a-aio',
    model: 'TAKER F411 12A AIO',
    mm: [31.2, 31.2],
    mount: 25.5,
    mcu: 'STM32F411',
    blurb: 'Small F411 flight controller with OSD and 12 A 4-in-1 ESC on one board, for 2S to 4S.',
    specs: ['STM32F411, ICM-42688-P gyro, OSD, 16 MB blackbox', 'ESC: 12 A (13 A for 10 s), 2S to 4S, Bluejay', '31.2 x 31.2 mm, 25.5 mm mounting', '5 V 2.5 A regulator, micro USB'],
    edges: {
      top: [{ usb: true }, { grow: true }, { motor: 'M3' }],
      right: [{ motor: 'M4' }, { pads: ['T1', 'R1', 'T2', 'R2', '5V', 'G'] }],
      bottom: [{ pads: ['BZ+ BZ-', '5V G', 'VI VO', 'T1 LED', '5V G', 'nR2'] }, { grow: true }, { motor: 'M2' }],
      left: [{ motor: 'M1' }, { grow: true }, { bat: '+-' }],
    },
  }),
  aio({
    id: 'geprc-taker-f405-20a-elrs-aio',
    model: 'TAKER F405 20A ELRS AIO',
    mm: [31.5, 31.5],
    mount: 25.5,
    mcu: 'STM32F405',
    blurb: 'F405 flight controller with a built-in ELRS 2.4 GHz receiver and 20 A 4-in-1 ESC on one board, for 2S to 4S.',
    specs: ['STM32F405, ICM-42688-P gyro, barometer, 16 MB blackbox', 'ESC: 20 A (25 A burst), 2S to 4S, Bluejay', '31.5 x 31.5 mm, 25.5 mm mounting', '5 V 2.5 A regulator, built-in ELRS receiver, 5 UARTs'],
    edges: {
      top: [{ pads: ['5V 5V', 'GND GND', 'CAM VTX', 'BAT TX1', '- RX1'] }, { grow: true }, { usb: true }, { grow: true }, { motor: 'M2' }],
      right: [{ motor: 'M1' }, { pads: ['GND 5V', 'B- TX4', 'LED RX4', 'TX5 RX5'] }],
      bottom: [{ bat: '+-' }, { grow: true }, { motor: 'M3' }],
      left: [{ motor: 'M4' }, { pads: ['GND GND', '5V 5V', 'TX3 TX6', 'RX3 RX6', 'SDA SCL'] }],
    },
  }),
  aio({
    id: 'geprc-taker-g4-45a-aio',
    model: 'TAKER G4 45A AIO',
    mm: [33.4, 34.4],
    mount: 25.5,
    mcu: 'STM32G473',
    blurb: 'G4 flight controller and 45 A 4-in-1 ESC on one 25.5 mm board, for 2S to 6S. The manual shows the battery wires already soldered on.',
    specs: ['STM32G473, ICM-42688-P gyro, 16 MB blackbox', 'ESC: 45 A (50 A for 5 s), 2S to 6S, Bluejay', '33.4 x 34.4 mm, 25.5 mm mounting', '5 V 3 A regulator, USB-C, 4 UARTs'],
    edges: {
      top: [{ motor: 'M3' }, { grow: true }, { bat: '+-' }],
      right: [{ usb: true }, { grow: true }, { motor: 'M4' }],
      bottom: [{ motor: 'M2' }, { grow: true }, { pads: ['SDA SCL', 'TX4 RX4', '5V GND', 'TX5 RX5', '5V GND'] }],
      left: [{ pads: ['RX1 TX1', 'TX2 VTX', 'RX2 CAM', '5V GND', 'GND BAT'] }, { grow: true }, { motor: 'M1' }],
    },
  }),
  aio({
    id: 'geprc-12a-f4-aio',
    model: 'GEP-12A-F4 AIO',
    mm: [28.5, 28.5],
    mount: 25.5,
    mcu: 'STM32F411',
    blurb: 'Small F411 flight controller with OSD and 12 A 4-in-1 ESC on one 28.5 mm board, for 2S to 4S.',
    specs: ['STM32F411, MPU6000 gyro, OSD', 'ESC: 12 A, 2S to 4S, BLHeli_S', '28.5 x 28.5 mm, 25.5 mm mounting', '5 V 1 A regulator, micro USB'],
    edges: {
      top: [{ pads: ['B+', 'B-'] }, { grow: true }, { pads: ['LED', 'G', '5V', 'nR2', '3V3'] }],
      right: [{ pads: ['T2', 'R2'] }, { motor: 'M2' }, { motor: 'M1' }],
      bottom: [{ pads: ['R1', 'T1', 'VI', 'VO', 'G', '5V'] }, { grow: true }, { usb: true }, { grow: true }, { bat: '+-' }],
      left: [{ motor: 'M3' }, { motor: 'M4' }],
    },
  }),
]
