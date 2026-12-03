import { useMemo, useState } from 'react'
import sleepy from '../assets/mascot/sleepy.png'
import SubjectFields from './SubjectFields'
import {
  GRADE_BANDS, assessmentAims, calculateProfile, cleanDecimal, finishSemester, fmt, gradeForPoint, makeBlankSubject, semesterSummary, subjectAssessment,
} from '../lib/academic'

export default function SubjectsPage({ profile, setProfile }) {
  const subjects = profile.subjects || []
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const [editing, setEditing] = useState(null)
  const [confirming, setConfirming] = useState(false)
  const [notice, setNotice] = useState('')
  const info = semesterSummary(profile)
  const needed = calc.requiredSgpa
  const suggested = needed !== null && needed > 0 ? gradeForPoint(Math.min(10, needed)) : null

  const patch = (index, change) => setProfile((cur) => ({ ...cur, subjects: cur.subjects.map((s, i) => (i === index ? { ...s, ...change } : s)) }))
  const setMark = (index, key, value, max) => {
    const clean = cleanDecimal(value)
    if (clean !== '' && Number(clean) > max) return
    setProfile((cur) => ({ ...cur, subjects: cur.subjects.map((s, i) => (i === index ? { ...s, actual: { ...s.actual, [key]: clean } } : s)) }))
  }
  const add = () => { setProfile((cur) => ({ ...cur, subjects: [makeBlankSubject(), ...cur.subjects] })); setEditing(0) }
  const finish = () => {
    const next = finishSemester(profile)
    if (!next) return
    setProfile(next); setConfirming(false); setEditing(null)
    setNotice(`Semester ${info.semester} saved with an SGPA of ${info.sgpa.toFixed(2)}. You're now in semester ${info.semester + 1}.`)
  }
  const remove = (index) => { setProfile((cur) => ({ ...cur, subjects: cur.subjects.filter((_, i) => i !== index) })); setEditing(null) }

  return <div className="stack-lg">
    <header className="page-head split">
      <div><h1>Subjects</h1><p>Enter marks as you get them. A grade appears once every component is in.</p></div>
      <button className="btn btn-primary" onClick={add}>Add subject</button>
    </header>

    {notice && <p className="ok notice" role="status">{notice}</p>}

    {subjects.length === 0 && <div className="card empty-card"><img src={sleepy} alt="" /><p className="muted">No subjects yet. Add this semester's subjects to start.</p></div>}

    {subjects.map((subject, index) => {
      const summary = subjectAssessment(subject)
      const targetGrade = subject.targetGrade || suggested?.grade || ''
      const { aims, reachable, band } = assessmentAims(subject, targetGrade)
      const open = editing === index
      return <article className="card subject" key={index}>
        <div className="subject-top">
          <div>
            <h2>{subject.name || 'Untitled subject'}</h2>
            <small>{subject.credits || '?'} credits · {subject.type === 'practical' ? 'Theory + practical' : 'Theory only'}</small>
          </div>
          {summary.complete
            ? <div className="grade-badge"><strong>{summary.grade.grade}</strong><small>{summary.marks.toFixed(1)} / 100</small></div>
            : <span className="muted">{summary.enteredCount} of {summary.fields.length} in</span>}
        </div>

        <div className="marks">
          {summary.fields.map((field) => <label className="field" key={field.key}>
            <span className="label">{field.label} <em>/ {field.max}</em></span>
            <input className="input" inputMode="decimal" value={subject.actual?.[field.key] ?? ''} onChange={(e) => setMark(index, field.key, e.target.value, field.max)} />
            {!summary.complete && band && aims[field.key] !== undefined && summary.missing.some((m) => m.key === field.key) && <small className="aim">aim for {aims[field.key]}+</small>}
          </label>)}
        </div>

        {!summary.complete && <div className="aim-row">
          <label>Aiming for
            <select className="select-sm" value={subject.targetGrade} onChange={(e) => patch(index, { targetGrade: e.target.value })}>
              <option value="">{suggested ? `${suggested.grade} (suggested)` : 'Choose a grade'}</option>
              {GRADE_BANDS.filter((b) => b.grade !== 'F').map((b) => <option key={b.grade} value={b.grade}>{b.grade}</option>)}
            </select>
          </label>
          {band && <small className={reachable ? 'muted' : 'warn'}>{reachable ? `${band.grade} needs ${band.min}+ marks in total` : `${band.grade} isn't reachable any more with the marks left`}</small>}
        </div>}

        <div className="subject-actions">
          <button className="btn-text" onClick={() => setEditing(open ? null : index)}>{open ? 'Done' : 'Edit subject'}</button>
        </div>
        {open && <div className="subject-edit">
          <SubjectFields subject={subject} onChange={(change) => patch(index, change)} />
          <button className="btn-text danger" onClick={() => remove(index)}>Remove this subject</button>
        </div>}
      </article>
    })}

    {subjects.length > 0 && <section className="card finish">
      <div className="finish-top">
        <div><span className="stat-label">SGPA from graded subjects</span><strong>{fmt(calc.currentSgpa)}</strong></div>
        {info.ready && !info.isLast && !confirming && <button className="btn btn-primary" onClick={() => setConfirming(true)}>Finish semester {info.semester}</button>}
      </div>
      {!info.ready && <p className="fine">Once every subject has all its marks in, you can finish the semester here and Kudos will move you on to the next one.</p>}
      {info.ready && info.isLast && <p className="fine">This is your last semester. Your final CGPA ({fmt(calc.projectedCgpa)}) is on the Overview.</p>}
      {confirming && info.ready && <div className="finish-confirm">
        <p>Save <strong>SGPA {info.sgpa.toFixed(2)}</strong> over {info.credits} credits to your past results, move to semester {info.semester + 1}, and clear these subjects?</p>
        <div className="row-gap"><button className="btn btn-primary" onClick={finish}>Yes, finish semester</button><button className="btn-text" onClick={() => setConfirming(false)}>Not yet</button></div>
      </div>}
    </section>}
  </div>
}
