import { useEffect, useRef, useState } from 'react'
import { ART } from '@config/academy'
import { mulberry32 } from '../hardware.js'
import { Choices, Lab, Plot, Readout, Slider } from '../parts.jsx'
import { polyline, scale, useClock } from '../labHelpers.js'
import { VTX_VIEWS } from '../lookViews.js'
import {
  FORMATS, FREE_INDIA, PICTURE_WIDTH, VTX_BANDS, brightness, carrier, channelMhz, cliLines, closestPair, freeZone, ghosts, groupVerdict, lineVolts, mwToDbm,
  reachAgainst, scenery, snowFor,
} from '../vtx.js'
import { GROUPS } from '../vtxGroups.js'
import { LookLab } from './LookLab.jsx'
import { StepBar } from './StepBar.jsx'
import { useSteps } from './useSteps.js'
import styles from '../DroneHardware.module.css'
import css from './Vtx.module.css'

// The video transmitter, after the goggles: the part itself, the analog signal, bands and channels, flying together and every setting.

// ---------------------------------------------------------------------------------------------------------------
// The small screen: the test picture with more or less snow
// ---------------------------------------------------------------------------------------------------------------

const W = 176
const H = 99
let clean = null
const cleanPicture = () => {
  if (!clean) clean = Array.from({ length: W * H }, (_, i) => scenery((i % W) / W, Math.floor(i / W) / H))
  return clean
}

function Screen({ name, alt, snow = 0, seed = 1, line }) {
  const ref = useRef(null)
  useEffect(() => {
    const pen = ref.current.getContext('2d')
    const picture = cleanPicture()
    const frame = pen.createImageData(W, H)
    const random = mulberry32(seed + 1)
    const dots = Math.min(1, snow * 1.25)
    for (let y = 0; y < H; y++) {
      const slip = snow > 0.35 && random() < snow * 0.5 ? Math.round((random() - 0.5) * snow * 26) : 0 // weak lines lose their start and slip sideways
      const lit = line !== undefined && Math.abs(y - line * H) < 1
      for (let x = 0; x < W; x++) {
        const from = picture[y * W + Math.min(W - 1, Math.max(0, x + slip))]
        const white = dots > 0 && random() < dots ? random() * 235 : null
        const i = (y * W + x) * 4
        for (let c = 0; c < 3; c++) {
          const seen = white === null ? from[c] : from[c] * (1 - dots) + white * dots
          frame.data[i + c] = lit ? 255 - (255 - seen) * 0.25 : seen
        }
        frame.data[i + 3] = 255
      }
    }
    pen.putImageData(frame, 0, 0)
  }, [snow, seed, line])
  return (
    <div className={css.screen}>
      <canvas ref={ref} width={W} height={H} role="img" aria-label={alt} />
      <span>{name}</span>
    </div>
  )
}

function Pick({ label, value, options, onChange }) {
  return (
    <label className={css.pick}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
    </label>
  )
}

const BAND_OPTIONS = VTX_BANDS.map((b) => ({ id: b.id, label: `${b.id} (${b.name})` }))
const CHANNEL_OPTIONS = Array.from({ length: 8 }, (_, i) => ({ id: i + 1, label: `${i + 1}` }))

// Band and channel of one device, side by side
function Tune({ name, at, onChange }) {
  return (
    <div className={css.tune} role="group" aria-label={name}>
      <b>{name}</b>
      <Pick label="Band" value={at.band} options={BAND_OPTIONS} onChange={(band) => onChange({ ...at, band })} />
      <Pick label="Channel" value={at.channel} options={CHANNEL_OPTIONS} onChange={(channel) => onChange({ ...at, channel: Number(channel) })} />
    </div>
  )
}

const mhzOf = (at) => channelMhz(at.band, at.channel)
const nameOf = (at) => `${at.band}${at.channel}`
const IN_INDIA = { inside: { value: 'free', tone: 'good' }, edge: { value: 'at the edge', tone: 'warn' }, outside: { value: 'not free', tone: 'bad' } }

