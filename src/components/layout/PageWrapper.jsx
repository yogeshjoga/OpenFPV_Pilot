
import Navbar from './Navbar'
import Footer from './Footer'
import WhatsAppButton from '@components/common/WhatsAppButton'
import VoiceAgentWidget from '@components/common/VoiceAgentWidget'
import styles from './PageWrapper.module.css'

/**
 * PageWrapper — wraps all page content with Navbar and Footer.
 * Pass fullHeight=true for pages that need a full-viewport canvas.
 * presentation gives the whole screen to the page: no site navigation, footer or floating buttons (the page brings its own bar).
 */
export default function PageWrapper({ children, fullHeight = false, hideFooter = false, presentation = false }) {
  return (
    <div className={`${styles.wrapper} ${fullHeight ? styles.fullHeight : ''}`}>
      {!presentation && <Navbar />}
      <main className={`${styles.main} ${presentation ? styles.bare : ''}`} id="main-content">
        {children}
      </main>
      {!hideFooter && !presentation && <Footer />}
      {!presentation && <WhatsAppButton />}
      {!presentation && <VoiceAgentWidget />}
    </div>
  )
}
