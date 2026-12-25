// Draws a brand board from its description (bench/boards): the outline, the parts on it and every pad, for the front and
// for the back. Everything is drawn as seen from the front; turning the part over mirrors the whole drawing (the part
// node does that) and the writing is turned back so it still reads the right way.
import { onFace } from '../catalog.js'

const INK = '#2a2e35'
const BOARD = '#f7f7f4'
const BOARD_BACK = '#eeefea'
const EDGE = '#a9adb5'
const SILK = '#3a3f47'
const FONT = "'IBM Plex Mono', monospace"

/** Writing. Turned text sits in a group the stylesheet can find, so it is un-mirrored the right way when a part is flipped. */
const T = ({ x, y, size = 9, anchor = 'middle', weight = 600, fill = SILK, rotate, opacity, children }) => {
  const text = (
    <text x={x} y={y} fontSize={size} fill={fill} fillOpacity={opacity} textAnchor={anchor} fontFamily={FONT} fontWeight={weight}>
      {children}
    </text>
  )
  return rotate ? (
    <g className="vtext" transform={`rotate(${rotate} ${x} ${y})`}>
      {text}
    </g>
  ) : (
    text
  )
}

// What the tooltip should say about a feature: its kind, and for a chip or a module which one
const NAMED = ['IMU', 'FLASH', 'OSD', 'BARO', 'REG', 'DRIVER', 'SENSOR']
const tipKey = (f) => (f.t === 'chip' ? `chip:${f.tip ?? (NAMED.includes(f.label) ? f.label : 'MCU')}` : f.t === 'module' ? `module:${f.label}` : f.t)

/** The name printed on a chip: a long part number is split over two lines, so it can be set large enough to read. */
const chipLines = (label = '') => (Array.isArray(label) ? label : /^STM32/.test(label) ? ['STM32', label.slice(5)] : label === 'IMU' ? ['GYRO'] : [label])

/** The legs along the four sides of a chip. */
function Legs({ f }) {
  const n = Math.max(3, Math.round(f.w / 9))
  const m = Math.max(3, Math.round(f.h / 9))
  const col = Array.from({ length: n }, (_, i) => f.x + ((i + 0.5) * (f.w - 6)) / n + 3)
  const row = Array.from({ length: m }, (_, i) => f.y + ((i + 0.5) * (f.h - 6)) / m + 3)
  const d = [...col.map((x) => `M${x} ${f.y - 3}V${f.y + f.h + 3}`), ...row.map((y) => `M${f.x - 3} ${y}H${f.x + f.w + 3}`)].join('')
  return <path d={d} stroke="#9aa0a9" strokeWidth="2.6" fill="none" />
}

function Feature({ f, front, model }) {
  return (
    <g data-tip={tipKey(f)}>
      <FeatureArt f={f} front={front} model={model} />
    </g>
  )
}

