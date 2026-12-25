// Small checks for addresses and text that come from outside the code: the address bar, the browser's storage and the CRM.

// Any backslash, space or control character: browsers read "/\evil.com" and "/<tab>/evil.com" as another website
// eslint-disable-next-line no-control-regex
const ODD = /[\\\u0000-\u0020\u007f]/

/** The page to open after signing in. Anything that is not a plain address inside this site gives the fallback. */
export function safeNext(value, fallback) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || ODD.test(value)) return fallback
  try {
    const url = new URL(value, 'https://this-site.invalid')
    return url.origin === 'https://this-site.invalid' && !url.pathname.startsWith('//') ? value : fallback
  } catch {
    return fallback
  }
}

/** A normal web link (http or https), or an empty text for anything else, such as a javascript: link. */
export function safeWebUrl(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : ''
  } catch {
    return ''
  }
}

/** A YouTube video id (always 11 letters, digits, - or _), or an empty text. */
export const safeYoutubeId = (value) => (typeof value === 'string' && /^[\w-]{11}$/.test(value) ? value : '')

/** JSON that is safe inside a <script> tag: no text in it can close the tag. */
export const jsonForScript = (data) => JSON.stringify(data).replace(/</g, '\\u003c')
