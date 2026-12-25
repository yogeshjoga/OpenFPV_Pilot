
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/globals.css'

// Vercel Web Analytics: cookie-free page views. Loaded in production only, and records nothing until it is
// switched on in the Vercel project settings.
if (import.meta.env.PROD) {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments) }
  const analytics = document.createElement('script')
  analytics.defer = true
  analytics.src = '/_vercel/insights/script.js'
  document.head.appendChild(analytics)
}

// A page left open during a release can ask for a file that no longer exists. Load the page again, once a minute at most.
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('egire-reloaded') || 0) < 60000) return
    sessionStorage.setItem('egire-reloaded', String(Date.now()))
  } catch { return }
  event.preventDefault()
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
