import { useMemo, useState } from 'react'
import { Chip, Icon, Stepper } from './ui'
import SemesterChart from './SemesterChart'
import { calculateProfile, defaultSimRows, fmt, semesterHistory, simulate, steadySgpa } from '../lib/academic'

const Num = ({ value }) => { const [whole, decimals] = fmt(value).split('.'); return <span className="bignum pred-num"><span className="i">{whole}</span><span className="d">.{decimals}</span></span> }

export default function CgpaSimulator({ profile }) {
  const [rows, setRows] = useState(() => defaultSimRows(profile))
  const [count, setCount] = useState(rows.length) // how many upcoming semesters to simulate; all by default
  const shown = rows.slice(0, count)
  const result = simulate(profile, shown)
  const target = Number(profile.targetCgpa) || 0
  const gap = result.final === null ? null : result.final - target
  const matched = steadySgpa(profile, shown)
  const last = shown[shown.length - 1]
  const credits = Number(rows[0]?.credits) || 20
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const history = useMemo(() => semesterHistory(profile), [profile])

  const update = (index, change) => setRows((cur) => cur.map((row, i) => (i === index ? { ...row, ...change } : row)))
  const setCredits = (value) => setRows((cur) => cur.map((row) => ({ ...row, credits: String(value) })))
  const reset = () => { setRows(defaultSimRows(profile)); setCount(rows.length) }

  const chartRows = [
    ...history.map((h) => ({ sem: h.sem, state: 'done', sgpa: h.sgpa, cgpa: h.cgpa })),
    ...rows.map((row, k) => ({
      sem: row.semester, state: k === 0 ? 'current' : 'future',
      sgpa: k === 0 ? (calc.currentSgpa ?? Number(row.sgpa)) : undefined,
      psgpa: k > 0 && k < count ? Number(row.sgpa) : undefined,
      pcgpa: k < count ? result.after[k] : undefined,
    })),
  ]

  return <>
    <div className="whatif-top">
      <div className="pred-result">
        <p className="hero-label">CGPA after semester {last?.semester}</p>
        <Num value={result.final} />
        {gap !== null && <p className="pred-gap">{gap >= 0
          ? <Chip tone="green" icon="check">{fmt(gap)} above target</Chip>
          : <Chip tone="amber" icon="flag">{fmt(-gap)} short of {fmt(target)}</Chip>}</p>}
      </div>
      <figure className="pred-chart">
        <figcaption>Your CGPA as you move the sliders</figcaption>
        <SemesterChart rows={chartRows} target={target} show="cgpa" selected={null} compact />
      </figure>
    </div>

    <ul className="sliders">
      {shown.map((row, index) => <li key={row.semester}>
        <b>Sem {row.semester}</b>
        <input type="range" min="0" max="10" step="0.05" value={row.sgpa} style={{ '--p': `${Number(row.sgpa) * 10}%` }} aria-label={`SGPA for semester ${row.semester}`} onChange={(e) => update(index, { sgpa: Number(e.target.value) })} />
        <span className="slider-val">{Number(row.sgpa).toFixed(2)}</span>
        <span className="slider-after">CGPA <strong>{fmt(result.after[index])}</strong></span>
      </li>)}
    </ul>

    <div className="pred-controls">
      {rows.length > 1 && <label className="field"><span>Look ahead</span>
        <select className="input" value={count} onChange={(e) => setCount(Number(e.target.value))}>
          {rows.map((_, i) => <option key={i} value={i + 1}>{i + 1 === rows.length ? `All ${rows.length} left` : `${i + 1} sem${i ? 's' : ''}`}</option>)}
        </select></label>}
      <div className="field"><span>Credits a semester</span><Stepper label="credits per semester" value={credits} min={10} max={40} onChange={setCredits} /></div>
    </div>
    <div className="row-gap">
      {matched !== null && <button className="btn btn-soft" onClick={() => setRows((cur) => cur.map((row, i) => (i < count ? { ...row, sgpa: matched } : row)))}><Icon name="target" size={18} />Reach {fmt(target)} with {fmt(matched)} each</button>}
      <button className="btn-text" onClick={reset}>Reset</button>
      <span className="fine">Nothing here is saved.</span>
    </div>
  </>
}
