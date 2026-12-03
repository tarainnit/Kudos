import { useState } from 'react'
import { asNumber, cleanDecimal, defaultSimRows, fmt, simulate, steadySgpa } from '../lib/academic'

export default function CgpaSimulator({ profile }) {
  const [rows, setRows] = useState(() => defaultSimRows(profile))
  const [count, setCount] = useState(rows.length) // how many upcoming semesters to simulate; all by default
  const shown = rows.slice(0, count)
  const result = simulate(profile, shown)
  const target = asNumber(profile.targetCgpa)
  const gap = result.final === null ? null : result.final - target
  const matched = steadySgpa(profile, shown)
  const last = shown[shown.length - 1]

  const update = (index, change) => setRows((cur) => cur.map((row, i) => (i === index ? { ...row, ...change } : row)))
  const reset = () => { setRows(defaultSimRows(profile)); setCount(rows.length) }

  return <div className="stack">
    {rows.length > 1 && <label className="sim-count">Simulate
      <select className="select-sm" value={count} onChange={(e) => setCount(Number(e.target.value))}>
        {rows.map((_, i) => <option key={i} value={i + 1}>{i + 1 === rows.length ? `All ${rows.length} remaining semesters` : `Next ${i + 1} semester${i ? 's' : ''}`}</option>)}
      </select>
    </label>}

    <div className="sim-result">
      <span className="stat-label">Projected CGPA after semester {last?.semester}</span>
      <strong>{fmt(result.final)}</strong>
      {gap !== null && <small className={gap >= 0 ? 'ok' : 'warn'}>{gap >= 0 ? `${fmt(gap)} above` : `${fmt(-gap)} below`} your {fmt(target)} target</small>}
    </div>

    <div className="sim-rows">
      <div className="sim-row sim-head" aria-hidden="true"><span>Semester</span><span>SGPA</span><span /><span>Credits</span><span>CGPA after</span></div>
      {shown.map((row, index) => <div className="sim-row" key={row.semester}>
        <strong>Sem {row.semester}{index === 0 ? ' (now)' : ''}</strong>
        <input type="range" min="0" max="10" step="0.05" value={row.sgpa} aria-label={`SGPA for semester ${row.semester}`} onChange={(e) => update(index, { sgpa: Number(e.target.value) })} />
        <span className="sim-sgpa">{Number(row.sgpa).toFixed(2)}</span>
        <label className="sim-credits"><input className="input" inputMode="decimal" value={row.credits} aria-label={`Credits for semester ${row.semester}`} onChange={(e) => update(index, { credits: cleanDecimal(e.target.value) })} /></label>
        <span className="sim-after">CGPA {fmt(result.after[index])}</span>
      </div>)}
    </div>

    <div className="row-gap">
      {matched !== null && <button className="btn btn-quiet" onClick={() => setRows((cur) => cur.map((row, i) => (i < count ? { ...row, sgpa: matched } : row)))}>Set these to {matched.toFixed(2)} (reaches your target)</button>}
      <button className="btn-text" onClick={reset}>Reset</button>
    </div>
    <p className="fine">Starts from your current CGPA: "what if I carry on as I am". Nothing here is saved.</p>
  </div>
}
