// What a student has finished, worked out from a small record: { done: [step ids], chapters: { step id: [chapter ids] }, last: step id }.
// Plain functions, so the rules can be tested without a browser.
import { STEPS, stepAfter, stepById } from '../config/academy.js'

export const EMPTY = { done: [], chapters: {}, last: null }

const strings = (value) => (Array.isArray(value) ? value.filter((v) => typeof v === 'string') : [])

// anything saved by an older version, or damaged, becomes a record that is safe to read
export function clean(saved) {
  if (!saved || typeof saved !== 'object') return EMPTY
  const chapters = {}
  for (const step of STEPS) {
    if (!step.chapters) continue
    const known = strings(saved.chapters?.[step.id]).filter((id) => step.chapters.some((c) => c.id === id))
    if (known.length) chapters[step.id] = [...new Set(known)]
  }
  return {
    done: [...new Set(strings(saved.done))].filter((id) => stepById(id)),
    chapters,
    last: stepById(saved.last) ? saved.last : null,
  }
}

export const isDone = (record, step) => record.done.includes(step.id)

const withDone = (record, id) => (record.done.includes(id) ? record : { ...record, done: [...record.done, id] })

export const visitStep = (record, id) => (!stepById(id) || record.last === id ? record : { ...record, last: id })

export const finishStep = (record, id) => (stepById(id) ? withDone(record, id) : record)

// a chapter counts once its last slide has been reached; a lesson is done when all of its chapters are
export function finishChapter(record, stepId, chapterId) {
  const step = stepById(stepId)
  if (!step?.chapters?.some((c) => c.id === chapterId)) return record
  const before = record.chapters[stepId] ?? []
  if (before.includes(chapterId)) return record
  const now = [...before, chapterId]
  const next = { ...record, chapters: { ...record.chapters, [stepId]: now } }
  return step.chapters.every((c) => now.includes(c.id)) ? withDone(next, stepId) : next
}

// where to carry on: the step that was open last if it is unfinished, else the next unfinished one after it, else the first unfinished one
export function currentStep(record) {
  let step = record.last ? stepById(record.last) : null
  while (step && isDone(record, step)) step = stepAfter(step)
  return step ?? STEPS.find((s) => !isDone(record, s)) ?? null
}

// the address that opens a step where it was left: a lesson opens at its first unfinished chapter
export function resumePath(record, step) {
  const seen = record.chapters[step.id] ?? []
  if (!step.chapters || !seen.length || isDone(record, step)) return step.path
  const chapter = step.chapters.find((c) => !seen.includes(c.id))
  return chapter ? `${step.path}#${chapter.id}` : step.path
}

export const started = (record) => record.done.length > 0 || record.last !== null
