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

// A picture with short labels on it. labels: [{ x, y (percent of the picture), text, tone: 'good' or 'bad' }]
export function Labelled({ src, alt, labels = [], width, height }) {
  return (
    <div className={styles.labelled} style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={src} alt={alt} loading="lazy" />
      {labels.map((l) => <span key={l.text} data-tone={l.tone} data-side={l.side} style={{ left: `${l.x}%`, top: `${l.y}%` }}>{l.text}</span>)}
    </div>
  )
}
