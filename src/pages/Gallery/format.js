export const formatDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '')
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
export const albumPath = (folder, album) => `/gallery/${folder.slug}/${album.id}`
