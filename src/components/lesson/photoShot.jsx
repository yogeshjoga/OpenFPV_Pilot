import { PHOTOS } from '@data/photos'
import { Credit } from './Photo.jsx'

export const photoSrc = (id) => PHOTOS[id].src

// for the Pictures of a story
export const photoShot = (id, alt, note) => ({ src: PHOTOS[id].src, alt, note, fit: 'cover', credit: <Credit id={id} /> })
