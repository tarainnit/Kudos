import { GRADE_BANDS, makeBlankSubject } from '../lib/academic'

function SubjectsPage({ profile, setProfile, onSave, saving }) {
  const subjects = profile.subjects || []
  const credits = subjects.reduce((sum, subject) => sum + (Number(subject.credits) || 0), 0)
  const updateSubject = (index, changes) => setProfile((current) => ({ ...current, subjects: current.subjects.map((subject, itemIndex) => itemIndex === index ? { ...subject, ...changes } : subject) }))
  const changeStructure = (index, type) => {
    const subject = subjects[index]
    const cleanMarks = (marks = {}) => ({ ...marks, practical: type === 'practical' ? marks.practical ?? '' : '' })
    updateSubject(index, { type, actual: cleanMarks(subject.actual), simulated: cleanMarks(subject.simulated) })
  }
  const removeSubject = (index) => setProfile((current) => ({ ...current, subjects: current.subjects.filter((_, itemIndex) => itemIndex !== index) }))
  const addSubject = () => setProfile((current) => ({ ...current, subjects: [...current.subjects, makeBlankSubject()] }))

  return <div className="workspace-page">
    <div className="section-page-heading"><div><span className="form-kicker">CURRENT SEMESTER</span><h1>Subjects & credits</h1><p>Manage the subjects Kudos uses for SGPA calculations and assessment planning.</p></div><div className="save-indicator">{saving ? 'Saving changes…' : 'Changes save automatically'}</div></div>
    <div className="subject-summary-strip"><div><span>SUBJECTS</span><strong>{subjects.length}</strong></div><div><span>SEMESTER CREDITS</span><strong>{credits.toFixed(1).replace(/\.0$/, '')}</strong></div><div><span>ASSESSMENT STRUCTURES</span><strong>{subjects.filter((subject) => subject.type === 'practical').length} practical · {subjects.filter((subject) => subject.type === 'theory').length} theory</strong></div></div>
    <div className="subjects-manager-list">
      {subjects.map((subject, index) => <article className="panel subject-manager-card" key={index}>
        <div className="subject-manager-head"><div className="subject-manager-number">{String(index + 1).padStart(2, '0')}</div><div><strong>{subject.name || `Untitled subject ${index + 1}`}</strong><span>{subject.type === 'practical' ? 'Theory + practical assessment' : 'Theory-only assessment'}</span></div><button className="remove-subject manager-remove" onClick={() => removeSubject(index)} aria-label={`Remove ${subject.name || 'subject'}`}>×</button></div>
        <div className="form-grid subject-manager-fields">
          <label className="profile-field"><span>Subject name</span><input className="field-control" value={subject.name} onChange={(event) => updateSubject(index, { name: event.target.value })} maxLength={100} /></label>
          <label className="profile-field"><span>Credits</span><input className="field-control credit-input" inputMode="decimal" autoComplete="off" value={subject.credits} onChange={(event) => updateSubject(index, { credits: event.target.value })} /></label>
          <label className="profile-field"><span>Assessment structure</span><select className="field-control" value={subject.type} onChange={(event) => changeStructure(index, event.target.value)}><option value="practical">Theory + practical</option><option value="theory">Theory only</option></select></label>
          <label className="profile-field"><span>Target grade</span><select className="field-control" value={subject.targetGrade || ''} onChange={(event) => updateSubject(index, { targetGrade: event.target.value })}><option value="">Not set</option>{GRADE_BANDS.map((band) => <option key={band.grade} value={band.grade}>{band.grade} · {band.max} GP</option>)}</select></label>
        </div>
        <div className="subject-structure-note"><span>ASSESSMENT BREAKDOWN</span><p>{subject.type === 'practical' ? 'CAP 10 · Internal practical 15 · Midterm theory 30 raw marks (converted to 15) · End-term theory 60' : 'CAP 10 · Midterm theory 30 · End-term theory 60'}</p></div>
      </article>)}
      {subjects.length === 0 && <div className="panel empty-state"><strong>Your subject list is empty.</strong><span>Add your current semester subjects to calculate credits, enter marks and plan target grades.</span></div>}
    </div>
    <div className="subjects-page-actions"><button className="secondary-action add-subject-large" onClick={addSubject}>＋ Add a subject</button><button className="primary-action" onClick={onSave} disabled={saving}>Save subject list <span>✓</span></button></div>
    <p className="helper-copy">Credits are entered as text values to avoid accidental changes from the mouse wheel. Each subject can be theory-only or theory + practical.</p>
  </div>
}

export default SubjectsPage
