import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { Check as Tick } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import LessonPage from '@components/lesson/LessonPage.jsx'
import { Check, Options, Scene, Story, Toggles } from '@components/lesson/Scene.jsx'
import { Pictures } from '@components/lesson/Pictures.jsx'
import useDocumentMeta from '@lib/useDocumentMeta'
import { ART } from '@config/academy'
import { Chapter } from '../DroneHardware/parts.jsx'
import { ALL, LEVELS } from './levels.js'
import styles from './SimulatorTraining.module.css'

const KEY = 'egire-simulator-levels' // the passed levels, kept in this browser only
const Passed = createContext(null)

function load() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) || '[]')
    return Array.isArray(saved) ? saved.filter((id) => ALL.some((l) => l.id === id)) : []
  } catch { return [] }
}

function PassedLevels({ children }) {
  const [passed, setPassed] = useState(load)
  useEffect(() => { try { window.localStorage.setItem(KEY, JSON.stringify(passed)) } catch { /* private window: kept until the page closes */ } }, [passed])
  const value = useMemo(() => ({ passed, toggle: (id) => setPassed((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id])) }), [passed])
  return <Passed.Provider value={value}>{children}</Passed.Provider>
}

// a chapter's levels: the track stays in view while the student reads what to do on it
function Levels({ of }) {
  const { passed, toggle } = useContext(Passed)
  const [at, setAt] = useState(0)
  const levels = LEVELS[of]
  return (
    <Story
      onStep={setAt}
      picture={<Pictures shots={levels.map((l) => ({ src: ART(l.art), alt: l.title, note: `Level ${ALL.indexOf(l) + 1} of ${ALL.length}` }))} at={at} />}
      steps={levels.map((l) => {
        const done = passed.includes(l.id)
        return {
          id: l.id,
          name: `${ALL.indexOf(l) + 1}. ${l.title}`,
          title: l.title,
          say: l.say,
          body: (
            <>
              <dl className={styles.level}>
                <div><dt>Fly in</dt><dd>{l.mode}</dd></div>
                <div><dt>You pass when</dt><dd>{l.pass}</dd></div>
                <div><dt>Stuck?</dt><dd>{l.tip}</dd></div>
              </dl>
              <button type="button" className={styles.pass} aria-pressed={done} onClick={() => toggle(l.id)}>
                <span>{done && <Tick size={18} aria-hidden="true" />}</span>{done ? 'Passed' : 'I passed this level'}
              </button>
            </>
          ),
        }
      })}
    />
  )
}

const PLAN = [
  { id: 'calm', label: '20 minutes a day', right: true },
  { id: 'long', label: '3 hours on Sunday' },
]

function Habit() {
  const [pick, setPick] = useState(null)
  return (
    <Scene
      name="Little and often"
      title="Which student learns faster?"
      say={!pick ? 'Both practise for about the same time in a week. Take a guess.' : pick === 'calm' ? 'Yes. Your hands learn while you rest and sleep, so many short sessions beat one long one.' : 'Not this one. After an hour the hands are tired and start to practise mistakes.'}
      picture={(
        <div className={styles.week} role="img" aria-label="A week with a short session every day, and a week with one long session">
          {[[1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 7]].map((days, row) => (
            <div key={row} data-lit={pick ? row === 0 || undefined : true}>{days.map((h, i) => <i key={i}><span style={{ height: `${h ? 12 + h * 12 : 0}%` }} /><b>{'MTWTFSS'[i]}</b></i>)}</div>
          ))}
        </div>
      )}
    >
      <Options label="Which student?" options={PLAN} value={pick} onChange={setPick} answer="calm" />
    </Scene>
  )
}

function First() {
  return (
    <Chapter id="first-flights" kicker="Levels 1 to 3 · Beginner" title="First flights" lead="Three simple shapes: a point, a square and an 8. Everything on a race track is made of them. Stay in Angle mode, where the drone levels itself.">
      <Levels of="first" />
      <Habit />
    </Chapter>
  )
}
function Acro() {
  return (
    <Chapter id="acro" kicker="Levels 4 to 6 · Intermediate" title="Acro and your first gates" lead="Racers and freestyle pilots fly in Acro. It feels impossible for a few days, and then your hands understand it.">
      <Levels of="acro" />
    </Chapter>
  )
}
function Race() {
  return (
    <Chapter id="race-tracks" kicker="Levels 7 to 10 · Advanced" title="Race tracks" lead="From one slow lap to racing against the clock. Clean first, fast second.">
      <Levels of="race" />
    </Chapter>
  )
}

