import { PHOTOS } from '@data/photos'
import styles from './Photo.module.css'

// Real photos, free to reuse. Who took each one and its licence are in data/photos.js, and are shown with the photo.
export const photoSrc = (id) => PHOTOS[id].src

export function Credit({ id }) {
  const p = PHOTOS[id]
  // our own pictures have no page to link to
  if (!p.page) return <span className={styles.credit}>{p.model ? '3D model' : 'Photo'}: {p.by}</span>
  return <a className={styles.credit} href={p.page} target="_blank" rel="noreferrer">Photo: {p.by}, {p.licence}</a>
}

// for the Pictures of a story
export const photoShot = (id, alt, note) => ({ src: PHOTOS[id].src, alt, note, fit: 'cover', credit: <Credit id={id} /> })

export function Photo({ id, alt, shape = '4 / 3', at = 'center', children }) {
  return (
    <figure className={styles.photo}>
      <img src={PHOTOS[id].src} data-model={PHOTOS[id].model} alt={alt} loading="lazy" decoding="async" style={{ aspectRatio: shape, objectPosition: at }} />
      {children && <figcaption>{children}</figcaption>}
      <Credit id={id} />
    </figure>
  )
}
