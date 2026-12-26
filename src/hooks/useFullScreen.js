import { useCallback, useEffect, useState } from 'react'

/**
 * Gives a tool the whole screen. The page itself goes full screen and the tool covers it with a fixed layer (its own CSS),
 * so tips and dialogs that are drawn on the page still show. Browsers without full screen (iPhone) get the layer alone.
 */
export default function useFullScreen() {
  const [full, setFull] = useState(false)

  const toggle = useCallback(() => {
    if (!full) document.documentElement.requestFullscreen?.()?.catch(() => {})
    setFull(!full)
  }, [full])

  useEffect(() => {
    if (!full) return undefined
    const onChange = () => { if (!document.fullscreenElement) setFull(false) } // Esc, or the browser's own way out
    const onKey = (e) => { if (e.key === 'Escape') setFull(false) }
    const scroll = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = scroll
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('keydown', onKey)
      if (document.fullscreenElement) document.exitFullscreen?.()?.catch(() => {})
    }
  }, [full])

  return [full, toggle]
}
