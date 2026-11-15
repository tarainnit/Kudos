import { GRADE_BANDS } from '../lib/academic'

const numericProps = { inputMode: 'decimal', autoComplete: 'off' }

function AcademicProfile({ profile, setProfile, onSave, saving, saveState }) {
  const totalSemesters = Number(profile.courseDuration || 4) * 2
  const previousCount = Math.max(0, Number(profile.semester || 1) - 1)
  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }))
  const updateHistory = (index, key, value) => update('previousSemesters', Array.from({ length: previousCount }, (_, i) => profile.previousSemesters[i] || { sgpa: '', credits: '' }).map((record, i) => i === index ? { ...record, [key]: value } : record))
  const updateSemester = (value) => {
    const semester = Number(value)
    update('semester', value)
    if (profile.historyMode === 'semesters') {
      update('previousSemesters', Array.from({ length: Math.max(0, semester - 1) }, (_, index) => profile.previousSemesters[index] || { sgpa: '', credits: '' }))
    }
  }

  return <div className="workspace-page">
    <div className="section-page-heading"><div><span className="form-kicker">YOUR ACADEMIC DETAILS</span><h1>Academic profile</h1><p>Keep your course timeline, academic history and overall goal up to date.</p></div><div className="save-indicator">{saving ? 'Saving changes…' : saveState === 'saved' ? 'All changes saved' : 'Changes save automatically'}</div></div>
    <div className="settings-grid">
      <section className="panel form-panel">
        <div className="section-card-heading"><div><span className="form-kicker">COURSE INFORMATION</span><h2>Your degree</h2></div></div>
        <div className="form-grid two-column">
          <label className="profile-field"><span>Course duration</span><select className="field-control" value={profile.courseDuration} onChange={(event) => { update('courseDuration', event.target.value); if (Number(profile.semester) > Number(event.target.value) * 2) updateSemester(String(Number(event.target.value) * 2)) }}><option value="3">3 years</option><option value="4">4 years</option><option value="5">5 years</option></select></label>
          <label className="profile-field"><span>Graduation year</span><select className="field-control" value={profile.graduationYear} onChange={(event) => update('graduationYear', event.target.value)}>{Array.from({ length: 12 }, (_, index) => new Date().getFullYear() + index - 2).map((year) => <option key={year} value={year}>{year}</option>)}</select></label>
          <label className="profile-field"><span>Current semester</span><select className="field-control" value={profile.semester} onChange={(event) => updateSemester(event.target.value)}>{Array.from({ length: totalSemesters }, (_, index) => index + 1).map((semester) => <option key={semester} value={semester}>Semester {semester}</option>)}</select></label>
          <label className="profile-field"><span>Target CGPA (out of 10)</span><input className="field-control" {...numericProps} value={profile.targetCgpa} onChange={(event) => update('targetCgpa', event.target.value)} /></label>
        </div>
        <div className="timeline-note academic-timeline"><span>✦</span><div><strong>Estimated course timeline</strong><small>{Number(profile.graduationYear) - Number(profile.courseDuration)} to {profile.graduationYear} · {totalSemesters} semesters · {profile.courseDuration} academic years</small></div></div>
      </section>
      <section className="panel form-panel">
        <div className="section-card-heading"><div><span className="form-kicker">YOUR STARTING POINT</span><h2>Academic history</h2></div></div>
        <div className="choice-row"><button type="button" className={`choice-card ${profile.historyMode === 'semesters' ? 'selected' : ''}`} onClick={() => update('historyMode', 'semesters')}><strong>Semester-wise SGPA</strong><span>Calculate using credits</span></button><button type="button" className={`choice-card ${profile.historyMode === 'cgpa' ? 'selected' : ''}`} onClick={() => update('historyMode', 'cgpa')}><strong>Existing CGPA</strong><span>Enter CGPA and credits</span></button></div>
        {profile.historyMode === 'semesters' ? previousCount > 0 ? <div className="history-editor">{Array.from({ length: previousCount }, (_, index) => profile.previousSemesters[index] || { sgpa: '', credits: '' }).map((record, index) => <div className="history-edit-row" key={index}><strong>Semester {index + 1}</strong><label><span>SGPA</span><input className="field-control" {...numericProps} value={record.sgpa} onChange={(event) => updateHistory(index, 'sgpa', event.target.value)} /></label><label><span>Total credits</span><input className="field-control credit-input" {...numericProps} value={record.credits} onChange={(event) => updateHistory(index, 'credits', event.target.value)} /></label></div>)}</div> : <div className="empty-history">You're in your first semester. Add past semester results here when you have them.</div>
          : <div className="form-grid two-column"><label className="profile-field"><span>Existing CGPA</span><input className="field-control" {...numericProps} value={profile.existingCgpa} onChange={(event) => update('existingCgpa', event.target.value)} /></label><label className="profile-field"><span>Completed credits</span><input className="field-control credit-input" {...numericProps} value={profile.completedCredits} onChange={(event) => update('completedCredits', event.target.value)} /></label></div>}
        <p className="helper-copy">Kudos uses credit-weighted calculations. When entering a CGPA directly, include completed credits so future results update accurately.</p>
      </section>
      <section className="panel grading-reference-panel">
        <div className="section-card-heading"><div><span className="form-kicker">FIXED COLLEGE SCALE</span><h2>Grading system</h2></div><span className="scale-tag">10-point scale</span></div>
        <p className="panel-intro">Kudos is configured for the grading scale used by your college. Grade letters are shown alongside grade points.</p>
        <div className="grade-table"><div className="grade-table-head"><span>Grade</span><span>Marks</span><span>Grade point</span></div>{GRADE_BANDS.map((band, index) => <div className="grade-table-row" key={band.grade}><strong>{band.grade}</strong><span>{index === 0 ? '93–100' : index === 7 ? 'Below 45' : `${band.min}–${GRADE_BANDS[index - 1].min - 1}`}</span><b>{band.max}</b></div>)}</div>
      </section>
      <section className="panel note-panel"><span className="form-kicker">HOW KUDOS CALCULATES</span><h2>Weighted, not averaged.</h2><p>Each semester's SGPA is weighted by its total credits. Your CGPA is then calculated from the combined grade points and credits across completed semesters.</p><div className="formula-line">SGPA = Σ (credits × grade point) ÷ Σ credits</div><div className="formula-line">CGPA = Σ (semester SGPA × semester credits) ÷ Σ credits</div></section>
    </div>
    <div className="page-footer-actions"><span>{saving ? 'Saving to your account…' : 'Changes are saved to your Kudos account.'}</span><button className="primary-action" onClick={onSave} disabled={saving}>Save changes <span>✓</span></button></div>
  </div>
}

export default AcademicProfile
