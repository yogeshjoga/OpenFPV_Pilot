import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft, Bot, CheckCircle2, Languages, Sparkles, Wrench, X } from 'lucide-react'
import { submitEnquiry } from '@lib/siteApi'
import { useAuthStore } from '@store/useAuthStore'
import { EMPTY, HELLOS, LANGUAGES, WHO, enquiryFrom, problemWith, readAnswer, saveAnswer, shouldInvite } from './invite.js'
import styles from './WorkshopInvite.module.css'

const WAIT_MS = 1200 // the page is seen first, then the invitation

const POINTS = [
  { icon: Wrench, text: 'Build the robot duck with your own hands' },
  { icon: Bot, text: 'Build and train AI agents from zero' },
  { icon: Languages, text: 'Make it talk in your own language' },
]

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// The duck says hello in one language after the other. Decoration only: the text beside it says the same.
function Hello() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (calm()) return undefined
    const t = setInterval(() => setI((n) => (n + 1) % HELLOS.length), 1800)
    return () => clearInterval(t)
  }, [])
  return (
    <p className={styles.bubble} aria-hidden="true">
      <span key={i} className={styles.hello} lang={HELLOS[i].lang}>{HELLOS[i].text}</span>
      <span className={styles.helloName}>{HELLOS[i].name}</span>
    </p>
  )
}

