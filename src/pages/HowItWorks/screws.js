// How far a screw reaches into the motor, and whether that is right.
export const ARMS = [4, 5, 6] // thickness of the carbon arm, mm
export const LENGTHS = [6, 8, 10, 12] // M3 screws, mm
const LEAST = 3 // about one screw thickness of thread is needed to hold
const MOST = 4 // our motor's threaded holes are open at the top, and the windings begin just above them

export function reach(arm, length) {
  const inside = length - arm
  return { inside, verdict: inside < LEAST ? 'short' : inside > MOST ? 'long' : 'good' }
}
