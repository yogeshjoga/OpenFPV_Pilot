// The catalog as it was before the guides: every kind of part with its cards and tables, now the "look it up" chapter of the lesson.
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Options, Scene } from '@components/lesson/Scene.jsx'
import { PART_CATEGORIES } from '@data/parts.jsx'
import styles from './Catalog.module.css'
import { ChevronRight, ChevronDown } from 'lucide-react'

export default function Reference() {
  const [activeId, setActiveId] = useState(PART_CATEGORIES[0].id)
  const category = PART_CATEGORIES.find((c) => c.id === activeId)

  return (
    <>
      <Scene name="Choose a part" title={category.label} say={category.intro} picture={<img src={category.image} alt={category.label} loading="lazy" className={styles.lookupImg} />}>
        <Options label="Part" options={PART_CATEGORIES.map((c) => ({ id: c.id, label: c.label }))} value={activeId} onChange={setActiveId} />
      </Scene>
      <div key={activeId} className={styles.lookup}>
                    {category.sections.map((section, i) => (
            <section key={i} className={styles.section}>
              <h3 className={styles.sectionTitle} style={{ '--sec-color': category.color }}>
                {section.title}
              </h3>

              {/* TYPE CARDS */}
              {section.type === 'cards' && (
                <div className={styles.cardsGrid}>
                  {section.items.map((item, j) => (
                    <TypeCard key={j} item={item} color={category.color} />
                  ))}
                </div>
              )}

              {/* EXPLAINER + TABLE */}
              {section.type === 'explainer' && (
                <div className={styles.explainerBlock}>
                  <p className={styles.explainerText}>{section.content}</p>
                  {section.table && (
                    <div className={styles.tableWrap}>
                      <table className={styles.specTable}>
                        <thead>
                          <tr>
                            {section.table.headers.map((h) => (
                              <th key={h} style={{ color: `color-mix(in srgb, ${category.color} 50%, var(--color-text-primary))` }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, ri) => (
                            <tr key={ri}>
                              {row.map((cell, ci) => (
                                <td key={ci}>{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TIPS LIST */}
              {section.type === 'tips' && (
                <ul className={styles.tipsList}>
                  {section.items.map((tip, j) => (
                    <motion.li
                      key={j}
                      className={styles.tipItem}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: j * 0.06 }}
                      style={{ borderLeftColor: category.color + '55' }}
                    >
                      <span className={styles.tipIcon}>{tip.icon}</span>
                      <span className={styles.tipText}>{tip.tip}</span>
                    </motion.li>
                  ))}
                </ul>
              )}
            </section>
          ))}
      </div>
    </>
  )
}

/* ===========================
   TypeCard sub-component
=========================== */
function TypeCard({ item, color }) {
  const [open, setOpen] = useState(false)

  return (
    <motion.div
      className={`${styles.typeCard} ${open ? styles.typeCardOpen : ''}`}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-20px' }}
      transition={{ duration: 0.3 }}
      style={{ '--card-color': color }}
    >
      {/* Card top */}
      <div className={styles.typeCardTop}>
        <div className={styles.typeCardLeft}>
          <span className={styles.typeCardIcon}>{item.icon}</span>
          <div>
            <div className={styles.typeCardNameRow}>
              <h4 className={styles.typeCardName}>{item.name}</h4>
              <span className={styles.typeCardBadge} style={{ background: item.badgeColor + '22', color: `color-mix(in srgb, ${item.badgeColor} 50%, var(--color-text-primary))`, borderColor: item.badgeColor + '44' }}>
                {item.badge}
              </span>
            </div>
            <p className={styles.typeCardDesc}>{item.desc}</p>
          </div>
        </div>
        <button
          className={styles.typeCardToggle}
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Collapse' : 'Expand specs'}
        >
          <span style={{ transform: open ? 'rotate(180deg)' : 'rotate(0)', display: 'inline-block', transition: 'transform 0.25s' }}><ChevronDown size={18} aria-hidden="true" /></span>
        </button>
      </div>

      {/* Expandable specs */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className={styles.typeCardBody}
          >
            <div className={styles.typeCardBodyInner}>
              <div>
                <p className={styles.typeCardBodyLabel}>Key Specs</p>
                <ul className={styles.specsList}>
                  {item.specs.map((s, i) => (
                    <li key={i} className={styles.specItem}>
                      <span style={{ color: `color-mix(in srgb, ${color} 50%, var(--color-text-primary))` }}><ChevronRight size={14} aria-hidden="true" /></span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className={styles.typeCardBodyLabel}>Best Used For</p>
                <p className={styles.useText}>{item.use}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
