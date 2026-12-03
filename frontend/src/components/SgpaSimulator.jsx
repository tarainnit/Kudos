import { useState } from 'react'
import Link from './Link'
import { PAGES } from '../lib/nav'
import {
  calculateProfile, cleanDecimal, defaultSimMarks, fmt, performanceRatio, simulatedSubject, subjectAssessment,
} from '../lib/academic'

const SHORT = { cap: 'CAP', practical: 'Practical', midterm: 'Midterm', endterm: 'End-term' }

export default function SgpaSimulator({ profile }) {
  const subjects = profile.subjects || []
  const ratio = performanceRatio(subjects)
  const [marks, setMarks] = useState(() => subjects.map((subject) => defaultSimMarks(subject, ratio)))

  if (subjects.length === 0) {
    return <p className="muted">Add this semester's subjects on the <Link to={PAGES.subjects} className="btn-text">Subjects page</Link> to try out marks here.</p>
  }

  const simulated = subjects.map((subject, index) => simulatedSubject(subject, marks[index] || {}))
  const calc = calculateProfile({ ...profile, subjects: simulated })
  const allGraded = simulated.every((subject) => subjectAssessment(subject).complete)

  const setMark = (index, key, value, max) => {
    const clean = cleanDecimal(value)
    if (clean !== '' && Number(clean) > max) return
    setMarks((cur) => cur.map((item, i) => (i === index ? { ...item, [key]: clean } : item)))
  }

  return <div className="stack">
    <div className="sim-result">
      <span className="stat-label">Simulated SGPA this semester</span>
      <strong>{fmt(calc.currentSgpa)}</strong>
      <small className="muted">{allGraded ? `Your CGPA would be ${fmt(calc.projectedCgpa)} after this semester` : 'Fill in every mark to include all subjects'}</small>
    </div>

    <div className="sg-list">
      {subjects.map((subject, index) => {
        const summary = subjectAssessment(simulated[index])
        return <div className="sg-subject" key={index}>
          <div className="sg-name"><strong>{subject.name || 'Untitled subject'}</strong><small>{subject.credits || '?'} credits</small></div>
          <div className="sg-marks">
            {summary.fields.map((field) => {
              const real = subject.actual?.[field.key]
              if (real !== undefined && real !== '' && real !== null && Number.isFinite(Number(real))) {
                return <span className="sg-locked" key={field.key}><em>{SHORT[field.key]}</em> {real}/{field.max}</span>
              }
              return <label className="sg-input" key={field.key}><em>{SHORT[field.key]}</em>
                <input className="input" inputMode="decimal" aria-label={`${subject.name || 'Subject'} ${field.label}`} value={marks[index]?.[field.key] ?? ''} onChange={(e) => setMark(index, field.key, e.target.value, field.max)} />
                <span>/{field.max}</span></label>
            })}
          </div>
          <div className="sg-grade">{summary.complete ? <><strong>{summary.grade.grade}</strong><small>{summary.marks.toFixed(1)}</small></> : <span className="muted">—</span>}</div>
        </div>
      })}
    </div>

    <div className="row-gap"><button className="btn-text" onClick={() => setMarks(subjects.map((subject) => defaultSimMarks(subject, ratio)))}>Reset</button></div>
    <p className="fine">Marks you've already entered stay as they are. The rest start at {Math.round(ratio * 100)}% of the maximum, {ratio === 0.8 ? 'a placeholder until you enter some marks' : 'your average so far'}, and aren't saved.</p>
  </div>
}
