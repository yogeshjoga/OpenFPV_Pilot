// What each simulator asks of a computer, copied from its page on Steam on 25 December 2026. Update the date when you check them again.
// ram and disk in GB, gpu = memory of the graphics card in GB (0 = built into the processor)
export const CHECKED = '25 December 2026'

export const SIMS = [
  {
    id: 'uncrashed',
    name: 'Uncrashed',
    link: 'https://store.steampowered.com/app/1682970',
    about: 'Realistic feel with settings close to a real drone. It asks the least of your graphics card of the two big ones, so start here on a modest PC.',
    systems: ['windows', 'mac'],
    min: { ram: 4, gpu: 2, disk: 30 },
    good: { ram: 8, gpu: 3, disk: 30 },
    card: 'GTX 770 with 2 GB, or better',
  },
  {
    id: 'liftoff',
    name: 'Liftoff: FPV Drone Racing',
    link: 'https://store.steampowered.com/app/410340',
    about: 'Racing and freestyle, with a big community and online races. It needs a gaming graphics card; graphics built into an Intel processor are not supported.',
    systems: ['windows', 'mac', 'linux'],
    min: { ram: 8, gpu: 4, disk: 25 },
    good: { ram: 16, gpu: 4, disk: 25 },
    card: 'RTX 2060 or RX Vega 56, or better',
  },
  {
    id: 'micro',
    name: 'Liftoff: Micro Drones',
    link: 'https://store.steampowered.com/app/1432320',
    about: 'Small drones in rooms and halls. It asks for the least memory and space.',
    systems: ['windows', 'mac', 'linux'],
    min: { ram: 3, gpu: 1, disk: 15 },
    good: { ram: 5, gpu: 1, disk: 15 },
    card: 'Any graphics card; built-in Intel graphics are not recommended',
  },
]

// 'good', 'min' or 'no', with the reasons it falls short
export function judge(sim, pc) {
  const short = []
  if (!sim.systems.includes(pc.system)) short.push(`it does not run on ${pc.system === 'linux' ? 'Linux' : 'a Mac'}`)
  if (pc.ram < sim.min.ram) short.push(`it needs ${sim.min.ram} GB of memory`)
  if (pc.gpu < sim.min.gpu) short.push(pc.gpu ? `it needs a graphics card with ${sim.min.gpu} GB` : 'it needs a separate graphics card')
  if (pc.disk < sim.min.disk) short.push(`it needs ${sim.min.disk} GB of free space`)
  if (short.length) return { verdict: 'no', short }
  return { verdict: pc.ram >= sim.good.ram && pc.gpu >= sim.good.gpu ? 'good' : 'min', short }
}
