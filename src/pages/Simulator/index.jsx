import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Maximize2, Minimize2, PanelLeftClose, PanelLeftOpen, Scan, Share2, Trash2, Wand2, Zap } from 'lucide-react'
import { Background, BackgroundVariant, Controls, ConnectionMode, ReactFlow, ReactFlowProvider, useNodesInitialized, useReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import PageWrapper from '@components/layout/PageWrapper'
import useDocumentMeta from '@lib/useDocumentMeta'
import useFullScreen from '@hooks/useFullScreen'
import { PART_BY_ID } from './bench/catalog.js'
import { freeSpot } from './bench/placement.js'
import { PartDefs } from './bench/parts/art.jsx'
import PartNode from './bench/PartNode.jsx'
import { PartActions } from './bench/partActions.js'
import WireEdge, { PendingWire } from './bench/WireEdge.jsx'
import { FreePanel, GuideBar, LessonPanel, ReportPanel } from './bench/panels.jsx'
import { useBench } from './bench/useBench.js'
import styles from './Simulator.module.css'

const nodeTypes = { part: PartNode }
const edgeTypes = { wire: WireEdge }
// room at the top for the buttons that float over the bench
const FIT = { top: '64px', right: 0.24, bottom: 0.15, left: 0.24 }
const isSmall = () => window.matchMedia('(max-width: 900px)').matches

function Bench() {
  const bench = useBench()
  const { screenToFlowPosition, fitView } = useReactFlow()
  const wrap = useRef(null)
  const free = bench.mode.kind === 'free'
  const [full, toggleFull] = useFullScreen()
  const [panel, setPanel] = useState(true) // the list of parts or the lesson beside the bench
  const panelName = free ? 'parts' : 'lesson'

  // on a small screen the panel lies over the bench in full screen, so it starts closed there
  const switchFull = () => {
    if (isSmall()) setPanel(full)
    toggleFull()
  }
  const actions = useMemo(() => (free ? { flip: bench.flip } : null), [free, bench.flip])

  // F turns the selected parts over (free build only)
  useEffect(() => {
    if (!free) return undefined
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key.toLowerCase() === 'f') bench.flip()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bench, free])

  const place = useCallback(
    (type, point) => {
      const part = PART_BY_ID[type]
      const at = screenToFlowPosition(point)
      bench.addPart(type, { x: at.x - part.w / 2, y: at.y - part.h / 2 })
    },
    [bench, screenToFlowPosition],
  )

  const addAtCentre = (type) => {
    const box = wrap.current.getBoundingClientRect()
    const centre = screenToFlowPosition({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
    bench.addPart(type, freeSpot(centre, PART_BY_ID[type], bench.nodes))
    if (full && isSmall()) setPanel(false)
  }

  const onDrop = (e) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('application/x-bench-part')
    if (type) place(type, { x: e.clientX, y: e.clientY })
  }

  // Frame the lesson once its parts are drawn, and again when the bench gets another size: the report opens or closes, or full screen
  const drawn = useNodesInitialized()
  const reported = !!bench.report
  const focus = bench.lesson?.focus
  useEffect(() => {
    if (!drawn) return undefined
    const t = setTimeout(() => fitView({ padding: FIT, duration: 250, ...(focus ? { nodes: focus.map((id) => ({ id })) } : {}) }), 220)
    return () => clearTimeout(t)
  }, [bench.mode.id, focus, fitView, drawn, reported, full])

  // Arrange everything like a wiring diagram, then bring it all into view
  const align = () => {
    bench.align()
    setTimeout(() => fitView({ padding: FIT, duration: 350 }), 60)
  }

  const share = async () => {
    const link = bench.shareLink()
    try {
      await navigator.clipboard.writeText(link)
      bench.setNotice('Link copied. Anyone who opens it gets this build as their own copy.')
    } catch {
      window.prompt('Copy this link to share your build', link)
    }
  }

  const switchMode = (kind) => {
    if (kind === bench.mode.kind) return
    if (kind === 'lesson') bench.openLesson(bench.lastLesson)
    else if (bench.freeList.length) bench.openFree(bench.freeList[0].id)
    else bench.newFree('My build')
  }

  return (
    <div className={`${styles.layout} ${full ? styles.full : ''}`}>
      <PartDefs />
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Wiring <span className="gradient-text">Bench</span></h1>
          <p className={styles.subtitle}>Solder real parts together, power them up, and learn from what burns.</p>
        </div>
        <div className={styles.tabs} role="tablist" aria-label="Mode">
          {[['lesson', 'Lessons'], ['free', 'Free build']].map(([kind, label]) => (
            <button key={kind} type="button" role="tab" aria-selected={bench.mode.kind === kind} className={`${styles.tab} ${bench.mode.kind === kind ? styles.tabActive : ''}`} onClick={() => switchMode(kind)}>
              {label}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.btnGhost} onClick={align} disabled={!bench.nodes.length} title="Arrange the parts like a wiring diagram, with the wires running clear of each other">
            <Wand2 size={16} aria-hidden="true" /> <span>Align</span>
          </button>
          <button type="button" className={styles.btnGhost} onClick={share}>
            <Share2 size={16} aria-hidden="true" /> <span>Share</span>
          </button>
          <button type="button" className={styles.btnGhost} onClick={switchFull} aria-pressed={full} title={full ? 'Back to the page (Esc)' : 'Use the whole screen for the bench'}>
            {full ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />} <span>{full ? 'Exit full screen' : 'Full screen'}</span>
          </button>
          <button type="button" className={styles.btnPrimary} onClick={bench.powerUp} disabled={!bench.nodes.length}>
            <Zap size={16} aria-hidden="true" /> Power up
          </button>
        </div>
      </header>

      {(bench.notice || !bench.saving) && (
        <p className={styles.notice} role="status">
          {bench.notice || 'Changes are not being saved in this browser. Your build still works, but it will be lost when you close the page.'}
        </p>
      )}

      <div className={`${styles.workspace} ${panel ? '' : styles.noPanel}`}>
        <aside hidden={!panel} className={styles.sidebar} aria-label={bench.mode.kind === 'lesson' ? 'Lessons' : 'Parts and workspaces'}>
          {bench.mode.kind === 'lesson' ? <LessonPanel bench={bench} /> : <FreePanel bench={bench} onAdd={addAtCentre} />}
        </aside>

        <div className={styles.benchCol}>
          {bench.mode.kind === 'lesson' && <GuideBar bench={bench} />}
          <div className={styles.benchWrap} ref={wrap} onDrop={onDrop} onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' }}>
            <PartActions.Provider value={actions}>
            <ReactFlow
              key={`${bench.mode.kind}:${bench.mode.id}`}
              nodes={bench.nodes}
              edges={bench.edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={bench.onNodesChange}
              onEdgesChange={bench.onEdgesChange}
              onConnect={bench.connect}
              onNodeDragStop={bench.settle}
              connectionMode={ConnectionMode.Loose}
              connectionLineComponent={PendingWire}
              connectionRadius={30}
              deleteKeyCode={['Backspace', 'Delete']}
              minZoom={0.2}
              maxZoom={2}
              fitView
              // a lesson opens close up on the parts it is about; the button at the top right shows the whole bench
              fitViewOptions={{ padding: FIT, ...(bench.lesson?.focus ? { nodes: bench.lesson.focus.map((id) => ({ id })) } : {}) }}
              proOptions={{ hideAttribution: true }}
            >
              <Background variant={BackgroundVariant.Lines} gap={32} lineWidth={1} color="rgba(255,255,255,0.05)" />
              <Controls showInteractive={false} />
            </ReactFlow>
            </PartActions.Provider>
            <button type="button" className={`${styles.btnGhost} ${styles.panelBtn}`} onClick={() => setPanel(!panel)} aria-expanded={panel}>
              {panel ? <PanelLeftClose size={16} aria-hidden="true" /> : <PanelLeftOpen size={16} aria-hidden="true" />} {panel ? 'Hide' : 'Show'} {panelName}
            </button>
            <div className={styles.benchTools}>
              <button type="button" className={styles.iconBtn} onClick={() => fitView({ padding: FIT, duration: 300 })} title="Fit everything in view" aria-label="Fit everything in view">
                <Scan size={16} aria-hidden="true" />
              </button>
              <button type="button" className={styles.iconBtn} onClick={bench.removeSelected} title="Delete the selected wire or part" aria-label="Delete the selected wire or part">
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </div>
            {!bench.nodes.length && bench.mode.kind === 'free' && <p className={styles.benchEmpty}>The bench is empty. {panel ? 'Add a part from the list.' : 'Press Show parts to add one.'}</p>}
          </div>
          <ReportPanel bench={bench} />
        </div>
      </div>
    </div>
  )
}

// embedded: the bench is shown inside the Wiring lab, which already supplies the navigation
export default function Simulator({ embedded = false }) {
  const Shell = embedded ? Fragment : PageWrapper
  useDocumentMeta('Wiring Bench | EGIRE Robotics', 'Practise soldering an FPV drone on a realistic bench: ESC, flight controller, motors, receiver, camera and VTX, with lessons and your own workspaces.')
  return (
    <Shell {...(embedded ? {} : { fullHeight: true })}>
      <ReactFlowProvider>
        <Bench />
      </ReactFlowProvider>
    </Shell>
  )
}
