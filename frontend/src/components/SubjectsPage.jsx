import { useEffect, useMemo, useState } from 'react'
import SubjectFields from './SubjectFields'
import { Confetti, GradeBadge, Icon, Mascot, Modal, Ring } from './ui'
import { handoff, passTo } from '../lib/nav'
import {
  assessmentAims, calculateProfile, cleanDecimal, finishSemester, fmt, gradeForPoint, gradeTier, makeBlankSubject, marksText, semesterSummary, subjectAssessment,
} from '../lib/academic'

const AIM_GRADES = ['A+', 'A', 'B+', 'B']
const SHORT = { cap: 'CAP', practical: 'Practical', midterm: 'Midterm', endterm: 'End-term' }

function SubjectCard({ subject, index, open, onToggle, patch, setMark, remove, suggested }) {
  const summary = subjectAssessment(subject)
  const targetGrade = subject.targetGrade || suggested?.grade || ''
  const only = summary.missing.length === 1 ? summary.missing[0] : null
  return <article className={`subject${summary.complete ? ` is-done tier-${gradeTier(summary.grade)}` : ''}${open ? ' is-open' : ''}`} id={`subject-${index}`} style={{ order: index }}>
    <header className="subject-head">
      <div>
        <h3>{subject.name || 'Untitled subject'} <span className="cr" title="Credits">({subject.credits || '?'})</span></h3>
        {summary.complete && <p className="score"><b>{marksText(summary.marks)}</b>/100<i /><b>{summary.grade.max}</b> GP</p>}
      </div>
      <button className={`icon-btn${open ? ' on' : ''}`} onClick={onToggle} aria-expanded={open} aria-label={`Edit ${subject.name || 'subject'}`} title="Edit subject"><Icon name="edit" size={16} /></button>
      {summary.complete
        ? <GradeBadge grade={summary.grade.grade} size="lg" />
        : <Ring done={summary.enteredCount} total={summary.fields.length} size={40} />}
    </header>

    <div className="marks">
      {summary.fields.map((field) => {
        const value = subject.actual?.[field.key] ?? ''
        return <label className="mark" key={field.key}>
          <span>{SHORT[field.key]}<em>/{field.max}</em></span>
          <input className={`input${value !== '' ? ' filled' : ''}`} inputMode="decimal" value={value} placeholder="–" aria-label={`${subject.name || 'Subject'} ${field.label} marks out of ${field.max}`} onChange={(e) => setMark(index, field.key, e.target.value, field.max)} />
        </label>
      })}
    </div>

    {!summary.complete && <div className="aim">
      <p className="aim-title">{only ? `Needed in ${SHORT[only.key]}` : 'Marks still needed'}</p>
      <div className="aim-chips" role="radiogroup" aria-label={`Grade you are aiming for in ${subject.name || 'this subject'}`}>
        {AIM_GRADES.map((grade) => {
          const hit = assessmentAims(subject, grade)
          const label = !hit.reachable ? 'out of reach' : hit.gap <= 0 ? 'secured' : only ? `${hit.aims[only.key]}/${only.max}` : `+${Math.ceil(hit.gap)}`
          return <button key={grade} type="button" role="radio" aria-checked={targetGrade === grade} disabled={!hit.reachable} className={`aim-chip${targetGrade === grade ? ' on' : ''}`} onClick={() => patch(index, { targetGrade: grade })}>
            <b>{grade}</b><span>{label}</span>
          </button>
        })}
      </div>
    </div>}

    {open && <div className="subject-edit">
      <SubjectFields subject={subject} onChange={(change) => patch(index, change)} />
      <button className="link danger" onClick={() => remove(index)}><Icon name="trash" size={15} />Remove subject</button>
    </div>}
  </article>
}

function FinishDialog({ info, onClose, onConfirm }) {
  return <Modal onClose={onClose} label="Finish semester" wide>
    <div className="dialog-body">
      <h2>Finish semester {info.semester}?</h2>
      <p className="muted">This saves the semester to your past results, moves you to semester {info.semester + 1} and clears these subjects.</p>
      {info.guessed > 0 && <div className="caution" role="alert">
        <Icon name="alert" size={20} />
        <p>{info.guessed === 1 ? '1 subject doesn\'t have all its marks yet. Kudos will count it' : `${info.guessed} subjects don't have all their marks yet. Kudos will count them`} at the grade you're aiming for, marked "assumed" below.</p>
      </div>}
      <ul className="finish-list">
        {info.rows.map(({ subject, band, guess }, i) => <li key={i}><span>{subject.name || 'Untitled subject'}</span><span className="finish-g">{guess ? <small className="assumed">assumed</small> : <small>{marksText(subjectAssessment(subject).marks)}/100</small>}<small>{band.max} GP</small><GradeBadge grade={band.grade} /></span></li>)}
      </ul>
      <p className="finish-result">Semester SGPA <b>{fmt(info.sgpa)}</b></p>
      <div className="dialog-actions">
        <button className="btn btn-ghost" onClick={onClose}>Not yet</button>
        <button className="btn btn-primary" onClick={onConfirm}>Finish semester</button>
      </div>
    </div>
  </Modal>
}

