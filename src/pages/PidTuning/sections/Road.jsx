import { Link } from 'react-router-dom'
import { ROAD } from '../data/mastery.js'
import styles from './Mastery.module.css'

// the six levels of the course, each a link to its chapter
export default function Road() {
  return (
    <ol className={styles.road}>
      {ROAD.map((r) => (
        <li key={r.id}>
          <Link to={`#${r.id}`}>
            <span className={styles.level}>{r.level}</span>
            <b>{r.title}</b>
            <span>{r.text}</span>
            <small>Then you can {r.can}.</small>
          </Link>
        </li>
      ))}
    </ol>
  )
}