function FeatureArt({ f, front, model }) {
  switch (f.t) {
    case 'chip': {
      const lines = chipLines(f.label)
      const longest = Math.max(1, ...lines.map((l) => l.length))
      const size = Math.min(f.w > 60 ? 15 : 10, (f.w - 6) / (longest * 0.62), (f.h - 4) / (lines.length * 1.15))
      return (
        <g>
          {!f.flat && <Legs f={f} />}
          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="3" fill={INK} />
          <rect x={f.x + 2} y={f.y + 2} width={f.w - 4} height={f.h - 4} rx="2" fill="#343942" />
          {f.w > 50 && <circle cx={f.x + 9} cy={f.y + 9} r="2.4" fill="#8d949e" />}
          {lines.map((line, i) => (
            <T key={line} x={f.x + f.w / 2} y={f.y + f.h / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.2} size={size} fill="#f1f3f6" weight={600}>
              {line}
            </T>
          ))}
        </g>
      )
    }
    case 'fet':
      return (
        <g>
          <path d={[0, 1, 2, 3].map((i) => `M${f.x + 9 + (i * (f.w - 18)) / 3} ${f.y - 3}V${f.y + f.h + 3}`).join('')} stroke="#9aa0a9" strokeWidth="5" fill="none" />
          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="3" fill={INK} />
          <rect x={f.x + 2} y={f.y + 2} width={f.w - 4} height={f.h - 4} rx="2" fill="#4a505a" />
          {f.w > 40 && (
            <T x={f.x + f.w / 2} y={f.y + f.h / 2 + 3} size={8.5} fill="#e3e6ea" weight={600}>
              MOSFET
            </T>
          )}
        </g>
      )
    case 'coil':
      return (
        <g>
          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="5" fill="#5d636c" />
          <rect x={f.x + 5} y={f.y + 5} width={f.w - 10} height={f.h - 10} rx="3" fill="#8b9099" />
          <circle cx={f.x + f.w / 2} cy={f.y + f.h / 2} r={f.w * 0.27} fill="none" stroke="#6d737c" strokeWidth="2" />
        </g>
      )
    case 'cap':
      return (
        <g>
          <circle cx={f.x} cy={f.y} r={f.r} fill="#d7dbe0" stroke="#8a929c" strokeWidth="1" />
          <circle cx={f.x} cy={f.y} r={f.r * 0.62} fill="#eceef1" stroke="#c4c8ce" />
          <path d={`M ${f.x - f.r * 0.5} ${f.y - f.r * 0.5} L ${f.x + f.r * 0.5} ${f.y + f.r * 0.5} M ${f.x + f.r * 0.5} ${f.y - f.r * 0.5} L ${f.x - f.r * 0.5} ${f.y + f.r * 0.5}`} stroke="#aab1ba" strokeWidth="1" />
        </g>
      )
    case 'usb': {
      // drawn for the bottom edge, then turned for the others
      const turn = { bottom: 0, top: 180, left: 90, right: -90 }[f.side ?? 'bottom']
      return (
        <g>
          <g transform={`rotate(${turn} ${f.x} ${f.y})`}>
            <rect x={f.x - 33} y={f.y - 12} width="66" height="26" rx="4" fill="url(#bn-tin)" stroke="#8b929c" />
            <rect x={f.x - 23} y={f.y - 4} width="46" height="9" rx="4.5" fill={INK} />
          </g>
        </g>
      )
    }
    case 'button':
      return (
        <g>
          <rect x={f.x - 9} y={f.y - 9} width="18" height="18" rx="3" fill="#d7dbe0" stroke="#8a929c" />
          <circle cx={f.x} cy={f.y} r="5" fill={INK} />
          <T x={f.x} y={f.y - 14} size={6.5} opacity={0.8}>
            BOOT
          </T>
        </g>
      )
    case 'led':
      return <circle cx={f.x} cy={f.y} r="4" fill="#38a869" stroke="#2f7d4f" />
    case 'module':
      return (
        <g>
          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="3" fill="#d7dbe0" stroke="#8a929c" />
          <T x={f.x + f.w / 2} y={f.y + f.h / 2 + 3} size={9} fill={INK}>
            {f.label}
          </T>
        </g>
      )
    case 'ghost':
      return <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="4" fill="none" stroke="#c4c8ce" strokeDasharray="4 4" />
    // the metal shell of a USB-C port, seen from above
    case 'shell':
      return (
        <g>
          <rect x={f.x} y={f.y} width={f.w} height={f.h} rx="5" fill="url(#bn-tin)" stroke="#8b929c" />
          <T x={f.x + f.w / 2} y={f.y + f.h / 2 + 4} size={11} weight={700} fill={INK} rotate={-90}>
            USB-C
          </T>
        </g>
      )
    // a short name on a white tag, for something on a photo of a board
    case 'tag':
      return (
        <g>
          <rect x={f.x - f.text.length * 2.7 - 4} y={f.y - 6.5} width={f.text.length * 5.4 + 8} height="13" rx="3" fill="#fff" stroke="#c4c8ce" strokeWidth="0.8" />
          <T x={f.x} y={f.y + 3} size={8.5} weight={700} fill={INK}>
            {f.text}
          </T>
        </g>
      )
    case 'title':
      return (
        <g>
          <T x={f.x} y={f.y} size={12} weight={700} opacity={0.8}>
            {f.text}
          </T>
          {front && f.sub !== false && (
            <T x={f.x} y={f.y + 14} size={8} weight={500} opacity={0.7}>
              {model}
            </T>
          )}
        </g>
      )
    default:
      return null
  }
}

