// Animation hooks and maths for the lab pictures. They sit apart from parts.jsx, which only exports components,
// so hot reload keeps working for both files.
import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useFrame } from '../FpvPiloting/useFrame.js'

// A seconds clock for an animation. Someone who asks for reduced motion starts paused and can press play.
export function useClock(startPlaying = true) {
  const calm = useReducedMotion()
  const [playing, setPlaying] = useState(startPlaying && !calm)
  const [t, setT] = useState(0)
  useFrame((dt) => setT((v) => v + dt), playing)
  return { t, playing, toggle: () => setPlaying((p) => !p) }
}

// a ref that always holds the latest value, for a 3D scene that reads it every frame
export function useLive(value) {
  const ref = useRef(value)
  useLayoutEffect(() => { ref.current = value })
  return ref
}

// a linear scale from a data range to a pixel range
export const scale = (d0, d1, p0, p1) => (v) => p0 + ((v - d0) / (d1 - d0)) * (p1 - p0)

export const polyline = (points) => points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' ')
