import { Shown } from '@components/lesson/Topics.jsx'
import styles from './Pages.module.css'

// The topics of one part of the course, one below the other on the lesson page. The side menu takes their names from data-lesson.
// (They were tabs, then slides; that version is in backup/lessons-2026-12-25.)
// items: [{ id, label, node }]
export default function Pages({ items }) {
  return (
    <div className={styles.all}>
      {items.map((item) => <Shown key={item.id}><div data-lesson={item.label}>{item.node}</div></Shown>)}
    </div>
  )
}