/** The plastic housing around a connector, and its name. */
function Housings({ pads, w }) {
  const groups = new Map()
  for (const p of pads) {
    if (p.shape !== 'pin') continue
    if (!groups.has(p.group)) groups.set(p.group, [])
    groups.get(p.group).push(p)
  }
  return [...groups.entries()].map(([name, list]) => {
    const xs = list.map((p) => p.x)
    const ys = list.map((p) => p.y)
    const x0 = Math.min(...xs) - 8
    const x1 = Math.max(...xs) + 8
    const y0 = Math.min(...ys) - 8
    const y1 = Math.max(...ys) + 8
    const side = list[0].side
    return (
      <g key={name} data-tip={`group:${name}`}>
        <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="3" fill="#e6e8ec" stroke="#b9bec6" />
        {side !== 'down' && side !== 'up' && (
          <T x={side === 'left' ? 68 : w - 68} y={(y0 + y1) / 2} size={9} weight={700} rotate={-90} opacity={0.75}>
            {name}
          </T>
        )}
      </g>
    )
  })
}

function PadArt({ p }) {
  if (p.shape === 'pin') {
    const { side } = p
    return (
      <g>
        <rect x={p.x - 3.5} y={p.y - 5.5} width="7" height="11" rx="1.5" fill="url(#bn-gold)" stroke="#9a7620" strokeWidth="0.6" />
        {side === 'left' && (
          <T x={p.x + 13} y={p.y + 3} size={8} anchor="start">
            {p.label}
          </T>
        )}
        {side === 'right' && (
          <T x={p.x - 13} y={p.y + 3} size={8} anchor="end">
            {p.label}
          </T>
        )}
        {side === 'down' && (
          <T x={p.x + 3} y={p.y + 12} size={8} anchor="start" rotate={90}>
            {p.label}
          </T>
        )}
        {side === 'up' && (
          <T x={p.x + 3} y={p.y - 12} size={8} anchor="start" rotate={-90}>
            {p.label}
          </T>
        )}
      </g>
    )
  }
  const [pw, ph] = p.size ?? [30, 20]
  if (p.shape === 'round') {
    return (
      <g>
        <circle cx={p.x} cy={p.y} r={pw / 2} fill="url(#bn-gold)" stroke="#9a7620" strokeWidth="0.7" />
        <circle cx={p.x} cy={p.y} r={pw / 5} fill="#fff" stroke="#9a7620" strokeWidth="0.6" />
        <T x={p.x} y={p.y - pw / 2 - 4} size={8}>
          {p.label}
        </T>
      </g>
    )
  }
  const plus = p.label.endsWith('+')
  return (
    <g>
      <rect x={p.x - pw / 2} y={p.y - ph / 2} width={pw} height={ph} rx={p.big ? 7 : 4} fill={p.tin ? 'url(#bn-tin)' : 'url(#bn-gold)'} stroke={p.tin ? '#8b929c' : '#9a7620'} strokeWidth="0.7" />
      <T x={p.x} y={p.y + (p.big ? 4 : 3.5)} size={p.big ? 12 : p.motor ? (pw < 26 ? 9.5 : 11) : pw < 26 ? 7.4 : 8} weight={700} fill={p.big && plus ? '#a8281c' : INK}>
        {p.label}
      </T>
    </g>
  )
}

const WIRE = { vbat: '#d6455d', gnd: INK, '5v': '#d6455d', '10v': '#d6455d' }

/**
 * A plug of a real board, opened out. The pins of a JST plug are 1 mm apart, too close to point at, so the plug is drawn
 * again beside the board with room for each name, and a short lead runs from each pin to its place in the real plug.
 */
function Breakout({ b, pads }) {
  const list = pads.filter((p) => p.plug === b.id)
  const x0 = Math.min(...list.map((p) => p.x)) - 11
  const x1 = Math.max(...list.map((p) => p.x)) + 11
  const up = b.edge === 'top'
  const y0 = up ? b.y : b.y - b.h
  const inner = up ? b.y + b.h : b.y - b.h
  return (
    <g data-tip={`group:${b.id}`}>
      {list.map((p) => (
        <path key={p.id} d={`M${p.x} ${inner} C${p.x} ${(inner + p.to.y) / 2} ${p.to.x} ${(inner + p.to.y) / 2} ${p.to.x} ${p.to.y}`} fill="none" stroke={WIRE[p.rail] ?? '#4a86c5'} strokeWidth="3" strokeLinecap="round" />
      ))}
      <rect x={x0} y={y0} width={x1 - x0} height={b.h} rx="5" fill="#fff" stroke="#b9bec6" strokeWidth="1.2" />
      {list.map((p) => (
        <g key={p.id}>
          <rect x={p.x - 6} y={p.y - 7} width="12" height="14" rx="2" fill="url(#bn-gold)" stroke="#9a7620" strokeWidth="0.7" />
          <T x={p.x + 3.4} y={up ? p.y + 12 : p.y - 12} size={9.5} weight={700} anchor={up ? 'start' : 'start'} rotate={up ? 90 : -90}>
            {p.label}
          </T>
        </g>
      ))}
    </g>
  )
}