// ---------------------------------------------------------------------------------------------------------------
// How a picture becomes a radio wave
// ---------------------------------------------------------------------------------------------------------------

const POINTS = 720
function AnalogLab() {
  const clock = useClock()
  const [format, setFormat] = useState('PAL')
  const [strength, setStrength] = useState(100)
  const [manual, setManual] = useState(null)
  const line = manual ?? (0.1 + clock.t * 0.05) % 1
  const f = FORMATS[format]
  const volts = Array.from({ length: POINTS }, (_, i) => lineVolts(i / (POINTS - 1), (u) => brightness(scenery(u, line))))
  const x = scale(0, POINTS - 1, 92, 584)
  const yv = scale(-0.3, 0.7, 150, 40)
  const yw = scale(-1, 1, 262, 206)
  const wave = carrier(volts)
  const snow = 1 - strength / 100
  return (
    <Lab
      title="The analog signal: a picture as a radio wave"
      clock={clock}
      idea={<>An analog camera cuts each picture into thin <b>lines</b>, one below the other. Along a line, brightness becomes <b>voltage</b>: black is low, white is high. A short dip, the <b>sync</b>, tells the goggles that a new line starts. This one voltage runs through the yellow <b>VID</b> wire. The VTX makes a 5.8 GHz radio wave and moves its frequency a little up and down with the voltage. The goggles do the same steps backwards. Nothing is stored or counted, so there is almost <b>no delay</b>.</>}
      figure={(
        <div className={styles.stackTight}>
          <div className={css.screens}>
            <Screen name="The camera sees" alt="Test picture: sky, sun, ground and an orange race gate, with one line marked" line={line} />
            <Screen name="The goggles show" alt={snow < 0.05 ? 'The same picture, clean' : 'The same picture with snow'} snow={snow} seed={Math.floor(clock.t * 12)} />
          </div>
          <svg viewBox="0 0 600 292" className={styles.svg} role="img" aria-label="The voltage along one picture line, and below it the radio wave whose frequency follows this voltage">
            <text x="14" y="22" fontSize="12" className={styles.labelStrong}>1. The marked line as a voltage in the VID wire</text>
            {[[0.7, 'white 0.7 V'], [0, 'black 0 V'], [-0.3, 'sync −0.3 V']].map(([v, t]) => (
              <g key={t}>
                <line x1="92" x2="584" y1={yv(v)} y2={yv(v)} className={styles.grid} />
                <text x="86" y={yv(v) + 4} textAnchor="end" fontSize="11" className={styles.label}>{t}</text>
              </g>
            ))}
            <polyline points={polyline(volts.map((v, i) => [x(i), yv(v)]))} className={styles.accentLine} style={{ strokeWidth: 2.2 }} />
            <text x="92" y="168" fontSize="11" className={styles.label}>start of the line</text>
            <text x="584" y="168" textAnchor="end" fontSize="11" className={styles.label}>one line lasts {f.lineUs} millionths of a second</text>
            <text x="14" y="194" fontSize="12" className={styles.labelStrong}>2. The radio wave: bright makes it quicker, dark makes it slower</text>
            <polyline points={polyline(wave.map((v, i) => [x(i), yw(v)]))} className={styles.warnLine} style={{ strokeWidth: 1.6 }} />
            <text x="584" y="282" textAnchor="end" fontSize="11" className={styles.label}>drawn far too slow: the real wave swings 5.8 billion times a second</text>
          </svg>
        </div>
      )}
      caption="The bright line in the left picture is the one drawn below. Move it over the sun or the gate and watch the voltage."
      controls={(
        <>
          <Slider label="Marked line, from top to bottom" value={Math.round(line * 100)} min={0} max={99} onChange={(v) => setManual(v / 100)} format={(v) => `${v} %`} />
          {manual !== null && <button type="button" className={styles.play} onClick={() => setManual(null)}>Let the line move again</button>}
          <Slider label="Signal that arrives" value={strength} min={0} max={100} onChange={setStrength} format={(v) => `${v} %`} />
          <Choices label="Picture format" value={format} onChange={setFormat} options={[{ id: 'PAL', label: 'PAL' }, { id: 'NTSC', label: 'NTSC' }]} />
          <Readout items={[{ label: 'Lines in a picture', value: `${f.lines}` }, { label: 'Pictures a second', value: `${f.frames}` }]} />
        </>
      )}
      notice={[
        <>Pull the signal down slowly. The picture gets <b>snow</b>, but it never stops. The snow warns you to turn back. A digital picture stays clean longer, then freezes.</>,
        <><b>PAL</b> has more lines, <b>NTSC</b> more pictures a second. Both fly well. Camera and flight controller must use the same one.</>,
      ]}
    />
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Bands and channels
// ---------------------------------------------------------------------------------------------------------------

const X_TICKS = [5650, 5700, 5750, 5800, 5850, 5900, 5950]
const xMhz = scale(5630, 5960, 52, 584)

function FreeZone({ top, bottom }) {
  return (
    <g>
      <rect x={xMhz(FREE_INDIA.from)} width={xMhz(FREE_INDIA.to) - xMhz(FREE_INDIA.from)} y={top} height={bottom - top} className={styles.shadeGood} />
      <text x={(xMhz(FREE_INDIA.from) + xMhz(FREE_INDIA.to)) / 2} y={top + 14} textAnchor="middle" fontSize="11" className={styles.labelStrong}>India: licence free, 25 mW</text>
    </g>
  )
}

function BandLab() {
  const clock = useClock()
  const [vtx, setVtx] = useState({ band: 'R', channel: 4 })
  const [goggles, setGoggles] = useState({ band: 'R', channel: 4 })
  const off = Math.abs(mhzOf(vtx) - mhzOf(goggles))
  const snow = snowFor(off)
  const zone = freeZone(mhzOf(vtx))
  const both = (at) => { setVtx(at); setGoggles(at) }
  const y = (i) => 62 + i * 44
  return (
    <Lab
      title="Bands and channels: 40 places on 5.8 GHz"
      clock={clock}
      idea={<>A <b>channel</b> is one exact frequency. A <b>band</b> is a set of eight channels. Different makers once chose different sets, and today most analog gear knows five of them: <b>A, B, E, F</b> and <b>R</b>. R is <b>Raceband</b>, made for flying together, with equal steps of 37 MHz. You name a channel by letter and number: R4 is 5769 MHz. The VTX and the goggles must be on the <b>same band and the same channel</b>.</>}
      figure={(
        <div className={styles.stackTight}>
          <svg viewBox="0 0 600 306" className={styles.svg} role="img" aria-label={`Five bands with eight channels each. The VTX sends on ${nameOf(vtx)}, ${mhzOf(vtx)} MHz. The goggles listen on ${nameOf(goggles)}, ${mhzOf(goggles)} MHz`}>
            <FreeZone top={20} bottom={264} />
            {X_TICKS.map((v) => (
              <g key={v}>
                <line x1={xMhz(v)} x2={xMhz(v)} y1="40" y2="264" className={styles.grid} />
                <text x={xMhz(v)} y="280" textAnchor="middle" fontSize="11" className={styles.label}>{v}</text>
              </g>
            ))}
            <text x="318" y="299" textAnchor="middle" fontSize="12" className={styles.label}>frequency (MHz)</text>
            <line x1={xMhz(mhzOf(vtx))} x2={xMhz(mhzOf(vtx))} y1="40" y2="264" className={styles.accentLine} style={{ strokeWidth: 2 }} />
            {VTX_BANDS.map((b, i) => (
              <g key={b.id}>
                <text x="20" y={y(i) + 5} fontSize="16" fontWeight="600" className={styles.labelStrong}>{b.id}</text>
                <line x1="40" x2="584" y1={y(i)} y2={y(i)} className={styles.axis} />
                {b.mhz.map((f, k) => {
                  const sends = vtx.band === b.id && vtx.channel === k + 1
                  const hears = goggles.band === b.id && goggles.channel === k + 1
                  return (
                    <g key={f} className={css.dot} data-now={sends || undefined} onClick={() => setVtx({ band: b.id, channel: k + 1 })}>
                      {hears && <circle cx={xMhz(f)} cy={y(i)} r="16" className={css.ring} />}
                      <circle cx={xMhz(f)} cy={y(i)} r="11.5" />
                      <text x={xMhz(f)} y={y(i) + 4.5} textAnchor="middle" fontSize="12">{k + 1}</text>
                    </g>
                  )
                })}
              </g>
            ))}
          </svg>
          <div className={css.one}><Screen name={`The goggles on ${nameOf(goggles)} show`} alt={snow < 0.05 ? 'A clean picture' : snow > 0.9 ? 'Only snow' : 'A picture with snow'} snow={snow} seed={Math.floor(clock.t * 12)} /></div>
        </div>
      )}
      caption="The filled dot is the channel of the VTX, the orange ring is the channel of the goggles. Press any dot to move the VTX there."
      controls={(
        <>
          <Tune name="VTX on the drone" at={vtx} onChange={setVtx} />
          <Tune name="Goggles" at={goggles} onChange={setGoggles} />
          <Readout items={[
            { label: 'VTX sends on', value: `${mhzOf(vtx)} MHz` },
            { label: 'Goggles are off by', value: `${off} MHz`, tone: off === 0 ? 'good' : snow < 0.6 ? 'warn' : 'bad' },
            { label: 'This channel in India', ...IN_INDIA[zone] },
          ]} />
        </>
      )}
      guide={[
        { do: 'Put both on R4', see: 'The same band and the same channel: a clean picture.', run: () => both({ band: 'R', channel: 4 }) },
        { do: 'Leave the VTX on R4, goggles on A6', see: 'A6 is 5765 MHz, only 4 MHz beside R4. The picture looks nearly right on the bench, so you do not notice. Far away it breaks up early. Always read the letter too.', run: () => { setVtx({ band: 'R', channel: 4 }); setGoggles({ band: 'A', channel: 6 }) } },
        { do: 'Now goggles on R5', see: 'One channel further is 37 MHz away. Only snow is left.', run: () => { setVtx({ band: 'R', channel: 4 }); setGoggles({ band: 'R', channel: 5 }) } },
        { do: 'Put both on R1', see: 'The picture is clean, but 5658 MHz is outside the licence-free range in India. Many VTXs still offer it, so you must know it.', run: () => both({ band: 'R', channel: 1 }) },
      ]}
      notice={[
        <>In India the 2018 rule for small radio devices, G.S.R. 1047(E), frees <b>5725 to 5875 MHz</b> with at most <b>25 mW</b>, antenna gain included. Rules change: look for the newest one before you fly, and in other countries read theirs.</>,
        <>The numbers in bands A and E do not rise from left to right. Never guess the frequency from the channel number. Look at the table.</>,
        <>A few old VTXs offer a sixth, lower band near 5.3 to 5.6 GHz. Leave it alone: other services work there.</>,
      ]}
    />
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Flying together
// ---------------------------------------------------------------------------------------------------------------

const VERDICT = { good: { value: 'works', tone: 'good' }, ghost: { value: 'ghost hits', tone: 'bad' }, overlap: { value: 'too close', tone: 'bad' } }

function ShareLab() {
  const [id, setId] = useState('near')
  const group = GROUPS.find((g) => g.id === id)
  const pilots = group.channels.map(([band, channel]) => ({ name: `${band}${channel}`, mhz: channelMhz(band, channel) })).sort((a, b) => a.mhz - b.mhz)
  const mhz = pilots.map((p) => p.mhz)
  const verdict = groupVerdict(mhz)
  const all = ghosts(mhz)
  const worst = all[0]
  const shown = [...new Map(all.map((g) => [g.at, g])).values()].filter((g) => g.at > 5632 && g.at < 5958)
  const hump = (f) => polyline(Array.from({ length: 41 }, (_, i) => { const d = (i / 40 - 0.5) * PICTURE_WIDTH; return [xMhz(f + d), 214 - 122 * Math.cos((Math.PI * d) / PICTURE_WIDTH) ** 2] }))
  const y = scale(0, 1, 214, 92)
  return (
    <Lab
      title="Flying together: gaps and ghosts"
      idea={<>One analog picture is not a thin line on the radio dial. It needs about <b>30 MHz</b> of room. So two pilots need channels at least that far apart. With three or more there is a second trap: two strong transmitters close together also make <b>ghosts</b>, false signals beside their own. A ghost sits as far from one VTX as the other VTX is on its other side. If it lands on the third pilot, that picture breaks. The full name is <b>intermodulation</b>, or IMD.</>}
      figure={(
        <Plot x={xMhz} y={y} height={264} left={52} xTicks={X_TICKS} xLabel="frequency (MHz)" label={`${group.label}: ${pilots.map((p) => `${p.name} at ${p.mhz} MHz`).join(', ')}`}>
          <FreeZone top={16} bottom={224} />
          {shown.map((g) => {
            const hit = g.off < 10
            return (
              <g key={g.at}>
                <line x1={xMhz(g.at)} x2={xMhz(g.at)} y1={hit ? 94 : 150} y2="214" className={hit ? styles.badLine : styles.mutedLine} strokeDasharray="5 5" />
                {hit && <text x={xMhz(g.at)} y="62" textAnchor="middle" fontSize="12" className={styles.labelStrong}>ghost of {pilots.filter((p) => g.from.includes(p.mhz)).map((p) => p.name).join(' and ')}</text>}
              </g>
            )
          })}
          {pilots.map((p) => {
            const crowded = pilots.some((q) => q !== p && Math.abs(q.mhz - p.mhz) < PICTURE_WIDTH) || all.some((g) => g.off < 10 && g.hits === p.mhz)
            return (
              <g key={p.name}>
                <polyline points={hump(p.mhz)} className={crowded ? styles.badLine : styles.accentLine} />
                <text x={xMhz(p.mhz)} y="84" textAnchor="middle" fontSize="13" fontWeight="600" className={styles.labelStrong}>{p.name}</text>
              </g>
            )
          })}
        </Plot>
      )}
      caption={group.says}
      controls={(
        <>
          <Choices label="Who is flying?" value={id} onChange={setId} options={GROUPS.map((g) => ({ id: g.id, label: g.label }))} />
          <Readout items={[
            { label: 'This group', ...VERDICT[verdict] },
            { label: 'Smallest gap', value: `${closestPair(mhz)} MHz`, tone: closestPair(mhz) < PICTURE_WIDTH ? 'bad' : 'good' },
            { label: 'Nearest ghost', value: worst ? `${worst.off} MHz off` : 'none', tone: !worst || worst.off >= 20 ? 'good' : worst.off >= 10 ? 'warn' : 'bad' },
          ]} />
        </>
      )}
      notice={[
        <>The dashed lines are the ghosts. In a good group they all fall between the pilots.</>,
        <>Ghosts grow quickly with power. When a group flies, everybody uses the lowest power that works, and keeps a few metres of distance.</>,
        <>Before you plug in a battery, <b>ask who is in the air</b> and on which channel. A VTX that starts on a used channel can blind the pilot who is flying.</>,
      ]}
    />
  )
}

// ---------------------------------------------------------------------------------------------------------------
// Every setting, one step after the other
// ---------------------------------------------------------------------------------------------------------------

const POWERS = [25, 200, 400, 800]
const TALKS = { smart: 'VTX (TBS SmartAudio)', tramp: 'VTX (IRC Tramp)' }
const LOW = {
  OFF: 'Full power from the first second. Hot on the bench, and strong next to other pilots.',
  ON: 'Low power each time the drone is disarmed. After a crash it goes low too, and the picture that helps you find it gets weak.',
  UNTIL_FIRST_ARM: 'Low power until you arm for the first time, then your chosen power. The best choice for most pilots.',
}
const VIDEO = { AUTO: 'Betaflight looks at the camera and follows it.', PAL: '625 lines, 25 pictures a second. The camera menu must say PAL too.', NTSC: '525 lines, 30 pictures a second. The camera menu must say NTSC too.' }

const STEPS = [
  { title: 'Put the antenna on', text: 'Screw or push the antenna on before any power. Without it, the energy has nowhere to go and the VTX can burn. Goggles and VTX need antennas that turn the same way: RHCP with RHCP, or LHCP with LHCP.' },
  { title: 'Join the control wire', text: 'Solder the thin white SA wire from the VTX to a free TX pad of the flight controller. Through it, Betaflight tells the VTX what to do. Without this wire you still have the small button on the VTX.' },
  { title: 'Tell Betaflight where it is', text: 'Open the Ports tab. Find the UART whose TX pad you used. Under Peripherals choose SmartAudio or Tramp: the box or manual of your VTX says which one it speaks. Then press Save and Reboot.' },
  { title: 'Load the VTX table', text: 'Open the Video Transmitter tab. The table tells Betaflight which bands, channels and power levels your VTX has. Get the file from the maker of your VTX, press Load from file, then Save. An empty table is the most common reason why nothing works.' },
  { title: 'Choose band, channel and power', text: 'Pick a free channel and the lowest power that gives a good picture. Try it on the screen here: change a value and read what happens.' },
  { title: 'Keep it cool before the flight', text: 'A VTX is cooled by the wind of the flight. On the bench there is no wind, so let it wait at low power. Pit mode is lower still: the VTX nearly stops sending, so you can check your drone while others fly.' },
  { title: 'Same picture format', text: 'Camera, flight controller and goggles must agree on PAL or NTSC. If not, the picture rolls, or the numbers on the screen are cut off.' },
  { title: 'Tune the goggles', text: 'Set the same band and the same channel in the goggles. Do it by hand. An automatic search can stop on a channel beside yours that only looks right.' },
  { title: 'Check it, then save your settings', text: 'Propellers off, a fan on the drone, antenna on. Walk 20 metres away: the picture must stay clean. Then keep the lines you see here. You can paste them into the CLI tab after an update.' },
]

const NUMBERED = STEPS.map((s, i) => ({ ...s, title: `${i + 1}. ${s.title}` }))

function Window({ name, children }) {
  return (
    <div className={css.window}>
      <p className={css.bar}>{name}</p>
      <div className={css.body}>{children}</div>
    </div>
  )
}

function SetupLab() {
  const steps = useSteps(STEPS.length, 6000)
  const [talk, setTalk] = useState('smart')
  const [vtx, setVtx] = useState({ band: 'R', channel: 4 })
  const [place, setPlace] = useState(1)
  const [low, setLow] = useState('UNTIL_FIRST_ARM')
  const [pit, setPit] = useState('off')
  const [video, setVideo] = useState('PAL')
  const [goggles, setGoggles] = useState({ band: 'R', channel: 1 })
  const mw = POWERS[place - 1]
  const zone = freeZone(mhzOf(vtx))
  const off = Math.abs(mhzOf(vtx) - mhzOf(goggles))
  const legal = zone !== 'outside' && mw <= FREE_INDIA.mw
  const screens = [
    <img key="antenna" className={css.photo} src={ART('hw_vtx_antenna')} alt="Video antenna with a gold SMA plug, a thin cable and a small MMCX plug" loading="lazy" />,
    <img key="wire" className={css.photo} src={ART('bd_analog')} alt="Camera, video transmitter and flight controller joined by thin wires. The white wire goes from SA to a TX pad" loading="lazy" />,
    <Window key="ports" name="Betaflight: Ports">
      <table className={css.table}>
        <thead><tr><th>Port</th><th>Serial Rx</th><th>Peripherals</th></tr></thead>
        <tbody>
          <tr><td>UART1</td><td>on</td><td>Disabled</td></tr>
          <tr data-now><td>UART2</td><td>off</td><td><Pick label="Choose here" value={talk} onChange={setTalk} options={Object.entries(TALKS).map(([k, label]) => ({ id: k, label }))} /></td></tr>
          <tr><td>UART3</td><td>off</td><td>GPS</td></tr>
        </tbody>
      </table>
      <p>{talk === 'smart' ? 'SmartAudio was made by TBS. Most analog VTXs speak it, and the pad is called SA.' : 'Tramp was made by ImmersionRC. The pad is often called TRAMP, DATA or T.'}</p>
    </Window>,
    <Window key="table" name="Betaflight: Video Transmitter, VTX table">
      <div className={css.wide}>
        <table className={css.table}>
          <thead><tr><th>Band</th>{CHANNEL_OPTIONS.map((c) => <th key={c.id}>{c.id}</th>)}</tr></thead>
          <tbody>{VTX_BANDS.map((b) => <tr key={b.id}><td>{b.id}</td>{b.mhz.map((f) => <td key={f} data-zone={freeZone(f)}>{f}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p>Power levels: {POWERS.map((p) => `${p} mW`).join(', ')}. Yours may differ. Green channels are in the licence-free range of India.</p>
    </Window>,
    <Window key="choose" name="Betaflight: Video Transmitter">
      <Tune name="Selected mode" at={vtx} onChange={setVtx} />
      <Pick label="Power" value={place} onChange={(v) => setPlace(Number(v))} options={POWERS.map((p, i) => ({ id: i + 1, label: `${p} mW (${mwToDbm(p)} dBm)` }))} />
      <Readout first={4} items={[
        { label: 'Sends on', value: `${mhzOf(vtx)} MHz` },
        { label: 'Reach against 25 mW', value: `${reachAgainst(mw).toFixed(1).replace('.0', '')}×` },
        { label: 'Heat', value: mw <= 25 ? 'low' : mw <= 200 ? 'warm' : 'hot', tone: mw <= 25 ? 'good' : mw <= 200 ? 'warn' : 'bad' },
        { label: 'Licence in India', value: legal ? 'not needed' : 'needed', tone: legal ? (zone === 'edge' ? 'warn' : 'good') : 'bad' },
      ]} />
      <p>{legal ? 'This works without a licence in India, if the antenna adds no gain on top.' : zone === 'outside' ? `${nameOf(vtx)} is outside 5725 to 5875 MHz.` : `${mw} mW is more than the 25 mW that are free.`} Four times the power is only twice as far.</p>
    </Window>,
    <Window key="low" name="Betaflight: Video Transmitter">
      <Pick label="Low power while disarmed" value={low} onChange={setLow} options={[{ id: 'OFF', label: 'Off' }, { id: 'ON', label: 'On' }, { id: 'UNTIL_FIRST_ARM', label: 'On until first arm' }]} />
      <p>{LOW[low]}</p>
      <Pick label="Pit mode switch (Modes tab: VTX PIT MODE)" value={pit} onChange={setPit} options={[{ id: 'off', label: 'Off: sends normally' }, { id: 'on', label: 'On: almost silent' }]} />
      <p>{pit === 'on' ? 'The picture reaches only a metre or two. Switch it off before you fly! Some older VTXs can enter pit mode only while they start.' : 'The VTX sends with the power you chose.'}</p>
    </Window>,
    <Window key="video" name="Betaflight: OSD, video format">
      <Pick label="Video format" value={video} onChange={setVideo} options={Object.keys(VIDEO).map((k) => ({ id: k, label: k === 'AUTO' ? 'Auto' : k }))} />
      <p>{VIDEO[video]}</p>
    </Window>,
    <Window key="goggles" name="Your goggles">
      <Tune name="Goggles" at={goggles} onChange={setGoggles} />
      <div className={css.one}><Screen name={`VTX on ${nameOf(vtx)}, goggles on ${nameOf(goggles)}`} alt={off === 0 ? 'A clean picture' : 'Snow'} snow={snowFor(off)} /></div>
      <p>{off === 0 ? 'Same band, same channel: a clean picture.' : `The VTX sends on ${nameOf(vtx)}. Set the goggles to ${nameOf(vtx)} too.`}</p>
    </Window>,
    <Window key="cli" name="Betaflight: CLI">
      <pre className={css.code}>{cliLines({ band: vtx.band, channel: vtx.channel, powerPlace: place, lowPower: low, video }).join('\n')}</pre>
      <p>Your choices as text. The numbers count places in the VTX table: band {VTX_BANDS.findIndex((b) => b.id === vtx.band) + 1} is {vtx.band}, power {place} is {mw} mW. So load the table first.</p>
    </Window>,
  ]
  return (
    <Lab
      title="Set up the VTX: every setting, step by step"
      idea={<>These nine steps take a new analog VTX from the box to a clean picture. Press a step to see its screen. The screens are for practice: <b>change any value</b> and see what it does. The last step writes your choices as lines for Betaflight.</>}
      figure={<div className={css.stage}>{screens[steps.step]}</div>}
      caption={`Step ${steps.step + 1} of ${STEPS.length}: ${STEPS[steps.step].title}.`}
      controls={<StepBar steps={steps} list={NUMBERED} play="Show me every step" again="Start again" />}
      notice={[
        <>Without the SA wire, use the button on the VTX. On most of them a short press moves the channel, a long press the band, a longer one the power. The lights show the number. Read the manual: every maker counts in its own way.</>,
        <>You can also change the channel in the goggles menu of Betaflight: throttle in the middle, yaw left, pitch forward, then Features and VTX.</>,
      ]}
    />
  )
}

// ---------------------------------------------------------------------------------------------------------------
// When the picture is bad
// ---------------------------------------------------------------------------------------------------------------

const FAULTS = [
  { title: 'Only snow', text: 'Is the antenna on? Are band and channel the same on both sides? Are the lights of the VTX on?', c: 'var(--color-error)' },
  { title: 'Black, but numbers show', text: 'The VTX works, the camera does not. Look at its plug, its 5V wire and the yellow VID wire.', c: 'var(--color-error)' },
  { title: 'The picture rolls', text: 'One side is on PAL, the other on NTSC. Set the camera and Betaflight to the same one.', c: 'var(--color-warning)' },
  { title: 'Thin lines when the motors spin', text: 'Electric noise from the ESC. Solder the capacitor on the battery pads and feed the camera from a clean 5V pad.', c: 'var(--color-warning)' },
  { title: 'Clean near, bad far', text: 'The goggles sit on a channel beside yours, an antenna plug is loose, or one antenna is RHCP and the other LHCP.', c: 'var(--color-warning)' },
  { title: 'Betaflight cannot change it', text: 'Check three things: SA wire on a TX pad, SmartAudio or Tramp on that same UART, and a loaded VTX table.', c: 'var(--color-accent-primary)' },
]

const Faults = () => (
  <div className={styles.side} data-lesson="When the video is bad: six faults">
    <h3 className={styles.labTitle}>When the video is bad: six faults</h3>
    <div className={styles.cards}>
      {FAULTS.map((f) => (
        <article key={f.title} className={styles.card} style={{ '--c': f.c }}>
          <h4>{f.title}</h4>
          <p>{f.text}</p>
        </article>
      ))}
    </div>
  </div>
)

const VtxLook = () => (
  <LookLab
    title="The VTX: where the video starts"
    idea={<>The <b>video transmitter</b>, or <b>VTX</b>, sits on the drone. It takes the picture of the camera from one thin wire and sends it out by radio on <b>5.8 GHz</b>. Your goggles listen on the same frequency.</>}
    ask="Look at the VTX"
    views={VTX_VIEWS}
    notice={['Antenna first, power second. Without an antenna the VTX can overheat and burn.', 'It gets hot. On the bench use a fan or low power, and keep each test short.']}
  />
)

export { AnalogLab, BandLab, Faults, SetupLab, ShareLab, VtxLook }
