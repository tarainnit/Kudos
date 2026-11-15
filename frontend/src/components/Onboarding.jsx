import { useState } from 'react'
import logo from '../assets/logo/logo.png'
import { GRADE_BANDS, makeBlankSubject } from '../lib/academic'

const steps = ['Your details', 'Past performance', 'Your subjects', 'Your goal']
const numberTextProps = { inputMode: 'decimal', autoComplete: 'off' }

export default function Onboarding({ profile, setProfile, onBack, onComplete, saving, saveError }) {
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const totalSemesters = Number(profile.courseDuration || 4) * 2
  const previousCount = Math.max(0, Number(profile.semester || 1) - 1)
  const startYear = Number(profile.graduationYear) - Number(profile.courseDuration)
  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }))
  const updateSubject = (index, changes) => update('subjects', profile.subjects.map((subject, i) => i === index ? { ...subject, ...changes } : subject))

  const continueStep = async () => {
    setError('')
    if (step === 0) {
      if (!profile.name.trim()) return setError('Add the name you would like Kudos to use.')
      if (!profile.graduationYear || !profile.courseDuration || Number(profile.semester) < 1 || Number(profile.semester) > totalSemesters) return setError('Check your graduation year, course duration and current semester.')
    }
    if (step === 1) {
      if (profile.historyMode === 'cgpa') {
        const cgpa = Number(profile.existingCgpa)
        const credits = Number(profile.completedCredits)
        if (profile.existingCgpa === '' || !Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10 || profile.completedCredits === '' || !Number.isFinite(credits) || credits < 0.5) return setError('Enter your existing CGPA and the credits completed so far.')
      } else {
        const history = profile.previousSemesters.slice(0, previousCount)
        if (history.length !== previousCount || history.some((record) => record.sgpa === '' || record.credits === '' || Number(record.sgpa) < 0 || Number(record.sgpa) > 10 || Number(record.credits) < 0.5)) return setError('Enter a valid SGPA and total credits for each completed semester.')
      }
    }
    if (step === 2) {
      if (!profile.subjects.length || profile.subjects.some((subject) => !subject.name.trim() || !subject.credits || Number(subject.credits) < 0.5 || Number(subject.credits) > 30)) return setError('Each subject needs a name and credits between 0.5 and 30.')
    }
    if (step === 3) {
      if (profile.targetCgpa === '' || !Number.isFinite(Number(profile.targetCgpa)) || Number(profile.targetCgpa) <= 0 || Number(profile.targetCgpa) > 10) return setError('Enter a target CGPA above 0 and up to 10.')
      await onComplete()
      return
    }
    setStep((current) => current + 1)
  }

  return <main className="setup-shell">
    <header className="setup-header">
      <button className="back-link" onClick={step === 0 ? onBack : () => setStep((current) => Math.max(0, current - 1))}>← <span>{step === 0 ? 'Sign out' : 'Previous step'}</span></button>
      <a className="header-logo" href="#setup"><img src={logo} className="header-logo-image" alt=""/><span>Kudos<span className="brand-dot">.</span></span></a>
      <span className="setup-save">ACADEMIC PROFILE SETUP</span>
    </header>
    <div className="setup-layout">
      <aside className="setup-aside">
        <div className="setup-aside-kicker">LET'S GET YOU SET UP</div>
        <h1>A clearer picture of your academic journey starts here.</h1>
        <p>Set up your academic profile once. You can edit every detail later from its own workspace page.</p>
        <div className="setup-steps">{steps.map((item, index) => <div key={item} className={`setup-step ${index === step ? 'active' : ''} ${index < step ? 'done' : ''}`}><span className="step-check">{index < step ? '✓' : `0${index + 1}`}</span><span>{item}</span></div>)}</div>
        <div className="setup-aside-foot">✦ &nbsp; Your course is mapped across {totalSemesters} semesters.</div>
      </aside>
      <section className="setup-card" id="setup">
        <div className="setup-card-top"><span>STEP 0{step + 1} / 04</span><span>{Math.round((step + 1) * 25)}% COMPLETE</span></div>
        <div className="setup-progress"><span style={{ width: `${(step + 1) * 25}%` }} /></div>

        {step === 0 && <>
          <div className="form-kicker">FIRST THINGS FIRST</div><h2>Tell us about yourself.</h2><p className="form-intro">A little context helps Kudos map your academic journey correctly.</p>
          <label className="field-label">What should we call you?</label><input className="field-control" value={profile.name} onChange={(event) => update('name', event.target.value)} placeholder="Your name" maxLength={60}/>
          <label className="field-label">Graduation year</label><select className="field-control" value={profile.graduationYear} onChange={(event) => update('graduationYear', event.target.value)}><option value="">Select year</option>{Array.from({ length: 10 }, (_, index) => new Date().getFullYear() + index - 1).map((year) => <option key={year} value={year}>{year}</option>)}</select>
          <label className="field-label">Course duration</label><select className="field-control" value={profile.courseDuration} onChange={(event) => { const duration = event.target.value; update('courseDuration', duration); if (Number(profile.semester) > Number(duration) * 2) update('semester', String(Number(duration) * 2)) }}><option value="3">3 years</option><option value="4">4 years</option><option value="5">5 years</option></select>
          <label className="field-label">Which semester are you currently in?</label><div className="semester-grid">{Array.from({ length: totalSemesters }, (_, index) => index + 1).map((semester) => <button type="button" key={semester} className={`semester-option ${String(semester) === profile.semester ? 'selected' : ''}`} onClick={() => { update('semester', String(semester)); update('previousSemesters', Array.from({ length: semester - 1 }, (_, index) => profile.previousSemesters[index] || { sgpa: '', credits: '' })) }}><strong>{semester}</strong><span>{semester === 1 ? 'st' : semester === 2 ? 'nd' : semester === 3 ? 'rd' : 'th'}</span></button>)}</div>
          <div className="timeline-note"><span>✦</span><div><strong>Your course is estimated to have {totalSemesters} semesters.</strong><small>For a {profile.courseDuration}-year course ending in {profile.graduationYear || 'your graduation year'}, the estimated start year is {profile.graduationYear ? startYear : '—'}.</small></div></div>
        </>}

        {step === 1 && <>
          <div className="form-kicker">YOUR ACADEMIC HISTORY</div><h2>Where are you starting from?</h2><p className="form-intro">Kudos needs your completed credits to calculate a weighted CGPA accurately.</p>
          <div className="choice-row"><button type="button" className={`choice-card ${profile.historyMode === 'semesters' ? 'selected' : ''}`} onClick={() => update('historyMode', 'semesters')}><strong>Semester-wise SGPA</strong><span>We'll calculate your CGPA</span></button><button type="button" className={`choice-card ${profile.historyMode === 'cgpa' ? 'selected' : ''}`} onClick={() => update('historyMode', 'cgpa')}><strong>I know my CGPA</strong><span>I'll enter it with completed credits</span></button></div>
          {profile.historyMode === 'semesters' ? previousCount > 0 ? Array.from({ length: previousCount }, (_, index) => profile.previousSemesters[index] || { sgpa: '', credits: '' }).map((record, index) => <div className="record-row" key={index}><div className="record-sem">SEMESTER {index + 1}</div><div className="record-inputs"><label><span>SGPA</span><input className="field-control" {...numberTextProps} value={record.sgpa} onChange={(event) => update('previousSemesters', profile.previousSemesters.map((item, i) => i === index ? { ...item, sgpa: event.target.value } : item))}/></label><label><span>TOTAL CREDITS</span><input className="field-control credit-input" {...numberTextProps} value={record.credits} onChange={(event) => update('previousSemesters', profile.previousSemesters.map((item, i) => i === index ? { ...item, credits: event.target.value } : item))}/></label></div></div>) : <div className="empty-history">You're in your first semester — no previous results are needed. ♡</div>
            : <div className="record-inputs"><label><span>EXISTING CGPA</span><input className="field-control" {...numberTextProps} value={profile.existingCgpa} onChange={(event) => update('existingCgpa', event.target.value)} /></label><label><span>COMPLETED CREDITS</span><input className="field-control credit-input" {...numberTextProps} value={profile.completedCredits} onChange={(event) => update('completedCredits', event.target.value)} /></label></div>}
          <p className="helper-copy">SGPA and CGPA are credit-weighted. If you enter a CGPA directly, completed credits are required for an exact update.</p>
        </>}

        {step === 2 && <>
          <div className="form-kicker">CURRENT SEMESTER</div><h2>What are you studying?</h2><p className="form-intro">Add every current subject, its credits and its assessment structure.</p>
          <div className="subject-editor">{profile.subjects.map((subject, index) => <div className="subject-edit-row" key={index}>
            <div className="subject-index">{String(index + 1).padStart(2, '0')}</div>
            <label className="subject-name"><span>SUBJECT NAME</span><input className="field-control" value={subject.name} onChange={(event) => updateSubject(index, { name: event.target.value })} /></label>
            <label className="subject-credit"><span>CREDITS</span><input className="field-control credit-input" {...numberTextProps} value={subject.credits} onChange={(event) => updateSubject(index, { credits: event.target.value })} /></label>
            <button type="button" className="remove-subject" onClick={() => update('subjects', profile.subjects.filter((_, i) => i !== index))} aria-label="Remove subject">×</button>
            <div className="subject-type-select"><span>ASSESSMENT STRUCTURE</span><select className="field-control" value={subject.type} onChange={(event) => updateSubject(index, { type: event.target.value, actual: {}, simulated: {} })}><option value="practical">Theory + practical</option><option value="theory">Theory only</option></select></div>
            <label className="subject-target-select"><span>TARGET GRADE</span><select className="field-control" value={subject.targetGrade || ''} onChange={(event) => updateSubject(index, { targetGrade: event.target.value })}><option value="">Choose later</option>{GRADE_BANDS.map((band) => <option key={band.grade} value={band.grade}>{band.grade} · {band.max} GP</option>)}</select></label>
          </div>)}</div>
          <button type="button" className="add-subject" onClick={() => update('subjects', [...profile.subjects, makeBlankSubject()])}>＋ Add another subject</button>
          <div className="grading-setup"><div className="form-kicker">YOUR COLLEGE'S GRADING SYSTEM</div><strong>Absolute grading · 100 marks</strong><div className="grade-reference">{GRADE_BANDS.map((band, index) => <div key={band.grade}><b>{band.grade}</b><span>{index === 0 ? '93–100' : index === 7 ? 'Below 45' : `${band.min}–${GRADE_BANDS[index - 1].min - 1}`} marks</span><small>{band.max} GP</small></div>)}</div><p className="helper-copy">For practical subjects, midterm theory is entered out of 30 and converted to 15 automatically.</p></div>
        </>}

        {step === 3 && <>
          <div className="form-kicker">THE BIG PICTURE</div><h2>What are you aiming for?</h2><p className="form-intro">Set your overall CGPA goal. Kudos will translate it into a semester target and suggested subject marks.</p>
          <label className="field-label">Your target CGPA (out of 10)</label><input className="field-control target-input" {...numberTextProps} value={profile.targetCgpa} onChange={(event) => update('targetCgpa', event.target.value)} />
          <div className="goal-preview"><div className="goal-star">✦</div><div><strong>A goal becomes a plan.</strong><span>Your dashboard will show the SGPA you need, target grades and assessment marks to aim for.</span></div></div>
          <div className="summary-box"><div><span>GRADUATION</span><strong>{profile.graduationYear}</strong></div><div><span>SEMESTER</span><strong>{profile.semester} of {totalSemesters}</strong></div><div><span>COURSE</span><strong>{profile.courseDuration} years</strong></div></div>
        </>}

        {(error || saveError) && <div className="form-error">{error || saveError}</div>}
        <div className="form-actions"><button className="secondary-action" onClick={() => step === 0 ? onBack() : setStep((current) => current - 1)}>{step === 0 ? 'Sign out' : '← Back'}</button><button className="primary-action" onClick={continueStep} disabled={saving}>{step === 3 ? (saving ? 'Saving profile…' : 'Build my workspace') : 'Continue'} <span>→</span></button></div>
        <p className="privacy-note">Your academic details are saved to your Kudos account.</p>
      </section>
    </div>
  </main>
}
