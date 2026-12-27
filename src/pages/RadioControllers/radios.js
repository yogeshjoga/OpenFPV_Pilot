// Facts about the radios, read on the maker's own pages (radiomasterrc.com) on READ_ON. Prices are the maker's, before shipping and customs.
export const READ_ON = '27 December 2026'
export const MAKER = 'https://radiomasterrc.com/collections/radio-controller'

// size: small (gamepad), full, large, pistol. bay: what kind of extra module fits, or null when the maker lists none
export const RADIOS = [
  { id: 't8l', name: 'T8L', size: 'small', link: 'ELRS 2.4 GHz', screen: 'No screen, set up in a web browser', bay: null, weight: 204, price: 34.99, best: 'Simulator, or a spare radio' },
  { id: 'pocket', name: 'Pocket', size: 'small', link: 'ELRS 2.4 GHz, or CC2500', screen: 'Small, one colour', bay: 'Nano', weight: 288, price: 71.5, best: 'First radio on a small budget' },
  { id: 'boxer', name: 'Boxer', size: 'full', link: 'ELRS 2.4 GHz, 4-in-1, or CC2500', screen: 'Small, one colour', bay: 'JR', weight: 532.5, price: 153.99, best: 'Older models of many brands (4-in-1)' },
  { id: 'tx15', name: 'TX15', size: 'full', link: 'ELRS 2.4 GHz or 900 MHz', screen: '3.5-inch colour touch', bay: 'JR', weight: 605, price: 153.99, best: 'One radio for nearly everything' },
  { id: 'gx12', name: 'GX12', size: 'full', link: 'ELRS 2.4 GHz and 900 MHz together', screen: 'Small, one colour', bay: null, weight: 573, price: 169.99, best: 'Long range in a compact case' },
  { id: 'tx16s3', name: 'TX16S MK3', size: 'large', link: 'ELRS 2.4 GHz and 900 MHz together', screen: '5-inch colour touch', bay: 'JR', weight: 813, price: 199.99, best: 'Long range, big planes, helicopters' },
  { id: 'mt8', name: 'MT8', size: 'pistol', link: 'ELRS 2.4 GHz', screen: 'No screen, set up in a web browser', bay: null, weight: 146, price: 34.99, best: 'First RC car or boat' },
  { id: 'mt12', name: 'MT12', size: 'pistol', link: 'ELRS 2.4 GHz, or 4-in-1', screen: 'Small, one colour', bay: 'Nano', weight: 480, price: 129.99, best: 'Cars, trucks and boats with extras' },
]
export const radio = (id) => RADIOS.find((r) => r.id === id)

export const KINDS = [
  { id: 'small', label: 'Small', art: 'rg_small', name: 'Small gamepad radio', says: 'As big as a game controller. It fits in a bag and in small hands. Two sticks, a few switches, a small screen or none.', good: 'Simulator, tiny drones, travel', less: 'Fewer switches, and smaller sticks give a little less fine control' },
  { id: 'full', label: 'Full size', art: 'rg_full', name: 'Full-size radio', says: 'Full-size sticks, a clear screen, more switches and room for a plug-in module. The size most pilots stay with.', good: 'FPV drones, planes, almost everything', less: 'Too big for a pocket' },
  { id: 'large', label: 'Large', art: 'rg_large', name: 'Large radio', says: 'The biggest screen and the most switches, sliders and dials. Heavy, so most pilots hang it from a neck strap.', good: 'Helicopters, big planes, long range', less: 'Heavy to hold for hours' },
  { id: 'pistol', label: 'Pistol grip', art: 'rg_pistol', name: 'Pistol-grip radio', says: 'Made for things that drive. A wheel for steering and a trigger for the motor: pull to go, push to brake or reverse.', good: 'RC cars, trucks and boats', less: 'Cannot fly anything. It has no two sticks' },
]

// What do you want to control? -> which radio, which link, how many channels
export const USES = [
  { id: 'sim', label: 'Only a simulator', first: 'pocket', other: 't8l', channels: '4 to 6', link: 'None: a USB cable is enough', why: 'It plugs in as a joystick today and flies your real drone later. The T8L costs half as much, but has no screen.', receiver: 'None' },
  { id: 'drone', label: 'FPV drone', first: 'tx15', other: 'pocket', channels: '8', link: 'ELRS 2.4 GHz', why: 'Quick, reaches far beyond what you need, and nearly every new FPV drone uses it. Four channels for the sticks; the others arm the motors, change the flight mode and sound the beeper.', receiver: 'Tiny ELRS receiver, wired to the flight controller' },
  { id: 'long', label: 'Long-range drone', first: 'tx16s3', other: 'gx12', channels: '8 to 12', link: 'ELRS on two bands together', why: 'Both bands carry the same command at the same moment. If one is blocked, the other still gets through. Add GPS rescue, and use a lower packet rate.', receiver: 'Dual-band ELRS receiver with two antennas' },
  { id: 'plane', label: 'RC plane or glider', first: 'tx15', other: 'boxer', channels: '5 to 8', link: 'ELRS, or 4-in-1 for older receivers', why: 'You need one channel for each moving part: ailerons, elevator, rudder and motor, then flaps and wheels. A vario tone tells a glider pilot when the air is rising.', receiver: 'Receiver with servo sockets (PWM)' },
  { id: 'heli', label: 'RC helicopter', first: 'tx16s3', other: 'tx15', channels: '6 to 8', link: 'ELRS 2.4 GHz', why: 'Helicopters need curves for the blade angle, a motor speed control and several flight modes. A big screen makes that easier to set up.', receiver: 'Helicopter flight controller with an ELRS receiver' },
  { id: 'car', label: 'RC car, truck or boat', first: 'mt12', other: 'mt8', channels: '2 to 4', link: 'ELRS 2.4 GHz', why: 'Steering and motor need only two channels. More are useful for lights, a winch or gears. A wheel and a trigger feel natural for driving.', receiver: 'Car receiver with servo sockets' },
  { id: 'old', label: 'Models I already own', first: 'boxer', other: 'mt12', channels: 'As many as the model has', link: '4-in-1 multi-protocol', why: 'One radio speaks the language of many brands, so old receivers can stay in the model. Look for the 4-in-1 version, and check that your model is on the list first.', receiver: 'The one already in the model' },
]

