// Keeps the names in a 3D scene readable: always the same size, never cut off by the edge of the picture and never one on top of another.
// A name is a sprite with userData.tag, placed straight in the scene. place() moves it for the picture only; restore() puts it back.
const MARGIN = 8 // pixels from the edge
const GAP = 4

export function makeTagKeeper(THREE, scene, camera) {
  const p = new THREE.Vector3()
  let homes = []
  return {
    // width and height of the picture in pixels; `foot` is kept free at the bottom for the hint
    place(width, height, foot = 26) {
      homes = []
      const tall = Math.min(30, Math.max(20, height * 0.062)) // pixels
      const boxes = []
      camera.updateMatrixWorld()
      for (const tag of scene.children) {
        if (!tag.userData.tag || !tag.visible) continue
        const s = (2 * tall) / height / camera.projectionMatrix.elements[5]
        tag.scale.set(s * tag.userData.aspect, s, 1)
        p.copy(tag.position).project(camera)
        if (p.z > 1) continue // behind the camera
        const half = (tall * tag.userData.aspect) / 2
        const inX = (v) => Math.min(width - MARGIN - half, Math.max(MARGIN + half, v))
        const inY = (v) => Math.min(height - foot - tall / 2, Math.max(MARGIN + tall / 2, v))
        const x0 = ((p.x + 1) / 2) * width
        const y0 = ((1 - p.y) / 2) * height
        const x = inX(x0)
        let y = inY(y0)
        for (let turn = 0; turn < 4; turn += 1) {
          const hit = boxes.find((b) => Math.abs(b.x - x) < b.half + half + GAP && Math.abs(b.y - y) < tall + GAP - 0.01)
          if (!hit) break
          const below = hit.y + tall + GAP
          const above = hit.y - tall - GAP
          y = (y >= hit.y && inY(below) === below) || inY(above) !== above ? below : above
        }
        boxes.push({ x, y, half })
        if (x === x0 && y === y0) continue
        homes.push([tag, tag.position.clone()])
        tag.position.set((x / width) * 2 - 1, 1 - (y / height) * 2, p.z).unproject(camera)
      }
    },
    restore() { for (const [tag, home] of homes) tag.position.copy(home) },
  }
}
