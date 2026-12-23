import GradeScale from './GradeScale'
import HistoryEditor from './HistoryEditor'
import { cleanDecimal } from '../lib/academic'

export default function AcademicProfile({ profile, setProfile }) {
  const update = (key, value) => setProfile((cur) => ({ ...cur, [key]: value }))
  const setDuration = (value) => setProfile((cur) => ({ ...cur, courseDuration: value, semester: String(Math.min(Number(cur.semester), Number(value) * 2)) }))
  const maxSemester = Number(profile.courseDuration) * 2

  return <div className="stack-lg">
    <header className="page-head"><div><h1>Academic profile</h1><p className="sub">Your course details and past results. Changes save automatically.</p></div></header>

    <section className="card stack">
      <h2>Your course</h2>
      <div className="grid2">
        <label className="field"><span className="label">Course length</span>
          <select className="input" value={profile.courseDuration} onChange={(e) => setDuration(e.target.value)}><option value="3">3 years</option><option value="4">4 years</option><option value="5">5 years</option></select></label>
        <label className="field"><span className="label">Graduation year</span>
          <input className="input" inputMode="numeric" value={profile.graduationYear} onChange={(e) => update('graduationYear', e.target.value.replace(/\D/g, '').slice(0, 4))} /></label>
        <label className="field"><span className="label">Current semester</span>
          <select className="input" value={profile.semester} onChange={(e) => update('semester', e.target.value)}>
            {Array.from({ length: maxSemester }, (_, i) => <option key={i + 1} value={i + 1}>Semester {i + 1}</option>)}</select></label>
        <label className="field"><span className="label">Target CGPA</span>
          <input className="input" inputMode="decimal" value={profile.targetCgpa} onChange={(e) => update('targetCgpa', cleanDecimal(e.target.value))} /></label>
      </div>
    </section>

    <section className="card stack">
      <h2>Past results</h2>
      <HistoryEditor profile={profile} setProfile={setProfile} />
    </section>

    <section className="card"><GradeScale /></section>
  </div>
}
