// the channel that moved most between two readings, or -1 when nothing moved far enough to be a stick push
export function mostMoved(before, now, least = 0.5) {
  let best = -1
  let far = least
  now.forEach((v, i) => {
    const moved = Math.abs(v - (before[i] ?? 0))
    if (moved > far) { far = moved; best = i }
  })
  return best
}
