import { PHOTOS } from '@data/photos'
import { small } from '@lib/img'
import styles from './Photo.module.css'

// Real photos, free to reuse. Who took each one and its licence are in data/photos.js, and are shown with the photo.

export function Credit({ id, file }) {
  const p = file ?? PHOTOS[id]
  // our own pictures have no page to link to
  if (!p.page) return <span className={styles.credit}>{p.model ? '3D model' : 'Photo'}: {p.by}</span>
  return <a className={styles.credit} href={p.page} target="_blank" rel="noreferrer">Photo: {p.by}, {p.licence}</a>
}

export function Photo({ id, alt, shape = '4 / 3', at = 'center', children }) {
  return (
    <figure className={styles.photo}>
      <img {...small(PHOTOS[id].src, 640)} data-model={PHOTOS[id].model} alt={alt} loading="lazy" decoding="async" style={{ aspectRatio: shape, objectPosition: at }} />
      {children && <figcaption>{children}</figcaption>}
      <Credit id={id} />
    </figure>
  )
}
