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

// every setting in one place: search or pick a group, pick a name, read about it
function Explorer() {
  const [group, setGroup] = useState('all')
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState(PARAMETERS[0].id)
  const q = query.trim().toLowerCase()
  const shown = PARAMETERS.filter((p) => (group === 'all' || p.group === group) && (!q || `${p.name} ${p.short} ${p.where}`.toLowerCase().includes(q)))
  const current = shown.find((p) => p.id === picked) ?? shown[0]
  const choose = (id) => { setGroup(id); setQuery('') }
  return (
    <div className={styles.finder}>
      <div className={styles.tools}>
        <label className={styles.search}>
          <Search size={16} aria-hidden="true" />
          <input type="search" placeholder="Search a parameter, for example D or filter" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search parameters" />
        </label>
        <div className={styles.groups} role="tablist" aria-label="Parameter groups">
          <button type="button" role="tab" aria-selected={group === 'all'} onClick={() => choose('all')}>All ({PARAMETERS.length})</button>
          {GROUPS.map((g) => (
            <button key={g.id} type="button" role="tab" aria-selected={group === g.id} onClick={() => choose(g.id)}>
              {g.label} ({PARAMETERS.filter((p) => p.group === g.id).length})
            </button>
          ))}
        </div>
      </div>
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
      <div data-lesson="The parameter explorer"><Explorer /></div>
    </Section>
  )
}