/** A pad on the photo of a board: a thin ring round the real copper, and its name on a tag where there is room for it. */
function PhotoPad({ p }) {
  const [pw, ph] = p.size
  const big = p.big || p.motor
  return (
    <g>
      <rect x={p.x - pw / 2} y={p.y - ph / 2} width={pw} height={ph} rx={p.shape === 'round' ? pw / 2 : 2} fill={big ? 'url(#bn-gold)' : 'none'} stroke={big ? '#9a7620' : '#fff'} strokeWidth="1" />
      {big && (
        <T x={p.x} y={p.y + (p.big ? 5 : 4)} size={p.big ? 15 : 12} weight={700} fill={p.label.endsWith('+') ? '#a8281c' : INK}>
          {p.label}
        </T>
      )}
      {p.tag && (
        <>
          <path d={`M${p.x} ${p.y}L${p.tag.x} ${p.tag.y}`} stroke="#fff" strokeWidth="1.2" />
          <g>
            <rect x={p.tag.x - (p.tag.up ? 6.5 : p.label.length * 2.8 + 4)} y={p.tag.y - (p.tag.up ? p.label.length * 2.8 + 4 : 6.5)} width={p.tag.up ? 13 : p.label.length * 5.6 + 8} height={p.tag.up ? p.label.length * 5.6 + 8 : 13} rx="3" fill="#fff" stroke="#b9bec6" strokeWidth="0.8" />
            <T x={p.tag.x} y={p.tag.y + 3.2} size={9} weight={700} fill={INK} rotate={p.tag.up ? -90 : undefined}>
              {p.label}
            </T>
          </g>
        </>
      )}
    </g>
  )
}

/** One of our own boards: the real picture of it from the design files, with its plugs and pads named. */
function PhotoBoard({ part, flip }) {
  const { w, h, art } = part
  const { box } = art
  const pads = part.pads.filter((p) => onFace(p, flip))
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      {/* the back is given as seen from the front, like every pad, so the picture of the back is mirrored here and the part node turns it round again */}
      <g transform={flip ? `translate(${2 * box.x + box.w} 0) scale(-1 1)` : undefined}>
        <image href={flip ? art.photo.back : art.photo.front} x={box.x} y={box.y} width={box.w} height={box.h} preserveAspectRatio="none" />
      </g>
      {(flip ? art.backFeatures : art.features).map((f, i) => (
        <Feature key={i} f={f} front={!flip} model={art.title} />
      ))}
      {!flip && art.plugs.map((b) => <Breakout key={b.id} b={b} pads={pads} />)}
      {pads.filter((p) => !p.plug).map((p) => <PhotoPad key={p.id} p={p} />)}
    </svg>
  )
}

export default function BoardArt({ part, flip = false }) {
  return part.art.photo ? <PhotoBoard part={part} flip={flip} /> : <DrawnBoard part={part} flip={flip} />
}

function DrawnBoard({ part, flip }) {
  const { w, h, art } = part
  const front = !flip
  const pads = part.pads.filter((p) => onFace(p, flip))
  const features = front ? art.features : art.backFeatures
  const fill = front ? BOARD : BOARD_BACK
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true">
      {art.outline ? <path d={art.outline} fill={fill} stroke={EDGE} strokeWidth="1.5" strokeLinejoin="round" /> : <rect x="1" y="1" width={w - 2} height={h - 2} rx={art.radius} fill={fill} stroke={EDGE} strokeWidth="1.5" />}
      {art.holes.map(([x, y]) => (
        <g key={`${x}-${y}`} data-tip="hole">
          <circle cx={x} cy={y} r="9" fill="#fff" stroke={EDGE} strokeWidth="1.2" />
          <circle cx={x} cy={y} r="5" fill="#eceef1" stroke="#c4c8ce" />
        </g>
      ))}
      {features.map((f, i) => (
        <Feature key={i} f={f} front={front} model={art.title} />
      ))}
      {front && <Housings pads={pads} w={w} />}
      {pads.map((p) => (
        <PadArt key={p.id} p={p} />
      ))}
    </svg>
  )
}
