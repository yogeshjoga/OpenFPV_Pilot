import { createContext, useContext } from 'react'

// true while the topic (or the picture) is on the screen or close to it. A lesson page holds many moving pictures;
// the ones out of sight stand still, so the page stays quick.
export const OnShow = createContext(true)
export const useOnShow = () => useContext(OnShow)

// A step of a Story is the current one once its top is above this line. The menu uses the same line, so the two agree.
// On a phone the picture covers the upper half, so a step starts lower down.
export const stepLine = () => window.innerHeight * (window.innerWidth <= 760 ? 0.72 : 0.55)
