import { useMemo, useState } from 'react'
import mascot from '../assets/mascot/wink.png'
import { GRADE_BANDS, assessmentAims, calculateProfile, gradeForPoint, subjectAssessment } from '../lib/academic'

function Overview({ profile, setProfile, onNavigate }) {
  const [mode, setMode] = useState('actual')
  const calculated = useMemo(() => calculateProfile(profile), [profile])
  const subjects = useMemo(() => profile.subjects || [], [profile.subjects])
  const currentSummary = useMemo(() => {
    const completed = subjects.map((subject) => ({ subject, result: subjectAssessment(subject, mode) })).filter(({ result }) => result.complete)
    const credits = completed.reduce((sum, item) => sum + (Number(item.subject.credits) || 0), 0)
    const points = completed.reduce((sum, item) => sum + item.result.grade.max * (Number(item.subject.credits) || 0), 0)
    const sgpa = credits ? points / credits : null
    const totalCredits = calculated.previousCredits + credits
    return { credits, points, sgpa, cgpa: totalCredits ? (calculated.previousPoints + points) / totalCredits : null }
  }, [subjects, mode, calculated.previousCredits, calculated.previousPoints])
  const required = calculated.requiredSgpa
  const target = Number(profile.targetCgpa) || 0
  const suggestedGrade = required > 0 ? gradeForPoint(Math.min(10, required)) : null
  const overallValue = currentSummary.cgpa ?? calculated.cgpa
  const delta = currentSummary.sgpa !== null && calculated.cgpa !== null ? currentSummary.sgpa - calculated.cgpa : null
  const totalSemesters = Number(profile.courseDuration) * 2
  const currentSemester = Number(profile.semester) || 1
  const overallLabel = currentSummary.cgpa !== null ? 'PROJECTED WITH COMPLETED SUBJECTS' : calculated.cgpa !== null ? 'FROM COMPLETED SEMESTERS' : 'ADD YOUR PAST RESULTS'

  const updateAssessment = (index, key, value, max) => {
    if (value !== '' && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > max)) return
    setProfile((current) => ({
      ...current,
      subjects: current.subjects.map((subject, itemIndex) => itemIndex === index
        ? { ...subject, [mode]: { ...(subject[mode] || {}), [key]: value } }
        : subject),
    }))
  }

  const updateTarget = (index, grade) => setProfile((current) => ({
    ...current,
    subjects: current.subjects.map((subject, itemIndex) => itemIndex === index ? { ...subject, targetGrade: grade } : subject),
  }))

  const goalText = required > 10
    ? 'This semester alone cannot reach your overall goal. Your target can be spread across the remaining semesters.'
    : required <= 0
      ? 'Your completed academic history is already at or above this target.'
      : `Aim for approximately ${required.toFixed(2)} SGPA this semester to stay on track for your CGPA goal.`

  return <div className="workspace-page overview-page">
    <div className="page-intro dashboard-welcome">
      <div><div className="form-kicker">YOUR ACADEMIC SNAPSHOT</div><h1>Hey {profile.name || 'there'}, goal getter <span>✦</span></h1><p>Here's where you stand. Let's make your next move count.</p></div>
      <img src={mascot} alt="Kudos mascot" />
    </div>

    <section className="cgpa-hero-card">
      <div className="cgpa-card-copy">
        <span className="metric-label">YOUR OVERALL CGPA</span>
        <div className="big-cgpa">{overallValue === null ? '—' : overallValue.toFixed(2)}<span> / 10.00</span></div>
        <p>{overallLabel}</p>
        <div className="cgpa-progress"><span style={{ width: `${Math.max(0, Math.min(100, ((overallValue || 0) / 10) * 100))}%` }} /></div>
        <div className="progress-foot"><span>0</span><span>10 POINT SCALE</span><span>10</span></div>
      </div>
      <div className="cgpa-card-side"><div className="target-orbit">✦</div><span className="metric-label">YOUR TARGET CGPA</span><strong>{target.toFixed(2)}</strong><span className="target-caption">A goal worth working towards.</span><button onClick={() => onNavigate('academic')}>Edit goal ↗</button></div>
    </section>

    <div className="metric-grid">
      <article className="metric-card"><div className="metric-card-head"><span>CURRENT SEMESTER</span><span className="metric-icon lavender">◷</span></div><strong>Semester {currentSemester}</strong><small>of {totalSemesters} semesters</small><div className="mini-track"><span style={{ width: `${Math.min(100, currentSemester / totalSemesters * 100)}%` }} /></div><small>Graduating in {profile.graduationYear}</small></article>
      <article className="metric-card"><div className="metric-card-head"><span>SEMESTER CREDITS</span><span className="metric-icon pink">▤</span></div><strong>{calculated.currentCredits}</strong><small>Credits across {subjects.length} subjects</small><button className="card-link" onClick={() => onNavigate('subjects')}>Manage subjects ↗</button></article>
      <article className="metric-card"><div className="metric-card-head"><span>CHANGE THIS SEMESTER</span><span className="metric-icon gold">↗</span></div><strong>{delta === null ? '—' : `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}`}</strong><small>{delta === null ? 'Complete assessments to see how this semester compares with your previous CGPA.' : 'Current SGPA compared with your completed-history CGPA.'}</small></article>
    </div>

    <div className="dashboard-lower-grid">
      <section className="panel subjects-panel">
        <div className="panel-heading"><div><span className="form-kicker">YOUR ASSESSMENTS</span><h2>Subject planner</h2></div><button onClick={() => onNavigate('subjects')}>Manage subjects ↗</button></div>
        <p className="panel-intro">Track marks as they arrive. A subject receives a final grade only when all its assessment marks are entered.</p>
        <div className="mode-switch"><button className={mode === 'actual' ? 'selected' : ''} onClick={() => setMode('actual')}>Actual performance</button><button className={mode === 'simulated' ? 'selected' : ''} onClick={() => setMode('simulated')}>What-if simulator</button></div>
        {subjects.length === 0 && <div className="empty-state compact-empty"><strong>No subjects added yet.</strong><span>Add your current semester subjects to start tracking marks and planning grades.</span><button className="secondary-action" onClick={() => onNavigate('subjects')}>Add subjects</button></div>}
        {subjects.map((subject, index) => {
          const result = subjectAssessment(subject, mode)
          const targetGrade = subject.targetGrade || suggestedGrade?.grade || ''
          const aims = assessmentAims(subject, mode, targetGrade)
          const targetMinimum = GRADE_BANDS.find((band) => band.grade === targetGrade)?.min
          const remainingMaximum = result.fields.filter((field) => result.values[field.key] === '' || result.values[field.key] === null || result.values[field.key] === undefined).reduce((sum, field) => sum + field.weight, 0)
          const targetGap = targetMinimum === undefined ? 0 : Math.max(0, targetMinimum - result.marks)
          const targetIsImpossible = !result.complete && targetMinimum !== undefined && targetGap > remainingMaximum
          return <article className="planner-subject" key={`${subject.name}-${index}`}>
            <div className="planner-subject-head">
              <div><strong>{subject.name || `Subject ${index + 1}`}</strong><span>{subject.credits || '—'} credits · {subject.type === 'practical' ? 'Theory + practical' : 'Theory only'}</span></div>
              {result.complete ? <div className="grade-result"><b>{result.grade.grade}</b><small>{result.grade.max} GP</small></div> : <span className="planning-pill">{result.enteredCount ? 'IN PROGRESS' : 'PLANNING'}</span>}
            </div>
            <div className="subject-target-line"><span>Target grade</span><select value={subject.targetGrade || ''} onChange={(event) => updateTarget(index, event.target.value)}><option value="">{suggestedGrade ? `Suggested: ${suggestedGrade.grade}` : 'Choose target grade'}</option>{GRADE_BANDS.map((band) => <option key={band.grade} value={band.grade}>{band.grade} · {band.max} GP</option>)}</select><small>{subject.targetGrade ? `Aim for at least ${GRADE_BANDS.find((band) => band.grade === subject.targetGrade)?.min} marks` : suggestedGrade ? `Based on your ${required.toFixed(2)} SGPA semester goal` : 'Choose a target to see assessment marks'}</small></div>
            <div className="assessment-grid">{result.fields.map((field) => {
              const aim = aims.find((item) => item.key === field.key)
              const current = result.values[field.key] ?? ''
              return <label className="assessment-field" key={field.key}>
                <span>{field.label} <small>/ {field.max}</small></span>
                <input type="text" inputMode="decimal" autoComplete="off" value={current} onChange={(event) => updateAssessment(index, field.key, event.target.value, field.max)} aria-label={`${subject.name} ${field.label}`} />
                <em>{current !== '' ? 'Entered' : aim?.aim !== null && aim?.aim !== undefined ? `Aim ${aim.aim}/${field.max}` : 'Enter when ready'}</em>
              </label>
            })}</div>
            {targetIsImpossible && <div className="target-impossible-note">This target grade is no longer reachable with the marks remaining. The assessment aims show the maximum available marks.</div>}
            <div className="planner-subject-foot"><span>{result.complete ? `Total ${result.marks.toFixed(1)}/100 · ${result.grade.grade} grade` : `Marks entered: ${result.marks.toFixed(1)} weighted marks · ${result.enteredCount}/${result.fields.length} assessments`}</span><span>{mode === 'actual' ? 'Actual record' : 'Simulation only'}</span></div>
          </article>
        })}
        {subjects.length > 0 && <div className="panel-footer"><span>{mode === 'actual' ? 'Current SGPA · completed subjects only' : 'Simulated SGPA · completed subjects only'}</span><strong>{currentSummary.sgpa === null ? '—' : currentSummary.sgpa.toFixed(2)}</strong></div>}
      </section>
      <section className="panel predictor-panel">
        <div className="predictor-icon">✦</div><span className="form-kicker">YOUR NEXT MILESTONE</span><h2>Let's get to {target.toFixed(2)}.</h2><p>{goalText}</p>
        <div className="prediction-stat"><span>SEMESTER SGPA TARGET</span><strong>{required > 10 ? 'Above 10.00' : required <= 0 ? 'Already on track' : required.toFixed(2)}</strong></div>
        <div className="prediction-stat secondary-prediction-stat"><span>{mode === 'actual' ? 'PROJECTED CGPA' : 'SIMULATED CGPA'}</span><strong>{currentSummary.cgpa === null ? 'Add completed marks' : currentSummary.cgpa.toFixed(2)}</strong></div>
        <div className="prediction-note">Only completed subjects are included in SGPA and CGPA. Missing marks are not treated as zero. Simulator marks never replace actual marks.</div>
        <button className="predictor-button" onClick={() => onNavigate('academic')}>Review academic goals <span>→</span></button>
      </section>
    </div>
    <div className="dashboard-disclaimer">Kudos uses the college grading scale configured for this project. Verify final results against your official marksheet.</div>
  </div>
}

export default Overview
