import { useMemo } from 'react'
import mascot from '../assets/mascot/wink.png'
import Link from './Link'
import { PAGES } from '../lib/nav'
import { academicYearFor, calculateProfile, fmt, goalPlan, subjectAssessment } from '../lib/academic'

const sems = (n) => `${n} semester${n === 1 ? '' : 's'}`
function goalLine(plan) {
  if (plan.status === 'above') return 'You\'re already above it'
  if (plan.status === 'now') return `Needs ${fmt(plan.fastestSgpa)}+ SGPA this semester`
  if (plan.status === 'later') return `Fastest route: ${sems(plan.fastest)}`
  return 'Out of reach by graduation'
}

export default function Overview({ profile }) {
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const plan = useMemo(() => goalPlan(profile), [profile])
  const subjects = profile.subjects || []
  const rows = subjects.map((subject) => ({ subject, summary: subjectAssessment(subject) }))
  const graded = rows.filter((row) => row.summary.complete).length
  const target = Number(profile.targetCgpa) || 0
  const progress = calc.cgpa !== null && target > 0 ? Math.min(100, Math.round((calc.cgpa / target) * 100)) : null
  const firstName = (profile.name || '').trim().split(' ')[0]

  return <div className="stack-lg">
    <header className="page-head split">
      <div>
        <h1>{firstName ? `Hi, ${firstName}` : 'Overview'}</h1>
        <p>Semester {profile.semester} · {academicYearFor(profile)}</p>
      </div>
      <img className="head-mascot" src={mascot} alt="Kudos mascot" />
    </header>

    <section className="stats">
      <div className="stat stat-hero">
        <span className="stat-label">CGPA so far</span>
        <strong>{fmt(calc.cgpa)}</strong>
        {progress !== null ? <>
          <div className="meter" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
          <small>{progress}% of the way to your target</small>
        </> : <small>Add past semesters in Academic profile</small>}
      </div>
      <div className="stat stat-lilac">
        <span className="stat-label">This semester's SGPA</span>
        <strong>{fmt(calc.currentSgpa)}</strong>
        <small>{subjects.length ? `${graded} of ${subjects.length} subjects graded` : 'No subjects added yet'}</small>
      </div>
      <div className="stat stat-pink">
        <span className="stat-label">Target CGPA</span>
        <strong>{fmt(target)}</strong>
        <small>{goalLine(plan)} · <Link to={PAGES.planner}>Planner</Link></small>
      </div>
    </section>

    <section className="card">
      <div className="card-head"><h2>This semester</h2><Link to={PAGES.subjects} className="btn-text">{subjects.length ? 'Enter marks' : 'Add subjects'}</Link></div>
      {rows.length === 0 ? <p className="muted">No subjects yet. Add them to see your grades and SGPA here.</p> : <ul className="subject-list">
        {rows.map(({ subject, summary }, index) => <li key={index}>
          <div className="sl-main">
            <strong>{subject.name || 'Untitled subject'}</strong>
            <small>{subject.credits || '?'} credits{!summary.complete && ` · ${summary.enteredCount} of ${summary.fields.length} marks in`}</small>
            {!summary.complete && <div className="meter meter-soft" aria-hidden="true"><span style={{ width: `${(summary.enteredCount / summary.fields.length) * 100}%` }} /></div>}
          </div>
          {summary.complete ? <span className="grade-pill">{summary.grade.grade}</span> : <span className="muted">In progress</span>}
        </li>)}
      </ul>}
    </section>
  </div>
}
