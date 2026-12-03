import { cleanDecimal } from '../lib/academic'

// Name, credits and structure of one subject. Shared by onboarding and the Subjects page.
export default function SubjectFields({ subject, onChange }) {
  return <div className="subject-fields">
    <label className="field grow"><span className="label">Subject name</span>
      <input className="input" value={subject.name} maxLength={100} placeholder="e.g. Data Structures" onChange={(e) => onChange({ name: e.target.value })} /></label>
    <label className="field narrow"><span className="label">Credits</span>
      <input className="input" inputMode="decimal" value={subject.credits} placeholder="4" onChange={(e) => onChange({ credits: cleanDecimal(e.target.value) })} /></label>
    <label className="field"><span className="label">Structure</span>
      <select className="input" value={subject.type} onChange={(e) => onChange({
        type: e.target.value,
        actual: { ...subject.actual, ...(e.target.value === 'theory' ? { practical: '' } : {}) },
      })}>
        <option value="theory">Theory only</option><option value="practical">Theory + practical</option></select></label>
  </div>
}
