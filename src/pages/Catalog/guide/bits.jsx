import { Labelled } from '@components/lesson/Pictures.jsx'
import { CATALOG_PICTURES } from '@data/catalogPictures'
import styles from './Guide.module.css'

// keeps a number and its unit on one line
const whole = (text) => text.replace(/(\d) (A|Ah|mm|kg)\b/g, '$1\u00a0$2').replace(/(\d)-inch/g, '$1\u2011inch')

// One of the catalog's own pictures with the names of its parts. `mark` colours the arrows of the parts that fit the answer.
export function Shot({ name, alt, mark }) {
  const { width, height, labels } = CATALOG_PICTURES[name]
  const shown = labels.map((l) => ({ ...l, text: whole(l.text), tone: mark?.some((m) => l.text.includes(m)) ? 'good' : undefined }))
  return <Labelled studio src={`/images/catalog/${name}.webp?v=2`} width={width} height={height} alt={alt} labels={shown} />
}

export function Verdict({ tone, children }) {
  return <p className={styles.verdict} data-tone={tone} aria-live="polite">{children}</p>
}

export function Table({ head, rows, label }) {
  return (
    <div className={styles.table} role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => <tr key={i}>{r.map((c, k) => (k === 0 ? <th key={k} scope="row">{c}</th> : <td key={k}>{c}</td>))}</tr>)}
        </tbody>
      </table>
    </div>
  )
}

// a topic over the whole width: a heading, a sentence and whatever follows
export function Wide({ name, title, say, children }) {
  return (
    <section className={styles.wide} data-lesson={name}>
      <h3>{title}</h3>
      {say && <p>{say}</p>}
      {children}
    </section>
  )
}

const BLADE = 'M0 -5C22 -9 34 -19 58 -19C82 -18 97 -9 100 1C97 7 84 9 64 8C40 8 20 6 0 5Z' // one blade, 100 long
export function Propeller({ x, y, r, blades = 3, turn = 0, className }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${r / 100})`}>
      {Array.from({ length: blades }, (_, i) => <path key={i} d={BLADE} transform={`rotate(${(i * 360) / blades})`} className={className ?? styles.blade} />)}
      <circle r="10" className={styles.hub} />
    </g>
  )
}
