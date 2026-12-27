// The words and rules of the workshop invitation shown once in the Academy. No React here, so the rules can be tested on their own.

export const INVITE_KEY = 'egire-invite-microduck' // the first name of the duck; change the end of it to show a new invitation to everybody again
export const NAME = 'EGIRE Desi Duck'
export const INTEREST = `${NAME} workshop (AI robot duck)`

// "Hello" in the languages of India: the duck says one after the other
export const HELLOS = [
  { lang: 'te', text: 'నమస్కారం', name: 'Telugu' },
  { lang: 'hi', text: 'नमस्ते', name: 'Hindi' },
  { lang: 'ta', text: 'வணக்கம்', name: 'Tamil' },
  { lang: 'kn', text: 'ನಮಸ್ಕಾರ', name: 'Kannada' },
  { lang: 'ml', text: 'നമസ്കാരം', name: 'Malayalam' },
  { lang: 'bn', text: 'নমস্কার', name: 'Bengali' },
  { lang: 'mr', text: 'नमस्कार', name: 'Marathi' },
  { lang: 'gu', text: 'નમસ્તે', name: 'Gujarati' },
  { lang: 'pa', text: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', name: 'Punjabi' },
  { lang: 'or', text: 'ନମସ୍କାର', name: 'Odia' },
  { lang: 'ur', text: 'آداب', name: 'Urdu' },
]

// The 22 languages of the Eighth Schedule of the Constitution of India, and English
export const LANGUAGES = [
  'Assamese', 'Bengali', 'Bodo', 'Dogri', 'English', 'Gujarati', 'Hindi', 'Kannada', 'Kashmiri', 'Konkani', 'Maithili', 'Malayalam', 'Manipuri',
  'Marathi', 'Nepali', 'Odia', 'Punjabi', 'Sanskrit', 'Santali', 'Sindhi', 'Tamil', 'Telugu', 'Urdu',
]

// who is asking -> the kind of enquiry the CRM knows
export const WHO = [
  { id: 'student', label: 'Student or parent', kind: 'student' },
  { id: 'college', label: 'School or college', kind: 'college' },
  { id: 'working', label: 'Working professional', kind: 'general' },
]

export const EMPTY = { name: '', phone: '', email: '', who: 'student', organisation: '', language: '', website: '' }

/** Shown to a visitor who is not signed in and has not answered or closed it before. */
export const shouldInvite = (status, answer) => status === 'out' && !answer

/** The first thing that is missing, in words for the visitor, or '' when the form can be sent. */
export function problemWith(form, consent) {
  const phone = form.phone.trim()
  const email = form.email.trim()
  const digits = phone.replace(/\D/g, '')
  if (!form.name.trim()) return 'Please enter your name.'
  if (!phone && !email) return 'Please give a phone number or an email so we can reach you.'
  if (phone && (digits.length < 7 || digits.length > 15)) return 'Please enter a valid phone number.'
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return 'Please enter a valid email address.'
  if (form.who === 'college' && !form.organisation.trim()) return 'Please enter your school or college.'
  if (!consent) return 'Please agree to be contacted about this workshop.'
  return ''
}

/** What goes to the CRM: the same shape as the Enquire page sends. */
export function enquiryFrom(form, path) {
  const who = WHO.find((w) => w.id === form.who) ?? WHO[0]
  return {
    kind: who.kind,
    full_name: form.name.trim(),
    phone: form.phone.trim(),
    email: form.email.trim(),
    organisation: who.id === 'college' ? form.organisation.trim() : '',
    interest: INTEREST,
    message: [`I am: ${who.label}`, form.language && `Language the duck should talk: ${form.language}`].filter(Boolean).join('\n'),
    consent: true,
    source_page: `${path} (workshop popup)`.slice(0, 200),
    website: form.website, // honeypot: left empty by real visitors
  }
}

const store = () => { try { return globalThis.localStorage ?? null } catch { return null } }
/** 'yes' (details sent), 'no' (not interested) or '' */
export function readAnswer(s = store()) { try { return s?.getItem(INVITE_KEY) || '' } catch { return '' } }
export function saveAnswer(answer, s = store()) { try { s?.setItem(INVITE_KEY, answer) } catch { /* private window: it can appear again on the next visit */ } }
