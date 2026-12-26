import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Boxes, ChevronLeft, ChevronRight, Lightbulb, Pause, Play, RotateCcw } from 'lucide-react'
import PageWrapper from '@components/layout/PageWrapper'
import Scene3D from '../DroneHardware/widgets/Scene3D.jsx'
import { createAssembly, infoFor } from './scene.js'
import { STEPS, TIMES, TOTAL } from './steps.js'
import styles from './Assembly3D.module.css'

// The first version of this page, where parts were clicked onto ghost sockets, is kept in ./components/DroneScene.jsx.
const LAST = STEPS.length - 1
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Assembly3D() {
  const [still] = useState(calm)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(!still)
  const [apart, setApart] = useState(false)
  const [picked, setPicked] = useState(null)
  const [failed, setFailed] = useState(false)
  const bar = useRef(null)
  const list = useRef(null)
  const live = useRef({ t: still ? TIMES[0].to - 0.01 : 0, playing: !still, until: TOTAL })

  useEffect(() => {
    Object.assign(live.current, {
      bar: bar.current, apart, picked,
      onStep: setStep,
      onStop: () => setPlaying(false),
      onPick: setPicked,
      onError: () => setFailed(true),
    })
  }, [apart, picked])

  // the row of steps follows the build, without moving the page
  useEffect(() => {
    const row = list.current
    const chip = row?.children[step]
    if (chip) row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: still ? 'auto' : 'smooth' })
  }, [step, still])

  const go = useCallback((to, { on = false } = {}) => {
    const s = live.current
    const i = Math.max(0, Math.min(LAST, to))
    s.t = still ? TIMES[i].to - 0.01 : TIMES[i].from + 0.001
    s.playing = !still
    s.until = on ? TOTAL : TIMES[i].to - 0.001 // one step is played and then it waits
    s.regain = true
    setPlaying(on && !still)
    setApart(false)
    setPicked(null)
  }, [still])

  const toggle = () => {
    const s = live.current
    if (playing) { s.playing = false; setPlaying(false); return }
    if (s.t >= TOTAL - 0.05) s.t = 0
    s.playing = true
    s.until = TOTAL
    s.regain = true
    setApart(false)
    setPicked(null)
    setPlaying(true)
  }

  const takeApart = () => {
    const s = live.current
    s.playing = false
    setPlaying(false)
    setPicked(null)
    if (!apart) s.t = TIMES[LAST].from - 0.01 // every part must be there before it can come apart
    s.regain = true
    setApart(!apart)
  }

  const now = STEPS[step]
  return (
    <PageWrapper>
      <div className={styles.page}>
        <header className={styles.header}>
          <h1 className={styles.title}>Watch a real FPV drone <span className="gradient-text">come together</span></h1>
          <p className={styles.subtitle}>Our own 5-inch drone, part by part, from the bare carbon plate to take-off. Drag to turn it. Click any part to see what it is.</p>
        </header>

        <div className={styles.workspace}>
          <div className={styles.stage}>
            <Scene3D studio create={createAssembly} stateRef={live} view={[300, 260, -380]} target={[0, 10, 0]} floorY={0} minDistance={90} maxDistance={1100}
              label={apart ? 'The drone taken apart in the air, with the name of every part' : `The drone being built. Step ${step + 1}: ${now.title}`} />
            {failed && <p className={styles.failed} role="status">The 3D models could not load. Check your connection and open this page again.</p>}
            {picked && (
              <div className={styles.picked} role="status">
                <span>{infoFor(picked)}</span>
                <button type="button" onClick={() => setPicked(null)}>Close</button>
              </div>
            )}
          </div>

          <aside className={styles.panel} aria-live="polite">
            <span className={styles.count}>{apart ? 'Taken apart' : `Step ${step + 1} of ${STEPS.length}`}</span>
            <h2>{apart ? 'Every part in its place' : now.title}</h2>
            <p>{apart ? 'The same drone, opened up. From the bottom: frame, motors, the stack of three boards, the top plate and the battery. Turn it and click a part.' : now.text}</p>
            {!apart && <p className={styles.tip}><Lightbulb size={18} aria-hidden="true" /><span>{now.tip}</span></p>}
            {!apart && (
              <dl className={styles.specs}>
                {now.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
          </aside>
        </div>

        <div className={styles.controls}>
          <button type="button" className={styles.round} onClick={() => go(step - 1)} disabled={step === 0 && !apart} aria-label="Step back"><ChevronLeft size={20} /></button>
          <button type="button" className={styles.play} onClick={toggle}>{playing ? <Pause size={18} /> : <Play size={18} />}{playing ? 'Pause' : 'Play the build'}</button>
          <button type="button" className={styles.round} onClick={() => go(step + 1)} disabled={step === LAST} aria-label="Next step"><ChevronRight size={20} /></button>
          <button type="button" className={styles.quiet} onClick={() => go(0, { on: true })}><RotateCcw size={16} />Start again</button>
          <button type="button" className={styles.quiet} aria-pressed={apart} onClick={takeApart}><Boxes size={16} />{apart ? 'Put it together' : 'Take it apart'}</button>
        </div>
        <div className={styles.track} aria-hidden="true"><span ref={bar} /></div>
        <ol className={styles.steps} ref={list}>
          {STEPS.map((s, i) => (
            <li key={s.id}>
              <button type="button" aria-current={i === step && !apart ? 'step' : undefined} data-done={i < step || undefined} onClick={() => go(i)}><span>{i + 1}</span>{s.title}</button>
            </li>
          ))}
        </ol>

        <nav className={styles.more} aria-label="Go on learning">
          <Link to="/catalog"><b>Which parts should I buy?</b><span>The parts catalog explains every part and when to choose which.</span></Link>
          <Link to="/workbench"><b>How do I solder it?</b><span>The workbench shows each joint, the right way and the wrong way.</span></Link>
          <Link to="/drone-hardware"><b>Why does it work?</b><span>Drone Hardware opens up the motor, the ESC and the frame.</span></Link>
        </nav>
      </div>
    </PageWrapper>
  )
}
