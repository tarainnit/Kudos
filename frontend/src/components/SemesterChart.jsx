import { useRef, useState } from 'react'
import { useWidth } from '../lib/hooks'
import { fmt } from '../lib/academic'

/* rows: [{ sem, state: 'done'|'current'|'future', sgpa, cgpa, psgpa, pcgpa }]
   done: sgpa + cgpa are results.  current: sgpa is provisional.  future: psgpa/pcgpa are projections.
   Two series on ONE axis: SGPA (purple) and CGPA (pink). The target is a dashed reference line. */
export default function SemesterChart({ rows, target, show = 'both', selected, onSelect }) {
  const wrap = useRef(null)
  const w = useWidth(wrap)
  const [hover, setHover] = useState(null)
  const small = w < 520
  const H = small ? 250 : 300
  const m = { l: small ? 30 : 38, r: small ? 54 : 78, t: 20, b: 34 }
  const iw = Math.max(10, w - m.l - m.r)
  const ih = H - m.t - m.b
  const bw = iw / rows.length
  const vals = rows.flatMap((r) => [r.sgpa, r.cgpa, r.psgpa, r.pcgpa]).filter(Number.isFinite).concat(target)
  const lo = Math.max(0, Math.floor(Math.min(...vals) - 0.3))
  const hi = 10
  const y = (v) => m.t + ih * (1 - (v - lo) / (hi - lo))
  const x = (i) => m.l + bw * (i + 0.5)
  const ticks = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
  const path = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')

  const done = rows.map((r, i) => ({ r, i })).filter(({ r }) => r.state === 'done')
  const cur = rows.map((r, i) => ({ r, i })).find(({ r }) => r.state === 'current')
  const lastDone = done[done.length - 1]
  const showS = show !== 'cgpa'
  const showC = show !== 'sgpa'

  const sgSolid = done.map(({ r, i }) => [x(i), y(r.sgpa)])
  const sgDash = lastDone && cur && Number.isFinite(cur.r.sgpa) ? [[x(lastDone.i), y(lastDone.r.sgpa)], [x(cur.i), y(cur.r.sgpa)]] : null
  const cgSolid = done.map(({ r, i }) => [x(i), y(r.cgpa)])
  const projPts = []
  if (lastDone) projPts.push([x(lastDone.i), y(lastDone.r.cgpa)])
  rows.forEach((r, i) => { if (r.state !== 'done' && Number.isFinite(r.pcgpa)) projPts.push([x(i), y(r.pcgpa)]) })
  const psgPts = []
  const psgStart = cur && Number.isFinite(cur.r.sgpa) ? { i: cur.i, v: cur.r.sgpa } : lastDone ? { i: lastDone.i, v: lastDone.r.sgpa } : null
  if (psgStart) psgPts.push([x(psgStart.i), y(psgStart.v)])
  rows.forEach((r, i) => { if (r.state === 'future' && Number.isFinite(r.psgpa)) psgPts.push([x(i), y(r.psgpa)]) })

  const onMove = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    const i = Math.min(rows.length - 1, Math.max(0, Math.floor((e.clientX - box.left - m.l) / bw)))
    setHover(i)
  }
  const h = hover !== null ? rows[hover] : null
  const tipLeft = hover !== null ? (x(hover) > w * 0.62 ? x(hover) - 196 : x(hover) + 16) : 0

  return (
    <div className="chart" ref={wrap}>
      <div className="legend" aria-hidden="true">
        {showS && <span><i className="key key-s" />SGPA</span>}
        {showC && <span><i className="key key-c" />CGPA</span>}
        {showC && projPts.length > 1 && <span><i className="key key-cp" />Projected CGPA</span>}
        <span><i className="key key-t" />Target</span>
      </div>
      {w > 0 && (
        <div className="chart-box" style={{ height: H }}>
          <svg width={w} height={H} role="img" aria-label={`Semester performance chart. Target CGPA ${fmt(target)}.`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} className="grid" />
                <text x={m.l - 10} y={y(t) + 4} textAnchor="end" className="axis">{t}</text>
              </g>
            ))}
            {selected !== null && selected !== undefined && <rect x={m.l + bw * selected + 3} y={m.t - 6} width={bw - 6} height={ih + 6} rx="10" className="sel-band" />}
            {rows.map((r, i) => (
              <text key={r.sem} x={x(i)} y={H - 10} textAnchor="middle" className={`axis xlab${r.state === 'current' ? ' now' : ''}`}>{small ? r.sem : `Sem ${r.sem}`}</text>
            ))}
            <line x1={m.l} x2={m.l + iw} y1={y(target)} y2={y(target)} className="ref" />
            <text x={m.l + iw + 10} y={y(target) - 1} className="ref-name">Target</text>
            <text x={m.l + iw + 10} y={y(target) + 14} className="ref-val">{fmt(target)}</text>

            {showC && projPts.length > 1 && <path d={path(projPts)} className="ln proj" stroke="var(--c-cgpa)" />}
            {showS && psgPts.length > 1 && <path d={path(psgPts)} className="ln proj" stroke="var(--c-sgpa)" />}
            {showS && sgDash && <path d={path(sgDash)} className="ln proj" stroke="var(--c-sgpa)" />}
            {showS && sgSolid.length > 1 && <path d={path(sgSolid)} className="ln" stroke="var(--c-sgpa)" />}
            {showC && cgSolid.length > 1 && <path d={path(cgSolid)} className="ln" stroke="var(--c-cgpa)" />}

            {showC && rows.map((r, i) => r.state !== 'done' && Number.isFinite(r.pcgpa) && (
              <g key={`pc${i}`}><circle cx={x(i)} cy={y(r.pcgpa)} r="6" className="ring-s" /><circle cx={x(i)} cy={y(r.pcgpa)} r="4" className="dot-hollow" stroke="var(--c-cgpa)" /></g>
            ))}
            {showS && rows.map((r, i) => r.state === 'future' && Number.isFinite(r.psgpa) && (
              <g key={`ps${i}`}><circle cx={x(i)} cy={y(r.psgpa)} r="6" className="ring-s" /><circle cx={x(i)} cy={y(r.psgpa)} r="4" className="dot-hollow" stroke="var(--c-sgpa)" /></g>
            ))}
            {showS && cur && Number.isFinite(cur.r.sgpa) && (
              <g><circle cx={x(cur.i)} cy={y(cur.r.sgpa)} r="6.5" className="ring-s" /><circle cx={x(cur.i)} cy={y(cur.r.sgpa)} r="4.5" className="dot-hollow" stroke="var(--c-sgpa)" strokeWidth="2.2" /></g>
            )}
            {showC && done.map(({ r, i }) => (
              <g key={`c${i}`}><circle cx={x(i)} cy={y(r.cgpa)} r="6.5" className="ring-s" /><circle cx={x(i)} cy={y(r.cgpa)} r="4.5" fill="var(--c-cgpa)" /></g>
            ))}
            {showS && done.map(({ r, i }) => (
              <g key={`s${i}`}><circle cx={x(i)} cy={y(r.sgpa)} r="6.5" className="ring-s" /><circle cx={x(i)} cy={y(r.sgpa)} r="4.5" fill="var(--c-sgpa)" /></g>
            ))}

            {showC && lastDone && <text x={x(lastDone.i)} y={y(lastDone.r.cgpa) + 22} textAnchor="middle" className="val">{fmt(lastDone.r.cgpa)}</text>}
            {showS && cur && Number.isFinite(cur.r.sgpa) && <text x={x(cur.i)} y={y(cur.r.sgpa) - 14} textAnchor="middle" className="val">{small ? fmt(cur.r.sgpa) : `${fmt(cur.r.sgpa)} so far`}</text>}

            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={m.t - 6} y2={m.t + ih} className="cross" />}
            {rows.map((r, i) => (
              <rect key={`hit${i}`} x={m.l + bw * i} y={m.t - 6} width={bw} height={ih + 6} fill="transparent" tabIndex={0} role="button" className="hit"
                aria-label={`Semester ${r.sem}: ${Number.isFinite(r.sgpa ?? r.psgpa) ? `SGPA ${fmt(r.sgpa ?? r.psgpa)}` : 'no SGPA yet'}${Number.isFinite(r.cgpa ?? r.pcgpa) ? `, CGPA ${fmt(r.cgpa ?? r.pcgpa)}` : ''}`}
                onFocus={() => setHover(i)} onBlur={() => setHover(null)} onClick={() => onSelect?.(i)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect?.(i) } }} />
            ))}
          </svg>
          {h && (
            <div className="tip" style={{ left: tipLeft, top: m.t }} role="status">
              <b>Semester {h.sem}{h.state === 'current' ? ' (in progress)' : h.state === 'future' ? ' (projected)' : ''}</b>
              {Number.isFinite(h.sgpa ?? h.psgpa) && showS && <p><i className="key key-s" /><strong>{fmt(h.sgpa ?? h.psgpa)}</strong><span>{h.state === 'done' ? 'SGPA' : h.state === 'current' ? 'SGPA so far' : 'SGPA'}</span></p>}
              {Number.isFinite(h.cgpa ?? h.pcgpa) && showC && <p><i className={`key ${h.state === 'done' ? 'key-c' : 'key-cp'}`} /><strong>{fmt(h.cgpa ?? h.pcgpa)}</strong><span>{h.state === 'done' ? 'CGPA' : 'Projected CGPA'}</span></p>}
              {!Number.isFinite(h.sgpa ?? h.psgpa) && !Number.isFinite(h.cgpa ?? h.pcgpa) && <p><span>Nothing recorded yet</span></p>}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function ChartTable({ rows, target }) {
  return (
    <table className="data-table">
      <caption className="sr">Semester results. Target CGPA {fmt(target)}.</caption>
      <thead><tr><th scope="col">Semester</th><th scope="col">SGPA</th><th scope="col">CGPA</th><th scope="col">Status</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.sem}>
            <th scope="row">Semester {r.sem}</th>
            <td>{fmt(r.sgpa ?? r.psgpa)}</td>
            <td>{fmt(r.cgpa ?? r.pcgpa)}</td>
            <td>{r.state === 'done' ? 'Completed' : r.state === 'current' ? 'In progress' : 'Projected'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