export default function SubjectsPage({ profile, setProfile, prefs }) {
  const subjects = profile.subjects || []
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const info = useMemo(() => semesterSummary(profile), [profile])
  const [editing, setEditing] = useState(() => handoff.openSubject)
  const [confirming, setConfirming] = useState(() => handoff.finish)
  const [result, setResult] = useState(null)
  const needed = calc.requiredSgpa
  const suggested = needed !== null && needed > 0 ? gradeForPoint(Math.min(10, needed)) : null
  const graded = subjects.filter((s) => subjectAssessment(s).complete).length

  // Arriving from the Overview: open the subject that was clicked and bring it into view.
  useEffect(() => {
    if (handoff.openSubject !== null) document.getElementById(`subject-${handoff.openSubject}`)?.scrollIntoView({ block: 'center' })
    passTo({ openSubject: null, finish: false })
  }, [])

  const patch = (index, change) => setProfile((cur) => ({ ...cur, subjects: cur.subjects.map((s, i) => (i === index ? { ...s, ...change } : s)) }))
  const setMark = (index, key, value, max) => {
    const clean = cleanDecimal(value)
    if (clean !== '' && Number(clean) > max) return
    setProfile((cur) => ({ ...cur, subjects: cur.subjects.map((s, i) => (i === index ? { ...s, actual: { ...s.actual, [key]: clean } } : s)) }))
  }
  const add = () => { setProfile((cur) => ({ ...cur, subjects: [makeBlankSubject(), ...cur.subjects] })); setEditing(0) }
  const remove = (index) => { setProfile((cur) => ({ ...cur, subjects: cur.subjects.filter((_, i) => i !== index) })); setEditing(null) }
  const finish = () => {
    const next = finishSemester(profile)
    if (!next) return
    setResult({ semester: info.semester, sgpa: info.sgpa, cgpa: calculateProfile(next).cgpa })
    setProfile(next); setConfirming(false); setEditing(null)
  }

  return <>
    <header className="page-head">
      <div><h1>Semester {info.semester}</h1><p className="sub">A grade appears once every mark is in.</p></div>
      <div className="head-actions">
        {!info.isLast && <button className="btn btn-ghost" disabled={!subjects.length} onClick={() => setConfirming(true)}><Icon name="flag" size={18} />Finish semester</button>}
        <button className="btn btn-primary" onClick={add}><Icon name="plus" size={18} />Add subject</button>
      </div>
    </header>

    {subjects.length === 0 ? (
      <section className="panel empty empty-lg">
        <Mascot kind="sleepy" size={150} hop={false} alt="" />
        <h2>No subjects yet</h2>
        <p>Add this semester's subjects and Kudos will keep your SGPA up to date as the marks come in.</p>
        <button className="btn btn-primary" onClick={add}><Icon name="plus" size={18} />Add your first subject</button>
      </section>
    ) : <>
      <section className="strip" aria-label="Semester so far">
        <div><p className="l-label">SGPA so far</p><p className="l-val">{calc.currentSgpa !== null ? fmt(calc.currentSgpa) : '–'}</p></div>
        <div><p className="l-label">Graded</p><p className="l-val">{graded}<small> of {subjects.length}</small></p></div>
        <div><p className="l-label">Credits</p><p className="l-val">{Math.round(calc.currentCompletedCredits * 10) / 10}<small> of {Math.round(calc.currentCredits * 10) / 10}</small></p></div>
      </section>
      <div className="subject-grid">
        {[0, 1].map((side) => <div className="subject-col" key={side}>
          {subjects.map((subject, index) => index % 2 === side && <SubjectCard key={index} subject={subject} index={index} open={editing === index}
            onToggle={() => setEditing(editing === index ? null : index)} patch={patch} setMark={setMark} remove={remove} suggested={suggested} />)}
        </div>)}
      </div>
      {info.isLast && <p className="fine pad-top">This is your last semester. Your final CGPA ({fmt(calc.projectedCgpa)}) is on the Overview.</p>}
    </>}

    {confirming && info.ready && !info.isLast && <FinishDialog info={info} onClose={() => setConfirming(false)} onConfirm={finish} />}
    {result && <Modal onClose={() => setResult(null)} label="Semester finished">
      <div className="dialog-body celebrate">
        {prefs.celebrations && <Confetti />}
        <Mascot kind="smile" size={150} alt="" />
        <h2>Semester {result.semester} is in the books</h2>
        <p className="big-sgpa"><b>{fmt(result.sgpa)}</b><span>SGPA</span></p>
        <p className="muted">Your CGPA is now <strong>{fmt(result.cgpa)}</strong>. On to semester {result.semester + 1}.</p>
        <button className="btn btn-primary" onClick={() => setResult(null)}>Start semester {result.semester + 1}</button>
      </div>
    </Modal>}
  </>
}
