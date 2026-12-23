import { useState } from 'react'
import Link from './Link'
import { Chip, GradeBadge, Mascot } from './ui'
import { PAGES } from '../lib/nav'
import { calculateProfile, cleanDecimal, defaultSimMarks, fmt, marksText, performanceRatio, simulatedSubject, subjectAssessment } from '../lib/academic'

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
        <p className="hero-label">SGPA this semester</p>
        <Num value={calc.currentSgpa} />
        <p className="pred-gap">{allGraded ? <Chip tone="lav">CGPA would be {fmt(calc.projectedCgpa)}</Chip> : <Chip tone="amber">Fill in every mark to include all subjects</Chip>}</p>
      </div>
      <p className="muted pred-note">Shaded marks are the ones you've entered. Change the rest to see what happens.</p>
    </div>

    <ul className="whatif">
      {subjects.map((subject, index) => {
        const summary = subjectAssessment(simulated[index])
        return <li key={index}>
          <div className="wi-name"><b>{subject.name || 'Untitled subject'} <span className="cr">({subject.credits || '?'})</span></b></div>
          <div className="wi-grade">{summary.complete ? <><small>{marksText(summary.marks)}/100, {summary.grade.max} GP</small><GradeBadge grade={summary.grade.grade} /></> : <small>incomplete</small>}</div>
          <div className="marks">
            {summary.fields.map((field) => {
              const real = subject.actual?.[field.key]
              const locked = real !== undefined && real !== '' && real !== null && Number.isFinite(Number(real))
              return <label className="mark" key={field.key}>
                <span>{SHORT[field.key]}<em>/{field.max}</em></span>
                <input className={`input${locked ? ' filled' : ''}`} inputMode="decimal" readOnly={locked} aria-label={`${subject.name || 'Subject'} ${field.label} out of ${field.max}${locked ? ', already entered' : ''}`}
                  value={locked ? real : marks[index]?.[field.key] ?? ''} onChange={(e) => setMark(index, field.key, e.target.value, field.max)} />
              </label>
            })}
          </div>
        </li>
      })}
    </ul>
    <div className="row-gap"><button className="btn-text" onClick={() => setMarks(subjects.map((subject) => defaultSimMarks(subject, ratio)))}>Reset</button><span className="fine">Nothing here is saved.</span></div>

  </>
}
