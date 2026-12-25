import styles from './HowItWorks.module.css'

// The four motors seen from above, nose up. The ring shows how hard each one works; a motor above the others is orange.
const PLACE = [[78, 32, 'Front right'], [32, 32, 'Front left'], [78, 78, 'Rear right'], [32, 78, 'Rear left']]
const R = 17
const AROUND = 2 * Math.PI * R

export default function Motors({ motors }) {
  const mean = motors.reduce((a, b) => a + b, 0) / 4
  return (
    <svg className={styles.motors} viewBox="0 0 110 110" role="img" aria-label={PLACE.map(([, , name], i) => `${name} ${Math.round(motors[i] * 100)} percent`).join(', ')}>
      <path d="M32 32 78 78M78 32 32 78" />
      <path d="M49 12h12l-6-8z" data-nose />
      {PLACE.map(([x, y, name], i) => (
        <g key={name} data-fast={motors[i] > mean + 0.012 || undefined}>
          <circle cx={x} cy={y} r={R} />
          <circle cx={x} cy={y} r={R} data-power strokeDasharray={`${motors[i] * AROUND} ${AROUND}`} transform={`rotate(-90 ${x} ${y})`} />
          <text x={x} y={y + 4}>{Math.round(motors[i] * 100)}</text>
        </g>
      ))}
    </svg>
  )
}
