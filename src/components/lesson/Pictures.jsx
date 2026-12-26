import styles from './Pictures.module.css'

// The pictures of a Story, one on top of the other: the one for the step beside it is shown, the others wait unseen.
// shots: [{ src, alt, fit: 'cover' for a photo, note, credit }]
export function Pictures({ shots, at }) {
  return (
    <div className={styles.stack}>
      {shots.map((s, i) => (
        <figure key={s.src} data-shown={i === at || undefined} data-fit={s.fit} aria-hidden={i !== at}>
          <img src={s.src} alt={s.alt} loading={i < 2 ? undefined : 'lazy'} />
          {(s.note || s.credit) && <figcaption>{s.note}{s.credit && <small>{s.credit}</small>}</figcaption>}
        </figure>
      ))}
    </div>
  )
}

const GAP = 0.05 // room between the names and the picture, as a part of its width (the same 5% is in Pictures.module.css)
const HEAD = 20 // length of an arrow head, in picture units

// an arrow from the row of names to the part, in picture units
function Arrow({ label: { from, row, to, tone }, width, height }) {
  const x1 = (from / 100) * width
  const y1 = row === 'top' ? -GAP * width : height + GAP * width
  const x2 = (to[0] / 100) * width
  const y2 = (to[1] / 100) * height
  const long = Math.hypot(x2 - x1, y2 - y1)
  const [ux, uy] = [(x2 - x1) / long, (y2 - y1) / long]
  const [bx, by] = [x2 - ux * HEAD, y2 - uy * HEAD] // where the head meets the line
  const w = HEAD * 0.42
  const line = `M${x1} ${y1}L${bx} ${by}`
  const head = `M${x2} ${y2}L${bx - uy * w} ${by + ux * w}L${bx + uy * w} ${by - ux * w}Z`
  return (
    <g data-tone={tone}>
      <path className={styles.halo} d={line + head} />
      <path className={styles.line} d={line} />
      <path className={styles.head} d={head} />
    </g>
  )
}

// Each name gets its own stretch of the row, so names cannot run into each other on a narrow screen: an equal share, or `span`.
function place(labels) {
  const rows = { top: [], bottom: [] }
  for (const l of labels) rows[l.row ?? 'top'].push(l)
  return Object.entries(rows).flatMap(([row, list]) => list.map((l, i) => {
    const span = l.span ?? [(i * 100) / list.length, ((i + 1) * 100) / list.length]
    return { ...l, row, span, from: l.from ?? (span[0] + span[1]) / 2 }
  }))
}

// A picture with the names of its parts around it, never on it, and an arrow from each name to its part.
// labels: [{ text, to: [x, y] the edge of the part, row: 'top' (or 'bottom'), tone: 'good' or 'bad',
//            span: [start, end] of the name along its row, from: where the arrow leaves, if not the middle of the span }]
// All in percent of the picture. width and height are the real size of the file, or the arrows miss.
// `studio` puts the picture on a light ground, for cut-out pictures of dark parts.
export function Labelled({ src, alt, labels = [], width, height, studio }) {
  const placed = place(labels)
  const names = (row) => {
    const mine = placed.filter((l) => l.row === row)
    return mine.length > 0 && (
      <div className={styles.names} data-row={row}>
        {mine.map(({ text, tone, span, from }) => (
          <div key={text} data-side={from < (span[0] + span[1]) / 2 ? 'start' : undefined} style={{ marginLeft: `${span[0]}%`, width: `${span[1] - span[0]}%` }}>
            <span data-tone={tone}>{text}</span>
          </div>
        ))}
      </div>
    )
  }
  return (
    <div className={styles.labelled}>
      {names('top')}
      <div className={styles.pointed} data-studio={studio || undefined} style={{ aspectRatio: `${width} / ${height}` }}>
        <img src={src} alt={alt} loading="lazy" />
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {placed.map((l) => <Arrow key={l.text} label={l} width={width} height={height} />)}
        </svg>
      </div>
      {names('bottom')}
    </div>
  )
}