function Invite({ onClose, path }) {
  const [step, setStep] = useState('ask') // ask | form | sending | done
  const [form, setForm] = useState(EMPTY)
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const boxRef = useRef(null)
  const headRef = useRef(null)
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }))
  const sent = step === 'done'
  const view = step === 'sending' ? 'form' : step

  const close = useCallback(() => onClose(sent ? 'yes' : 'no'), [onClose, sent])

  // nothing scrolls behind it; the place on the page and the focus come back when it closes
  useEffect(() => {
    const before = document.activeElement
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = overflow; before?.focus?.({ preventScroll: true }) }
  }, [])

  // a screen reader hears the new heading at each step
  useEffect(() => { headRef.current?.focus({ preventScroll: true }) }, [view])

  // Escape closes it, and Tab stays inside. Caught before the sign-in window that may lie underneath.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return }
      if (e.key !== 'Tab') return
      const all = [...boxRef.current.querySelectorAll('a[href], button:not([disabled]), input:not([tabindex="-1"]), select')]
      const at = all.indexOf(document.activeElement)
      if (e.shiftKey ? at <= 0 : at === all.length - 1) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0]?.focus() }
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [close])

  const submit = async (e) => {
    e.preventDefault()
    if (step === 'sending') return
    const problem = problemWith(form, consent)
    setError(problem)
    if (problem) return
    setStep('sending')
    try {
      await submitEnquiry(enquiryFrom(form, path))
      saveAnswer('yes')
      setStep('done')
    } catch (err) {
      setStep('form')
      setError(err.message || 'We could not send your details. Please try again.')
    }
  }

  return (
    <div className={styles.overlay}>
      <div ref={boxRef} className={`${styles.dialog} ${view === 'form' ? styles.withForm : ''}`} role="dialog" aria-modal="true" aria-labelledby="invite-title">
        <button type="button" className={styles.close} onClick={close} aria-label="Close the workshop invitation"><X size={20} aria-hidden="true" /></button>

        <div className={styles.picture}>
          <Hello />
          <img src="/images/microduck.webp" alt="White robot duck on two legs with an orange beak and EGIRE Robotics on its chest" width="720" height="848" />
        </div>

        <div className={styles.body}>
          {view === 'ask' && (
            <>
              <p className={styles.kicker}><Sparkles size={14} aria-hidden="true" /> New workshop, launching soon</p>
              <h2 id="invite-title" ref={headRef} tabIndex={-1} className={styles.title}>Meet the AI MicroDuck</h2>
              <p className={styles.text}>We are going to launch a small robot duck that talks in all Indian languages, and a workshop where you learn to make one.</p>
              <ul className={styles.points}>
                {POINTS.map(({ icon: Icon, text }) => <li key={text}><Icon size={18} aria-hidden="true" /> {text}</li>)}
              </ul>
              <p className={styles.question}>Are you interested in this workshop?</p>
              <div className={styles.actions}>
                <button type="button" className={styles.primary} onClick={() => setStep('form')}>Yes, I am interested</button>
                <button type="button" className={styles.secondary} onClick={close}>Not interested</button>
              </div>
            </>
          )}

          {view === 'form' && (
            <form className={styles.form} onSubmit={submit} noValidate>
              <h2 id="invite-title" ref={headRef} tabIndex={-1} className={styles.title}>Tell us who you are</h2>
              <p className={styles.text}>We will message you when the dates and fees are ready.</p>

              <label className={styles.field}>
                <span>Your name</span>
                <input type="text" value={form.name} onChange={set('name')} maxLength={120} autoComplete="name" />
              </label>
              <div className={styles.row}>
                <label className={styles.field}>
                  <span>Phone <em>or email</em></span>
                  <input type="tel" value={form.phone} onChange={set('phone')} maxLength={20} autoComplete="tel" placeholder="+91" />
                </label>
                <label className={styles.field}>
                  <span>Email</span>
                  <input type="email" value={form.email} onChange={set('email')} maxLength={200} autoComplete="email" />
                </label>
              </div>
              <div className={styles.row}>
                <label className={styles.field}>
                  <span>I am a</span>
                  <select value={form.who} onChange={set('who')}>
                    {WHO.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
                  </select>
                </label>
                <label className={styles.field}>
                  <span>The duck should talk <em>optional</em></span>
                  <select value={form.language} onChange={set('language')}>
                    <option value="">Choose a language</option>
                    {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </label>
              </div>
              {form.who === 'college' && (
                <label className={styles.field}>
                  <span>School or college</span>
                  <input type="text" value={form.organisation} onChange={set('organisation')} maxLength={200} autoComplete="organization" />
                </label>
              )}

              {/* Honeypot: hidden from people, filled in by bots */}
              <div className={styles.trap} aria-hidden="true">
                <label>Leave this empty<input type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
              </div>

              <label className={styles.consent}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>EGIRE Robotics may contact me about this workshop. See the <a href="/privacy" target="_blank" rel="noopener">privacy policy</a>.</span>
              </label>

              {error && <p className={styles.error} role="alert">{error}</p>}

              <div className={styles.actions}>
                <button type="submit" className={styles.primary} aria-disabled={step === 'sending'}>{step === 'sending' ? 'Sending...' : 'Send my details'}</button>
                <button type="button" className={styles.secondary} onClick={() => { setError(''); setStep('ask') }}><ArrowLeft size={16} aria-hidden="true" /> Back</button>
              </div>
            </form>
          )}

          {view === 'done' && (
            <>
              <CheckCircle2 size={40} className={styles.doneIcon} aria-hidden="true" />
              <h2 id="invite-title" ref={headRef} tabIndex={-1} className={styles.title}>Thank you, {form.name.trim().split(' ')[0]}</h2>
              <p className={styles.text}>We have your details. We will message you when the AI MicroDuck workshop has its dates and fees.</p>
              <div className={styles.actions}>
                <button type="button" className={styles.primary} onClick={close}>Go to the Academy</button>
                <Link className={styles.secondary} to="/workshops" onClick={close}>See today&apos;s workshops</Link>
              </div>
            </>
          )}

          {view !== 'form' && <p className={styles.credit}>Microduck is a robot by Pollen Robotics and Hugging Face. This workshop and the duck in the picture are by EGIRE Robotics.</p>}
        </div>
      </div>
    </div>
  )
}

// Appears once in the Academy, for a visitor who is not signed in. Whatever the answer, it does not come back.
export default function WorkshopInvite() {
  const { pathname } = useLocation()
  const invited = useAuthStore((s) => shouldInvite(s.status, readAnswer()))
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!invited) return undefined
    const t = setTimeout(() => setOpen(true), WAIT_MS)
    return () => clearTimeout(t)
  }, [invited])

  const close = useCallback((answer) => { saveAnswer(answer); setOpen(false) }, [])
  return open ? createPortal(<Invite onClose={close} path={pathname} />, document.body) : null
}
