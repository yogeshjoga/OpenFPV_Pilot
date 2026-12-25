import { create } from 'zustand'
import { clean, finishChapter, finishStep, visitStep, EMPTY } from '@lib/academyProgress'

// The student's place on the Academy path, kept in this browser only.
const KEY = 'egire-academy-progress'

const read = () => {
  try { return clean(JSON.parse(localStorage.getItem(KEY))) } catch { return EMPTY }
}
const save = (record) => {
  try { localStorage.setItem(KEY, JSON.stringify(record)) } catch { /* private window: the place is kept until the page is closed */ }
}

export const useAcademyStore = create((set, get) => {
  const change = (next) => {
    if (next === get().record) return
    save(next)
    set({ record: next })
  }
  return {
    record: read(),
    visit: (stepId) => change(visitStep(get().record, stepId)),
    finishStep: (stepId) => change(finishStep(get().record, stepId)),
    finishChapter: (stepId, chapterId) => change(finishChapter(get().record, stepId, chapterId)),
    reset: () => change({ ...EMPTY }),
  }
})
