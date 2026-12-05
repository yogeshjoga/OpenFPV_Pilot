// Sizes the open slide so the whole of it is on the screen, the way a presentation does: a slide never has to be scrolled.
// A short slide is made larger and a full one smaller. Phones are left alone: shrinking a slide to a phone would make it unreadable.
// A slide that asks to scroll (a roadmap, kept in one piece) is left at its own size too.
import { useLayoutEffect } from 'react'

const SMALLEST = 0.6 // below this the text is too small to read, so a slide that still does not fit scrolls a little instead
const LARGEST = 1.3
const PHONE = 700
const DRAWING_WIDTH = 1216

export function useFitSlide(stageRef, frameRef, boxRef, slideKey, scrolls = false) {
  useLayoutEffect(() => {
    const stage = stageRef.current
    const frame = frameRef.current
    const box = boxRef.current
    if (!stage || !frame || !box) return undefined
    let settled = 0
    let timer = 0

    const room = () => {
      const css = getComputedStyle(stage)
      return {
        w: stage.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight),
        h: stage.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom),
      }
    }
    const apply = (zoom, width) => {
      box.style.zoom = zoom
      box.style.width = width ? `${width}px` : ''
    }
    const fits = ({ w, h }) => frame.offsetHeight <= h + 1 && box.scrollWidth <= box.clientWidth + 1 && box.getBoundingClientRect().width <= w + 1
    const largest = (size, width) => {
      apply(LARGEST, width)
      if (fits(size)) return LARGEST
      let low = SMALLEST
      let high = LARGEST
      for (let i = 0; i < 8; i += 1) {
        const middle = (low + high) / 2
        apply(middle, width)
        if (fits(size)) low = middle
        else high = middle
      }
      return low
    }

    const fit = () => {
      if (scrolls || window.innerWidth < PHONE) {
        apply('', 0)
      } else {
        const size = room()
        // two ways to fit: let text and boxes spread into the extra width a smaller size gives, or shrink the slide as one picture
        // (better for drawings, which grow taller as they grow wider)
        const spread = largest(size, 0)
        const drawing = Math.min(size.w, DRAWING_WIDTH)
        const whole = spread < 1 ? largest(size, drawing) : 0
        if (whole > spread + 0.01) apply(whole, drawing)
        else apply(spread, 0)
      }
      settled = frame.offsetHeight
    }
    const later = () => {
      clearTimeout(timer)
      timer = setTimeout(fit, 60)
    }

    fit()
    // pictures, charts and fonts can arrive a moment after the slide: fit twice more, then hold still
    const settle = [setTimeout(fit, 500), setTimeout(fit, 1800)]
    const screen = new ResizeObserver(later)
    screen.observe(stage)
    // fit again when the slide outgrows the screen or shrinks a lot, but not for a caption that changes by a line: that would make the slide jump
    const content = new ResizeObserver(() => {
      const height = frame.offsetHeight
      if (Math.abs(height - settled) < 3) return
      if (height > room().h + 1 || height < settled * 0.8) later()
    })
    content.observe(frame)
    return () => {
      clearTimeout(timer)
      settle.forEach(clearTimeout)
      screen.disconnect()
      content.disconnect()
    }
  }, [stageRef, frameRef, boxRef, slideKey, scrolls])
}
