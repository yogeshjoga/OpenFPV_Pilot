import { useState } from 'react'
import { Check, Search, TriangleAlert } from 'lucide-react'
import { GROUPS, PARAMETERS } from '../data/parameters.js'
import { Section } from '../shared.jsx'
import styles from './Parameters.module.css'

const groupLabel = (id) => GROUPS.find((g) => g.id === id)?.label

// everything about one setting
function Detail({ p }) {
  return (
    <article className={styles.detail} aria-live="polite">
      <header>
        <span className={styles.chip}>{groupLabel(p.group)}</span>
        <h3>{p.name}</h3>
        <p>{p.short}</p>
      </header>
      <div className={styles.body}>
        <div className={styles.updown}>
          <div className={styles.up}><h4>Turn it up</h4><p>{p.increase}</p></div>
          <div className={styles.down}><h4>Turn it down</h4><p>{p.decrease}</p></div>
        </div>
        <div className={styles.proscons}>
          <div>
            <h4>Pros</h4>
            <ul>{p.pros.map((x) => <li key={x}><Check size={14} aria-hidden="true" />{x}</li>)}</ul>
          </div>
          <div>
            <h4>Cons</h4>
            <ul>{p.cons.map((x) => <li key={x}><TriangleAlert size={14} aria-hidden="true" />{x}</li>)}</ul>
          </div>
        </div>
        <dl className={styles.meta}>
          <div><dt>Typical value</dt><dd>{p.typical}</dd></div>
          <div><dt>Where to find it</dt><dd>{p.where}</dd></div>
        </dl>
        <p className={styles.tip}><b>Tip.</b> {p.tip}</p>
      </div>
    </article>
  )
}

// the settings of one group: pick a name, read about it
function Group({ group }) {
  const items = PARAMETERS.filter((p) => p.group === group.id)
  const [picked, setPicked] = useState(items[0].id)
  return (
    <div className={styles.browser}>
      <div className={styles.names}>
        <h3>{group.label}</h3>
        {items.map((p) => <button key={p.id} type="button" aria-pressed={picked === p.id} onClick={() => setPicked(p.id)}>{p.name}</button>)}
      </div>
      <Detail p={items.find((p) => p.id === picked)} />
    </div>
  )
}

// search every setting at once
function Finder() {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(PARAMETERS[0].id)
  const q = query.trim().toLowerCase()
  const shown = PARAMETERS.filter((p) => !q || `${p.name} ${p.short} ${p.where}`.toLowerCase().includes(q))
  const current = shown.find((p) => p.id === picked) ?? shown[0]
  return (
    <div className={styles.finder}>
      <label className={styles.search}>
        <Search size={16} aria-hidden="true" />
        <input type="search" placeholder="Search a parameter, for example D or filter" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search parameters" />
      </label>
      <div className={styles.chips}>
        {shown.map((p) => <button key={p.id} type="button" aria-pressed={current?.id === p.id} onClick={() => setPicked(p.id)}>{p.name}</button>)}
      </div>
      {current ? <Detail p={current} /> : <p className={styles.none}>No parameter matches. Try a shorter word.</p>}
    </div>
  )
}

export default function Parameters() {
  return (
    <Section
      id="parameters"
      kicker="Part 3 · Reference"
      title="Every tuning parameter, explained"
      intro="What each setting does, what happens when you raise or lower it, the pros and cons, a typical value to start from, and where to find it in Betaflight Configurator. Typical values are for a 5-inch freestyle quad."
    >
      {GROUPS.map((g) => <div key={g.id} data-lesson={g.label}><Group group={g} /></div>)}
      <div data-lesson="Find a parameter"><Finder /></div>
    </Section>
  )
}
