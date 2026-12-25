import { useState } from 'react'
import styles from './Sort.module.css'

// "Which one is it?" for a list of things: press an answer and it says at once if it is right, and why.
// items: [{ id, name, right, why }], choices: [{ id, label }]
export function Sort({ name, title, intro, items, choices }) {
  const [picks, setPicks] = useState({})
  const right = items.filter((i) => picks[i.id] === i.right).length
  return (
    <section className={styles.sort} data-lesson={name}>
      <header>
        <h3>{title}</h3>
        <p>{intro}</p>
        <p className={styles.score} aria-live="polite">{right === items.length ? 'All correct. Well done.' : `${right} of ${items.length} correct`}</p>
      </header>
      <ul>
        {items.map((item) => {
          const pick = picks[item.id]
          return (
            <li key={item.id} data-result={pick ? (pick === item.right ? 'right' : 'wrong') : undefined}>
              <b>{item.name}</b>
              <div role="group" aria-label={item.name}>
                {choices.map((c) => <button key={c.id} type="button" aria-pressed={pick === c.id} onClick={() => setPicks((now) => ({ ...now, [item.id]: c.id }))}>{c.label}</button>)}
              </div>
              <p aria-live="polite">{pick && (pick === item.right ? `Yes. ${item.why}` : 'Not quite. Try the other answer.')}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
