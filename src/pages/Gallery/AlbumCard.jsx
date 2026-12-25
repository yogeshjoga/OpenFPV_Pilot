import { Link } from 'react-router-dom'
import { albumPath, formatDate, plural } from './format.js'
import styles from './Gallery.module.css'

export default function AlbumCard({ folder, album }) {
  return (
    <Link to={albumPath(folder, album)} className={styles.albumCard}>
      <div className={styles.albumCover}>
        <img src={album.featured[0].thumb} alt="" loading="lazy" decoding="async" />
      </div>
      <div className={styles.albumMeta}>
        <span className={styles.albumTitle}>{album.title}</span>
        <span className={styles.albumCount}>{[formatDate(album.date), plural(album.images.length, 'photo')].filter(Boolean).join(', ')}</span>
      </div>
    </Link>
  )
}
