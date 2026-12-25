
import { useState, useEffect } from 'react'

import { Sun, Moon, ArrowRight, ChevronDown, LogOut, User, ExternalLink, Clock, Download } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { NAV_LINKS } from '@config/constants'
import useUIStore from '@store/useUIStore'
import { useAuthStore } from '@store/useAuthStore'
import CrmButton from './CrmButton.jsx'
import styles from './Navbar.module.css'

// What the announcement strip under the navigation says, repeated as it scrolls
const ANNOUNCEMENT_LEAD = 'We are starting sales and service for all robotic spares and robots'
const ANNOUNCEMENTS = [
  'Drones',
  'Drone spares',
  '3D printers',
  '3D printed cases',
  'AI software',
  'AI hardware kits',
  'College projects for students in software, electronics and mechanical domains',
]

// the menu items in the order given, split into their groups
const groupLinks = (subLinks) => {
  const groups = []
  for (const sub of subLinks) {
    let g = groups.find((x) => x.name === sub.group)
    if (!g) { g = { name: sub.group, items: [] }; groups.push(g) }
    g.items.push(sub)
  }
  return groups
}

// "Sign in" for a visitor; the person's name and a sign-out button once signed in
const CRM_URL = import.meta.env.VITE_CRM_LOGIN_URL

// Everyone who signs in lands in the Academy. The CRM is a separate place: a member presses this button to ask for it, the request goes
// to the admins, and the button becomes the CRM button only after an admin has accepted them. Nothing opens on its own.
function CrmAccess({ base }) {
  const status = useAuthStore((s) => s.status)
  const profile = useAuthStore((s) => s.profile)
  const requestCrmAccess = useAuthStore((s) => s.requestCrmAccess)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  if (!CRM_URL || status !== 'ready') return null
  // an admin has accepted this account: the CRM button, which asks before it goes anywhere
  if (profile?.status === 'active') return <CrmButton className={base} href={CRM_URL} />
  if (profile?.account_kind !== 'member' || profile.crm_requested_at === undefined) return null
  if (profile.crm_requested_at) {
    return <span className={base} title="An admin will look at your request and accept your account for the CRM"><Clock size={14} aria-hidden="true" /> CRM: request sent</span>
  }
  const ask = async () => {
    setBusy(true)
    setMessage('')
    try { await requestCrmAccess() } catch (err) { setMessage(err.message) } finally { setBusy(false) }
  }
  return (
    <>
      <button type="button" className={base} onClick={ask} disabled={busy} title="Ask the admins for access to the CRM"><ExternalLink size={14} aria-hidden="true" /> {busy ? 'Sending…' : 'Request CRM access'}</button>
      {message && <span className={base} role="alert">{message}</span>}
    </>
  )
}

function AccountLink({ mobile = false }) {
  const status = useAuthStore((s) => s.status)
  const user = useAuthStore((s) => s.user)
  const signOut = useAuthStore((s) => s.signOut)
  const base = mobile ? styles.mobileLink : styles.navLink
  if (status === 'ready' || status === 'incomplete') {
    const first = (user?.name || user?.email || 'Account').split(/[\s@]/)[0]
    return (
      <>
        <span className={base} aria-label="Signed in"><User size={14} aria-hidden="true" /> {first}</span>
        <CrmAccess base={base} />
        <button type="button" className={base} onClick={() => signOut()}><LogOut size={14} aria-hidden="true" /> Sign out</button>
      </>
    )
  }
  return <NavLink to="/login" className={({ isActive }) => `${base} ${isActive ? styles.active : ''}`}>Sign in</NavLink>
}

