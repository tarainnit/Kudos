import { Icon, Mascot } from './ui'
import { fmt } from '../lib/academic'

// The hero's "journey ruler": a CGPA scale with the semesters already behind you,
// the mascot perched on where you are now, and a flag where you want to be.
export default function Ruler({ current, target, past }) {
  const lo = Math.floor(Math.min(current, ...past) - 0.3)
  const hi = 10
  const pct = (v) => `${Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100))}%`
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
  return (
    <div className="ruler" role="img" aria-label={`CGPA ${fmt(current)} on a scale from ${lo} to ${hi}. Target ${fmt(target)}.`}>
      <div className="ruler-track" />
      <div className="ruler-fill" style={{ width: pct(current) }} />
      {past.slice(0, -1).map((v, i) => (
        <span key={i} className="ruler-dot" style={{ left: pct(v) }} data-tip={`After semester ${i + 1}: ${fmt(v)}`} tabIndex={0} aria-label={`After semester ${i + 1}: ${fmt(v)}`} />
      ))}
      <div className="ruler-flag" style={{ left: pct(target) }}><Icon name="flag" size={16} /></div>
      <div className="ruler-now" style={{ left: pct(current) }}>
        <Mascot kind="happy" size={34} className="ruler-mascot" />
        <i />
      </div>
      {ticks.map((t) => <span key={t} className="ruler-tick" style={{ left: pct(t) }}>{t}</span>)}
    </div>
  )
}
