// The arithmetic of a lithium-ion pack: cells in a row (S) add their voltage, cells side by side (P) add their capacity and current.
export const CELL = { nominal: 3.6, full: 4.2, empty: 3.0 }
export const CELLS = {
  energy: { name: '5000 mAh cell', mah: 5000, amps: 10, grams: 70 },
  power: { name: '4000 mAh power cell', mah: 4000, amps: 30, grams: 70 },
}

export function pack(kind, s, p) {
  const c = CELLS[kind]
  return {
    count: s * p,
    nominal: s * CELL.nominal,
    full: s * CELL.full,
    empty: s * CELL.empty,
    mah: c.mah * p,
    amps: c.amps * p,
    wh: (s * CELL.nominal * c.mah * p) / 1000,
    grams: c.grams * s * p,
    wires: s + 1, // balance wires
  }
}