// the website running inside the Android app
const inApp = typeof window !== 'undefined' && !!window.EgireApp

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  // the page the mobile menu was opened on: going to another page closes it
  const [openOn, setOpenOn] = useState(null)
  const mobileOpen = openOn === location
  const { theme, toggleTheme } = useUIStore()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo} aria-label="EGIRE Robotics home">
          <span className={styles.logoCrop}>
            <img className={styles.logoImg} src="/images/logo-egire-robotics.png" alt="EGIRE Robotics" width="141" height="48" />
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className={styles.navLinks} aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            if (link.subLinks) {
              return (
                <div key={link.label} className={styles.navDropdownGroup}>
                  <NavLink to={link.path} className={({ isActive }) => `${styles.navLink} ${isActive ? styles.active : ''}`}>
                    {link.label} <ChevronDown size={14} className={styles.dropdownIcon} aria-hidden="true" />
                  </NavLink>
                  <div className={styles.navDropdown}>
                    {groupLinks(link.subLinks).map((group) => (
                      <div key={group.name} className={styles.navDropdownColumn}>
                        <div className={styles.navDropdownHeading}>{group.name}</div>
                        {group.items.map((sub) => (
                          <NavLink
                            key={sub.path}
                            to={sub.path}
                            className={({ isActive }) =>
                              `${styles.navDropdownItem} ${isActive ? styles.active : ''}`
                            }
                          >
                            {sub.number ? `${sub.number}. ${sub.label}` : sub.label}
                            {sub.hint && <span className={styles.navDropdownHint}>{sub.hint}</span>}
                          </NavLink>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )
            }
            if (link.path === '/login') return <AccountLink key="account" />
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `${styles.navLink} ${isActive ? styles.active : ''}`
                }
                end={link.path === '/'}
              >
                {link.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Theme Toggle + Hamburger */}
        <div className={styles.actions}>
          {/* the Android app: not shown inside the app itself, which a person who has it does not need */}
          {!inApp && (
            <Link to="/app" className={styles.appBtn} aria-label="Download the Android app">
              <img className={styles.appLogo} src="/icon-192.png" alt="" width="28" height="28" decoding="async" aria-hidden="true" />
              <span className={styles.appLabel}>Get the app</span>
              <Download className={styles.appArrow} size={16} aria-hidden="true" />
            </Link>
          )}
          <motion.button
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            whileTap={{ scale: 0.85 }}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            <motion.span
              key={theme}
              initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className={styles.themeIcon}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </motion.span>
          </motion.button>

          {/* Hamburger */}
          <button
            className={styles.hamburger}
            onClick={() => setOpenOn(mobileOpen ? null : location)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            <span className={`${styles.bar} ${mobileOpen ? styles.open1 : ''}`} />
            <span className={`${styles.bar} ${mobileOpen ? styles.open2 : ''}`} />
            <span className={`${styles.bar} ${mobileOpen ? styles.open3 : ''}`} />
          </button>
        </div>
      </div>

      {/* Announcement strip */}
      <div className={styles.ticker} role="region" aria-label="Announcement">
        <div className={styles.tickerTrack}>
          {/* four copies: the loop moves half the track, so even a very wide screen never shows a gap */}
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} className={styles.tickerList} aria-hidden={copy > 0 ? 'true' : undefined}>
              {/* the badge marks where the message starts each time the strip loops round */}
              <li className={styles.tickerLead}>
                <span className={styles.tickerBadge}>New</span>
                {ANNOUNCEMENT_LEAD}
              </li>
              {ANNOUNCEMENTS.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            aria-label="Mobile navigation"
          >
            {NAV_LINKS.map((link) => {
              if (link.subLinks) {
                return (
                  <div key={link.label} className={styles.mobileDropdownGroup}>
                    <NavLink to={link.path} className={({ isActive }) => `${styles.mobileLink} ${isActive ? styles.active : ''}`}>{link.label} roadmap</NavLink>
                    <div className={styles.mobileDropdownItems}>
                      {link.subLinks.filter((sub) => !NAV_LINKS.some((l) => l.path === sub.path)).map((sub) => (
                        <NavLink
                          key={sub.path}
                          to={sub.path}
                          className={({ isActive }) =>
                            `${styles.mobileLink} ${styles.mobileSubLink} ${isActive ? styles.active : ''}`
                          }
                          end={sub.path === '/'}
                        >
                          {sub.number ? `${sub.number}. ${sub.label}` : sub.label}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )
              }
              if (link.path === '/login') return <AccountLink key="account" mobile />
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={({ isActive }) =>
                    `${styles.mobileLink} ${isActive ? styles.active : ''}`
                  }
                  end={link.path === '/'}
                >
                  {link.label}
                </NavLink>
              )
            })}
            {!inApp && (
              <Link to="/app" className={styles.mobileApp}>
                <img className={styles.appLogo} src="/icon-192.png" alt="" width="28" height="28" decoding="async" aria-hidden="true" />
                <span>Get the Android app</span>
                <Download className={styles.appArrow} size={18} aria-hidden="true" />
              </Link>
            )}
            <Link to="/enquire" className={styles.mobileCta}>
              Enquire now <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <button className={styles.mobileThemeToggle} onClick={toggleTheme}>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
