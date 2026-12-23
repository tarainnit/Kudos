import { useState } from 'react'
import Link from './Link'
import { Chip, GradeBadge, Mascot } from './ui'
import { PAGES } from '../lib/nav'
import { calculateProfile, cleanDecimal, defaultSimMarks, fmt, performanceRatio, simulatedSubject, subjectAssessment } from '../lib/academic'

const SHORT = { cap: 'CAP', practical: 'Practical', midterm: 'Midterm', endterm: 'End-term' }
const Num = ({ value }) => { const [whole, decimals] = fmt(value).split('.'); return <span className="bignum pred-num"><span className="i">{whole}</span><span className="d">.{decimals}</span></span> }

export default function SgpaSimulator({ profile }) {
  const subjects = profile.subjects || []
  const ratio = performanceRatio(subjects)
  const [marks, setMarks] = useState(() => subjects.map((subject) => defaultSimMarks(subject, ratio)))

  if (subjects.length === 0) {
    return <div className="empty empty-sm"><Mascot kind="sleepy" size={96} hop={false} alt="" />
      <p>Add this semester's subjects first, then come back to try out marks.</p>
      <Link to={PAGES.subjects} className="btn btn-primary btn-sm">Add subjects</Link></div>
  }

  const simulated = subjects.map((subject, index) => simulatedSubject(subject, marks[index] || {}))
  const calc = calculateProfile({ ...profile, subjects: simulated })
  const allGraded = simulated.every((subject) => subjectAssessment(subject).complete)
  const setMark = (index, key, value, max) => {
    const clean = cleanDecimal(value)
    if (clean !== '' && Number(clean) > max) return
    setMarks((cur) => cur.map((item, i) => (i === index ? { ...item, [key]: clean } : item)))
  }

  return <>
    <div className="pred-top">
      <div className="pred-result">
        <p className="hero-label">Simulated SGPA this semester</p>
        <Num value={calc.currentSgpa} />
        <p className="pred-gap">{allGraded ? <Chip tone="lav">CGPA would be {fmt(calc.projectedCgpa)}</Chip> : <Chip tone="amber">Fill in every mark to include all subjects</Chip>}</p>
      </div>
      <p className="muted pred-note">Marks you've already entered stay as they are. The rest start at {Math.round(ratio * 100)}% of the maximum, {ratio === 0.8 ? 'a placeholder until you enter some marks' : 'your average so far'}.</p>
    </div>

    <ul className="whatif">
      {subjects.map((subject, index) => {
        const summary = subjectAssessment(simulated[index])
        return <li key={index}>
          <div className="wi-name"><b>{subject.name || 'Untitled subject'}</b><small>{subject.credits || '?'} credits</small></div>
          <div className="wi-fields">
            {summary.fields.map((field) => {
              const real = subject.actual?.[field.key]
              if (real !== undefined && real !== '' && real !== null && Number.isFinite(Number(real))) {
                return <span className="locked" key={field.key}><em>{SHORT[field.key]}</em>{real}<small>/{field.max}</small></span>
              }
              return <label className="wi-in" key={field.key}><em>{SHORT[field.key]}</em>
                <input className="input" inputMode="decimal" aria-label={`${subject.name || 'Subject'} ${field.label}`} value={marks[index]?.[field.key] ?? ''} onChange={(e) => setMark(index, field.key, e.target.value, field.max)} />
                <small>/{field.max}</small></label>
            })}
          </div>
          <div className="wi-grade">{summary.complete ? <><GradeBadge grade={summary.grade.grade} /><small>{summary.marks.toFixed(1)}</small></> : <small>incomplete</small>}</div>
        </li>
      })}
    </ul>
    <button className="btn-text" onClick={() => setMarks(subjects.map((subject) => defaultSimMarks(subject, ratio)))}>Reset</button>
    <p className="fine">Nothing here is saved.</p>
  </>
}
