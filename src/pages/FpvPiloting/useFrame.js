import { useEffect, useLayoutEffect, useRef } from 'react'
import { useOnShow } from '@components/lesson/onShow.js'

// Calls `callback(dt)` every animation frame while `running` and its topic is on the screen, with dt in seconds (never more than 50 ms, so a hidden tab does not jump).
export function useFrame(callback, wanted = true) {
  const running = useOnShow() && wanted
  const saved = useRef(callback)
  useLayoutEffect(() => { saved.current = callback })
  useEffect(() => {
    if (!running) return undefined
    let frame = 0
    let last = performance.now()
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      saved.current(dt)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [running])
}
