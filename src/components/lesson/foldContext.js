import { createContext } from 'react'

// true in a place (a presentation slide) where a lab's long explanation starts folded to a few lines
export const FoldExplanations = createContext(false)
// true inside a lesson deck: a part that would show its own tabs gives each tab to the deck as a slide instead
export const InDeck = createContext(false)
