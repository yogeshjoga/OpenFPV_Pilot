import { memo, useCallback, useContext, useState } from 'react'
import { Handle, NodeToolbar, Position, useStore } from '@xyflow/react'
import { FlipHorizontal2 } from 'lucide-react'
import { PART_BY_ID, onFace, padAt } from './catalog.js'
import { PartActions } from './partActions.js'
import { ART } from './parts/registry.jsx'
import BenchTip from './BenchTip.jsx'
import { featureTip, padTip, partTip } from './tips.js'
import styles from '../Simulator.module.css'

/**
 * One placed part: its artwork, with a connection point over every pad and every wire tip.
 * Drag from a tip or a pad to another to solder a wire between them. A part can be turned over to reach its back.
 * Pointing at a pad, at a component on a board, or anywhere else on the part, says what it is (see tips.js).
 */
// names keep the same size on the screen however far the bench is zoomed out, within reason
const nameSize = (s) => Math.round(Math.max(13, Math.min(30, 14 / s.transform[2])))

function PartNode({ id, data, selected }) {
  const fontSize = useStore(nameSize)
  const part = PART_BY_ID[data.type]
  const Art = ART[data.type]
  const actions = useContext(PartActions)
  const [hover, setHover] = useState(null) // { tip, at: { x, y } }
  const hide = useCallback(() => setHover(null), [])
  if (!part || !Art) return null
  const flip = !!data.flip
  const turn = data.turn ?? 0
  // a board's wires leave from below it, so its name goes above
  const board = (part.kinds ?? [part.kind]).some((k) => k === 'esc' || k === 'fc' || k === 'aio')
  // the name goes where no wire runs: at the top left of a board, beside a motor on its side, and across from the wires of a small part
  const wiresBelow = !board && !turn && part.pads.every((p) => p.y > part.h / 2)
  const namePlace = data.type === 'capacitor' ? styles.partLabelBeside : board && !(part.kinds ?? [part.kind]).includes('fc') ? styles.partLabelOutside : board ? styles.partLabelAbove : turn === 270 ? styles.partLabelLeft : turn === 90 ? styles.partLabelRight : wiresBelow ? styles.partLabelTop : ''
  const artProps = data.type === 'motor' ? { running: data.running, dir: data.dir, spinCw: styles.spinCw, spinCcw: styles.spinCcw } : {}

  const show = (tip, e) => setHover({ tip, at: { x: e.clientX, y: e.clientY } })
  // over the artwork: the component under the pointer, else the part as a whole
  const overArt = (e) => {
    const el = e.target.closest?.('[data-tip]')
    const tip = (el && featureTip(el.dataset.tip, part)) || partTip(part)
    setHover((h) => (h && h.tip.title === tip.title ? { tip: h.tip, at: { x: e.clientX, y: e.clientY } } : { tip, at: { x: e.clientX, y: e.clientY } }))
  }

  return (
    <div className={`${styles.part} ${selected && !turn ? styles.partSelected : ''} ${data.smoke ? styles.partBurnt : ''}`} style={{ width: part.w, height: part.h }} onMouseDown={hide}>
      {actions && (
        <NodeToolbar isVisible={selected} position={Position.Top} offset={14}>
          <button type="button" className={styles.flipBtn} onClick={() => actions.flip(id)} title="Turn over (F)">
            <FlipHorizontal2 size={15} aria-hidden="true" /> {flip ? 'Show front' : 'Show back'}
          </button>
        </NodeToolbar>
      )}
      <div className={`${styles.turner} ${selected && turn ? styles.partSelected : ''}`} style={turn ? { transform: `rotate(${turn}deg)` } : undefined}>
        <div className={`${styles.face} ${flip ? styles.mirror : ''}`} onMouseMove={overArt} onMouseLeave={hide}>
          <Art flip={flip} {...artProps} />
        </div>
      </div>
      {part.pads.map((pad) => {
        const at = padAt(part, pad, flip, turn)
        const near = onFace(pad, flip)
        const size = pad.hit
        return (
          <Handle
            key={pad.id}
            id={pad.id}
            type="source"
            position={Position.Top}
            className={`${styles.pad} ${pad.lead ? styles.padTip : ''} ${near ? '' : styles.padFar} ${data.mates?.includes(pad.id) ? styles.padMate : ''}`}
            style={{ left: at.x, top: at.y, ...(size ? { width: size, height: size } : {}) }}
            aria-label={near ? `${part.name}: ${pad.label}` : undefined}
            onMouseEnter={near ? (e) => show(padTip(part, pad), e) : undefined}
            onMouseMove={near ? (e) => show(padTip(part, pad), e) : undefined}
            onMouseLeave={hide}
          />
        )
      })}
      {(flip || part.brand !== 'Generic') && (
        <span className={styles.sideTag} aria-hidden="true">
          {flip ? 'Back' : 'Front'}
        </span>
      )}
      <span className={`${styles.partLabel} ${namePlace}`} style={{ fontSize, ...(turn === 90 || turn === 270 ? { '--half': `${part.h / 2 + 8}px` } : {}) }}>{data.label}</span>
      {data.smoke && (
        <span className={styles.smoke} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      )}
      {hover && <BenchTip tip={hover.tip} at={hover.at} />}
    </div>
  )
}

export default memo(PartNode)
