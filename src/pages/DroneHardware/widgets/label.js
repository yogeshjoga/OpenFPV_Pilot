// A name in the scene. It keeps the same size on the screen however near or far the camera is, so it can always be read, and
// tags.js keeps it inside the picture and clear of the other names. label.write(text) changes what it says.
export function label(THREE, first, { color = '#f2f4f7' } = {}) {
  const FONT = '600 54px system-ui, sans-serif'
  const c = document.createElement('canvas')
  const g = c.getContext('2d')
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, sizeAttenuation: false, toneMapped: false, fog: false }))
  sprite.renderOrder = 10
  sprite.userData.tag = true
  let said = null
  sprite.write = (text) => {
    if (text === said) return
    said = text
    g.font = FONT
    c.width = Math.ceil(g.measureText(text).width) + 56
    c.height = 88
    g.fillStyle = 'rgba(14, 17, 22, 0.86)'
    g.beginPath()
    g.roundRect(2, 2, c.width - 4, 84, 20)
    g.fill()
    g.fillStyle = color
    g.font = FONT // changing the size of the canvas clears it
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, c.width / 2, 46)
    sprite.material.map?.dispose()
    sprite.material.map = new THREE.CanvasTexture(c)
    sprite.material.map.colorSpace = THREE.SRGBColorSpace
    sprite.userData.aspect = c.width / c.height
    sprite.scale.set(0.042 * sprite.userData.aspect, 0.042, 1)
  }
  sprite.write(first)
  return sprite
}
