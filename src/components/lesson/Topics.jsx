import { Children, useEffect, useRef, useState } from 'react'
import { OnShow } from './onShow.js'

// Holds its content and tells everything inside whether it can be seen (useOnShow).
export function Shown({ children, threshold = 0, margin = '250px', className }) {
  const [showing, setShowing] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => setShowing(entries[entries.length - 1].isIntersecting), { threshold, rootMargin: margin })
    seen.observe(box.current)
    return () => seen.disconnect()
  }, [threshold, margin])
  return <div ref={box} className={className}><OnShow.Provider value={showing}>{children}</OnShow.Provider></div>
}

// The topics of a chapter, one below the other. LessonPage reads their names from this box for the menu.
export default function Topics({ children, className, ...rest }) {
  return (
    <div className={className} data-topics {...rest}>
      {Children.toArray(children).map((child) => <Shown key={child.key}>{child}</Shown>)}
    </div>
  )
}
