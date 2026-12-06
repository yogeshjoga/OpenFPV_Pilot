import { useEffect, useState } from 'react'

// Back, Next and Play through the steps of a build or a design. Play moves on by itself and stops at the end.
export function useSteps(count, wait = 2600) {
  const [step, setStep] = useState(0)
  const [play, setPlaying] = useState(false)
  const playing = play && step < count - 1 // playing stops by itself at the last step
  useEffect(() => {
    if (!playing) return undefined
    const t = setTimeout(() => setStep((s) => Math.min(count - 1, s + 1)), step === 0 ? 1200 : wait)
    return () => clearTimeout(t)
  }, [playing, step, count, wait])
  return { step, setStep, playing, setPlaying, count }
}
