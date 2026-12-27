/**
 * Optimized versions of the photos in /public/images (made by scripts, see public/images/opt).
 * Each photo has a 480px and a 960px WebP, a few KB to ~70 KB instead of a 2 MB PNG.
 * Returns props for <img>: `src` (the 960px file) and `srcSet` so small screens fetch the 480px one.
 */
export function optimized(path) {
  const match = /^\/images\/(.+)\.(?:png|jpe?g)$/i.exec(path)
  if (!match) return { src: path }
  const base = `/images/opt/${match[1]}`
  return { src: `${base}-960.webp`, srcSet: `${base}-480.webp 480w, ${base}-960.webp 960w` }
}

/**
 * Cloudflare and browsers keep a picture for a week. Raise this number when lesson pictures or blog covers are made again
 * under the same name, so visitors get the new ones at once.
 */
export const PICTURES = '?v=3'

/**
 * The small copies of a lesson picture, photo or blog cover (made by scripts/small_pictures.py, in a folder `s` beside it).
 * `wide` is how many pixels wide the picture is shown on a computer. The browser takes the smallest file that looks sharp there;
 * on a phone it is told a little less than the full width, because a phone's screen is far finer than the eye can tell.
 */
export function small(src, wide = 440) {
  const match = /^(\/(?:academy(?:\/photos)?|blog-covers)\/)([^/]+)\.(webp|jpg)(\?v=\d+)?$/.exec(src ?? '')
  if (!match) return { src }
  const copy = (w) => `${match[1]}s/${match[2]}-${w}.webp${match[4] ?? ''}`
  if (wide <= 80) return { src: copy(160) }
  const cover = match[3] === 'jpg'
  const [large, size] = cover ? [copy(1200), 1200] : [src, match[1].includes('photos') ? 1200 : 900]
  return { src: large, srcSet: `${copy(480)} 480w, ${copy(720)} 720w, ${large} ${size}w`, sizes: `(max-width: 700px) 60vw, ${wide}px` }
}