// The languages between a radio and a receiver
export const LINKS = [
  { id: 'elrs', label: 'ELRS', name: 'ExpressLRS (ELRS)', says: 'Open and free, made by its users. Quick, long range, and small cheap receivers. The best choice for anything new.', talks: 'ELRS receivers of every brand, in the same band', band: '2.4 GHz or 900 MHz' },
  { id: 'multi', label: '4-in-1', name: '4-in-1 multi-protocol', says: 'Four radio chips in one module. It copies the languages of many brands and toys, more than 70 of them.', talks: 'FrSky, FlySky, Futaba S-FHSS, Spektrum DSM, many toy drones', band: '2.4 GHz' },
  { id: 'cc', label: 'CC2500', name: 'CC2500', says: 'One of those four chips on its own. Good if you already own FrSky receivers. For a new start, choose ELRS.', talks: 'Mostly FrSky and Futaba S-FHSS receivers', band: '2.4 GHz' },
  { id: 'dual', label: 'Dual band', name: 'ELRS on two bands (Gemini-X)', says: 'Sends every command on 2.4 GHz and 900 MHz at the same time. Trees and Wi-Fi rarely stop both.', talks: 'Dual-band ELRS receivers', band: '2.4 GHz and 900 MHz' },
]

/* ---- the maths of the link ---- */

// The weakest signal a receiver can still understand, in dBm (expresslrs.org, Signal Health, LoRa modes)
export const RATES = [
  { id: '900-50', band: 900, rate: 50, limit: -120 },
  { id: '900-100', band: 900, rate: 100, limit: -117 },
  { id: '900-200', band: 900, rate: 200, limit: -112 },
  { id: '2400-50', band: 2400, rate: 50, limit: -115 },
  { id: '2400-150', band: 2400, rate: 150, limit: -112 },
  { id: '2400-250', band: 2400, rate: 250, limit: -108 },
  { id: '2400-500', band: 2400, rate: 500, limit: -105 },
]
export const POWERS = [10, 25, 50, 100, 250, 500, 1000]
export const dBm = (mW) => 10 * Math.log10(mW)

// How far the same link reaches, compared with 2.4 GHz at 250 Hz and 100 mW. Open air, plain antennas, no other signals.
const reach = (mW, { limit, band }) => 10 ** ((dBm(mW) - limit) / 20) / band
export const reachTimes = (mW, mode) => reach(mW, mode) / reach(100, RATES.find((r) => r.id === '2400-250'))

// Signal at the receiver over open air (Friis, plain antennas), in dBm. `lost` is what trees or walls take away, in dB.
export const signalAt = (metres, mW, band = 2400, lost = 0) => dBm(mW) - (20 * Math.log10(Math.max(metres, 1)) + 20 * Math.log10(band) - 27.55) - lost

// Share of the messages that arrive: 100% until the signal comes near the limit, then it falls off a cliff
export const quality = (signal, limit) => Math.round(100 / (1 + Math.exp(-(signal - limit - 3) / 0.9)))

// How loud a straight antenna is heard, from 0 (its tip points at you) to 1 (its side faces you). `angle` in degrees from the tip.
export function heard(angle) {
  const a = (angle * Math.PI) / 180
  const s = Math.sin(a)
  return Math.abs(s) < 1e-6 ? 0 : Math.abs(Math.cos((Math.PI / 2) * Math.cos(a)) / s)
}
export const heardLoss = (angle) => Math.min(30, -20 * Math.log10(Math.max(heard(angle), 1e-6)))

/* ---- the pretend flight of the telemetry chapter: a 5-inch drone with a 6S battery, radio at 100 mW and 250 Hz ---- */
export const LIMIT = -108
export const FULL = 25.2
export function flight({ metres, minutes, trees }) {
  const signal = Math.round(signalAt(metres, 100, 2400, 14 + (trees ? 14 : 0)))
  const volts = Math.max(18.6, FULL - 0.6 - minutes * 0.8)
  return { signal, lq: quality(signal, LIMIT), volts, cell: volts / 6 }
}
// What the pilot should do now, the worst thing first
export function advice({ signal, lq, cell }) {
  if (lq < 50) return { level: 'bad', text: 'Control is nearly lost. Turn back now and climb to clear the trees. With no signal at all, the failsafe takes over.' }
  if (cell < 3.5) return { level: 'bad', text: 'Land now. Below 3.5 volts a cell the battery is nearly empty and can be damaged.' }
  if (signal <= LIMIT + 10) return { level: 'warn', text: 'Turn back. Link quality still looks fine, but the signal is close to its limit, and then it drops very suddenly.' }
  if (cell < 3.65) return { level: 'warn', text: 'Come home now. You need the rest of the battery for the way back.' }
  return { level: 'good', text: 'All good. Strong signal and enough battery.' }
}
