import { cleanDecimal } from '../lib/academic'

const blank = { sgpa: '', credits: '' }

export default function HistoryEditor({ profile, setProfile }) {
  const count = Math.max(0, (Number(profile.semester) || 1) - 1)
  const rows = Array.from({ length: count }, (_, index) => profile.previousSemesters[index] || blank)
  const set = (key, value) => setProfile((cur) => ({ ...cur, [key]: value }))
  const setRow = (index, key, value) => setProfile((cur) => ({
    ...cur,
    previousSemesters: Array.from({ length: count }, (_, i) => {
      const row = cur.previousSemesters[i] || blank
      return i === index ? { ...row, [key]: cleanDecimal(value) } : row
    }),
  }))

  return <div className="stack">
    <div className="segmented" role="group" aria-label="How to enter your past results">
      <button type="button" className={profile.historyMode === 'semesters' ? 'on' : ''} onClick={() => set('historyMode', 'semesters')}>Semester by semester</button>
      <button type="button" className={profile.historyMode === 'cgpa' ? 'on' : ''} onClick={() => set('historyMode', 'cgpa')}>I know my CGPA</button>
    </div>

    {profile.historyMode === 'cgpa' ? <div className="grid2">
      <label className="field"><span className="label">CGPA so far</span>
        <input className="input" inputMode="decimal" placeholder="e.g. 8.40" value={profile.existingCgpa} onChange={(e) => set('existingCgpa', cleanDecimal(e.target.value))} /></label>
      <label className="field"><span className="label">Credits completed</span>
        <input className="input" inputMode="decimal" placeholder="e.g. 44" value={profile.completedCredits} onChange={(e) => set('completedCredits', cleanDecimal(e.target.value))} /></label>
    </div> : count === 0 ? <p className="muted">You're in your first semester, so there's nothing to add yet.</p>
      : <div className="stack-sm">{rows.map((row, index) => <div className="history-row" key={index}>
        <strong>Semester {index + 1}</strong>
        <label className="field"><span className="label">SGPA</span>
          <input className="input" inputMode="decimal" placeholder="8.50" value={row.sgpa} onChange={(e) => setRow(index, 'sgpa', e.target.value)} /></label>
        <label className="field"><span className="label">Credits</span>
          <input className="input" inputMode="decimal" placeholder="24" value={row.credits} onChange={(e) => setRow(index, 'credits', e.target.value)} /></label>
      </div>)}</div>}
  </div>
}
