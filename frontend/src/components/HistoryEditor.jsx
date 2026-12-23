import { Glide } from './ui'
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
      <Glide on={profile.historyMode} />
      <button type="button" aria-pressed={profile.historyMode === 'semesters'} className={profile.historyMode === 'semesters' ? 'on' : ''} onClick={() => set('historyMode', 'semesters')}>By semester</button>
      <button type="button" aria-pressed={profile.historyMode === 'cgpa'} className={profile.historyMode === 'cgpa' ? 'on' : ''} onClick={() => set('historyMode', 'cgpa')}>Just my CGPA</button>
    </div>

    {profile.historyMode === 'cgpa' ? <div className="grid2">
      <label className="field"><span className="label">CGPA so far</span>
        <input className="input" inputMode="decimal" placeholder="e.g. 8.40" value={profile.existingCgpa} onChange={(e) => set('existingCgpa', cleanDecimal(e.target.value))} /></label>
      <label className="field"><span className="label">Credits completed</span>
        <input className="input" inputMode="decimal" placeholder="e.g. 44" value={profile.completedCredits} onChange={(e) => set('completedCredits', cleanDecimal(e.target.value))} /></label>
    </div> : count === 0 ? <p className="muted">You're in your first semester, so there's nothing to add yet.</p>
      : <div className="past">
        <div className="past-row past-head" aria-hidden="true"><span>Semester</span><span>SGPA</span><span>Credits</span></div>
        {rows.map((row, index) => <div className="past-row" key={index}>
        <strong>{index + 1}</strong>
        <input className="input" inputMode="decimal" placeholder="8.50" aria-label={`Semester ${index + 1} SGPA`} value={row.sgpa} onChange={(e) => setRow(index, 'sgpa', e.target.value)} />
        <input className="input" inputMode="decimal" placeholder="24" aria-label={`Semester ${index + 1} credits`} value={row.credits} onChange={(e) => setRow(index, 'credits', e.target.value)} />
      </div>)}</div>}
  </div>
}
