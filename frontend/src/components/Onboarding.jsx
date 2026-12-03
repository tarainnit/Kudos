import { useState } from 'react'
import logo from '../assets/logo/logo.png'
import GradeScale from './GradeScale'
import HistoryEditor from './HistoryEditor'
import SubjectFields from './SubjectFields'
import Link from './Link'
import { asNumber, cleanDecimal, hasValue, makeBlankSubject } from '../lib/academic'

const STEPS = ['About you', 'Past results', 'This semester', 'Your goal']

export default function Onboarding({ profile, setProfile, onComplete, saveNote }) {
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const update = (key, value) => setProfile((cur) => ({ ...cur, [key]: value }))
  const maxSemester = Number(profile.courseDuration) * 2
  const currentYear = new Date().getFullYear()

  const check = () => {
    if (step === 0) {
      if (!profile.name.trim()) return 'Add your name to continue.'
      const year = Number(profile.graduationYear)
      if (!Number.isInteger(year) || year < currentYear - 1 || year > currentYear + 8) return 'Enter a realistic graduation year.'
    }
    if (step === 1) {
      if (profile.historyMode === 'cgpa') {
        const cgpa = asNumber(profile.existingCgpa)
        if (hasValue(profile.existingCgpa) !== hasValue(profile.completedCredits)) return 'Enter both your CGPA and your completed credits, or leave both blank.'
        if (hasValue(profile.existingCgpa) && !(cgpa >= 0 && cgpa <= 10)) return 'CGPA must be between 0 and 10.'
      } else {
        const rows = profile.previousSemesters.slice(0, Math.max(0, Number(profile.semester) - 1))
        for (const row of rows) {
          if (hasValue(row.sgpa) !== hasValue(row.credits)) return 'Each semester needs both an SGPA and its credits.'
          if (hasValue(row.sgpa) && !(asNumber(row.sgpa) >= 0 && asNumber(row.sgpa) <= 10)) return 'SGPA must be between 0 and 10.'
          if (hasValue(row.credits) && !(asNumber(row.credits) >= 0.5)) return 'Credits must be at least 0.5.'
        }
      }
    }
    if (step === 3) {
      const target = asNumber(profile.targetCgpa)
      if (!(target > 0 && target <= 10)) return 'Your target must be between 0 and 10.'
    }
    return ''
  }

  const next = async () => {
    const problem = check()
    setError(problem)
    if (problem) return
    if (step < STEPS.length - 1) { setStep(step + 1); window.scrollTo(0, 0); return }
    setBusy(true)
    await onComplete()
    setBusy(false)
  }

  const setDuration = (value) => setProfile((cur) => ({ ...cur, courseDuration: value, semester: String(Math.min(Number(cur.semester), Number(value) * 2)) }))
  const setSubject = (index, patch) => setProfile((cur) => ({ ...cur, subjects: cur.subjects.map((s, i) => (i === index ? { ...s, ...patch } : s)) }))

  return <main className="setup-page">
    <header className="landing-bar">
      <Link to="/" className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
      <span className="muted">Step {step + 1} of {STEPS.length}</span>
    </header>
    <div className="setup-card">
      <div className="progress" aria-hidden="true"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
      <h1>{STEPS[step]}</h1>

      {step === 0 && <div className="stack">
        <p className="muted">A few basics so the numbers fit your course.</p>
        <label className="field"><span className="label">Your name</span>
          <input className="input" value={profile.name} maxLength={60} onChange={(e) => update('name', e.target.value)} autoComplete="given-name" /></label>
        <div className="grid2">
          <label className="field"><span className="label">Course length</span>
            <select className="input" value={profile.courseDuration} onChange={(e) => setDuration(e.target.value)}>
              <option value="3">3 years</option><option value="4">4 years</option><option value="5">5 years</option></select></label>
          <label className="field"><span className="label">Graduation year</span>
            <input className="input" inputMode="numeric" value={profile.graduationYear} onChange={(e) => update('graduationYear', e.target.value.replace(/\D/g, '').slice(0, 4))} /></label>
        </div>
        <label className="field"><span className="label">Current semester</span>
          <select className="input" value={profile.semester} onChange={(e) => update('semester', e.target.value)}>
            {Array.from({ length: maxSemester }, (_, i) => <option key={i + 1} value={i + 1}>Semester {i + 1}</option>)}</select></label>
      </div>}

      {step === 1 && <div className="stack">
        <p className="muted">Your results from earlier semesters. You can skip this and add it later.</p>
        <HistoryEditor profile={profile} setProfile={setProfile} />
        <GradeScale />
      </div>}

      {step === 2 && <div className="stack">
        <p className="muted">List this semester's subjects. You'll enter marks on the Subjects page once you have them.</p>
        {profile.subjects.map((subject, index) => <div className="subject-block" key={index}>
          <SubjectFields subject={subject} onChange={(patch) => setSubject(index, patch)} />
          <button type="button" className="btn-text danger" onClick={() => update('subjects', profile.subjects.filter((_, i) => i !== index))}>Remove</button>
        </div>)}
        <button type="button" className="btn btn-quiet" onClick={() => update('subjects', [...profile.subjects, makeBlankSubject()])}>Add a subject</button>
      </div>}

      {step === 3 && <div className="stack">
        <p className="muted">What CGPA do you want to finish with? You can change this any time.</p>
        <label className="field"><span className="label">Target CGPA</span>
          <input className="input input-lg" inputMode="decimal" value={profile.targetCgpa} onChange={(e) => update('targetCgpa', cleanDecimal(e.target.value))} /></label>
      </div>}

      {(error || saveNote) && <p className="err" role="alert">{error || saveNote}</p>}
      <div className="setup-actions">
        {step > 0 ? <button type="button" className="btn-text" onClick={() => { setError(''); setStep(step - 1) }}>Back</button> : <span />}
        <button type="button" className="btn btn-primary" onClick={next} disabled={busy}>{step === STEPS.length - 1 ? (busy ? 'Saving…' : 'Finish') : 'Continue'}</button>
      </div>
    </div>
  </main>
}
