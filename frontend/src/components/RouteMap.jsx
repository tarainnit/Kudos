import { useRef } from 'react'
import { useWidth } from '../lib/hooks'
import { fmt } from '../lib/academic'
import { Icon, Mascot } from './ui'

// The plan drawn as a road: where you are, a stop for each semester, and the target at the end.
// Wide screens climb left to right; narrow ones wind downwards so nothing has to be squeezed.
export default function RouteMap({ now, stops, target }) {
  const wrap = useRef(null)
  const w = useWidth(wrap)
  const wide = w >= 620
  const all = [{ name: 'Now', cgpa: now }, ...stops.map((s) => ({ name: `Sem ${s.semester}`, cgpa: s.cgpa }))]
  const last = all.length - 1
  const step = 56
  const H = wide ? 232 : step * last + 72
  const pts = all.map((_, i) => (wide
    ? [54 + ((w - 108) * i) / last, 158 - (78 * i) / last]
    : [i % 2 ? 72 : 28, 34 + step * i]))
  const d = pts.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`
    const [px, py] = pts[i - 1]
    return wide ? `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}` : `C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}`
  }).join('')

  return <div className={`road ${wide ? 'road-wide' : 'road-tall'}`} ref={wrap} style={{ height: H }}>
    {w > 0 && <>
      <svg width={w} height={H} aria-hidden="true"><path d={d} className="road-base" /><path d={d} className="road-line" /></svg>
      <ol>
        {all.map((stop, i) => <li key={stop.name} className={i === last ? 'goal' : i ? '' : 'start'} style={{ left: pts[i][0], top: pts[i][1] }}>
          <span className="road-dot">{i === 0 ? <Mascot kind="happy" size={wide ? 46 : 38} hop={false} alt="" /> : i === last ? <Icon name="flag" size={18} /> : null}</span>
          <span className="road-label" style={wide ? undefined : { left: 118 - pts[i][0], width: w - 118 }}>
            <span>{stop.name}</span><b>{fmt(i === last ? target : stop.cgpa)}</b>
          </span>
        </li>)}
      </ol>
    </>}
  </div>
}