const READY = [
  { id: 'hover', label: 'I hover for a minute without thinking about it' },
  { id: 'both', label: 'I fly my 8 in both directions' },
  { id: 'nose', label: 'I can fly with the nose towards me' },
  { id: 'land', label: 'I land softly where I want' },
  { id: 'stop', label: 'I can stop quickly and safely' },
  { id: 'reach', label: 'My thumb finds the disarm switch without looking' },
]

function Ready() {
  const [on, setOn] = useState([])
  const all = on.length === READY.length
  return (
    <Chapter id="ready" kicker="After the simulator" title="Are you ready for a real drone?" lead="The simulator teaches your hands. A real drone adds wind, a battery that runs down, and people who must stay safe. Be honest here.">
      <Scene
        name="Your checklist"
        title="Say yes to all six"
        say={all ? 'All six. Your hands are ready. The next stage of the roadmap is Build it: get to know every part and put a drone together. After that you fly it for real, with a coach beside you the first time.' : `Press each one that is true today. ${on.length} of 6.`}
        picture={<img className={styles.plain} src={ART('preflight')} width="900" height="601" alt="A drone on its landing pad, ready to be checked before a flight" loading="lazy" />}
      >
        <Toggles label="Ready for a real drone" options={READY} value={on} onToggle={(id) => setOn((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))} />
      </Scene>
      <div className={styles.compare} data-lesson="What the simulator cannot teach">
        <h3>What the simulator cannot teach</h3>
        <div>
          {[['In the simulator', 'A crash costs one button', 'The battery does not matter much', 'Wind is a setting', 'Nobody can get hurt'], ['With a real drone', 'A crash costs parts and time', 'A tired battery drops you without much warning', 'Wind changes every second', 'Propellers cut. People and animals come first']].map(([title, ...lines]) => (
            <section key={title}><h4>{title}</h4><ul>{lines.map((x) => <li key={x}>{x}</li>)}</ul></section>
          ))}
        </div>
      </div>
      <Check
        questions={[
          { ask: 'You touch the second gate on every lap. What now?', options: ['Fly the whole lap faster', 'Practise only that gate, slowly', 'Change the drone'], right: 1, hint: 'Which part of the lap needs the practice?', why: 'Repeat the hard part alone, slowly, until your hands know it.' },
          { ask: 'In Acro you push the right stick left, then let go. What does the drone do?', options: ['It levels itself', 'It keeps the lean'], right: 1, hint: 'Which mode levels the drone for you?', why: 'Acro keeps the lean until you push back. Angle mode levels.' },
          { ask: 'When do you raise the camera angle?', options: ['On the first day', 'When clean laps feel slow'], right: 1, hint: 'A higher camera makes you fly faster.', why: 'More camera angle means more speed. Earn it with clean laps.' },
        ]}
        remember={['Clean first, fast second.', 'Look where you want to go.', 'Short sessions, every day.']}
      />
    </Chapter>
  )
}

const CHAPTERS = [
  { id: 'first-flights', title: 'First flights', Body: First },
  { id: 'acro', title: 'Acro and first gates', Body: Acro },
  { id: 'race-tracks', title: 'Race tracks', Body: Race },
  { id: 'ready', title: 'Ready for a real drone?', Body: Ready },
]

export default function SimulatorTraining() {
  useDocumentMeta('FPV Simulator Training: From First Hover to Race Tracks | EGIRE Robotics', 'Ten levels of drone simulator practice, from a first hover to full racing tracks, with a clear pass mark for each and a checklist before you fly a real drone.')
  return (
    <PageWrapper quiet>
      <PassedLevels>
        <LessonPage course="Train in the simulator" chapters={CHAPTERS} note="The pass marks are our own suggestions for practice. They work in Uncrashed, Liftoff or any other FPV simulator." />
      </PassedLevels>
    </PageWrapper>
  )
}
