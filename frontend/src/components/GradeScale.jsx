import { GRADE_BANDS, bandRange } from '../lib/academic'

export default function GradeScale() {
  return <details className="disclosure">
    <summary>See the grade scale</summary>
    <table className="table">
      <thead><tr><th>Grade</th><th>Marks</th><th>Grade points</th></tr></thead>
      <tbody>{GRADE_BANDS.map((band, index) => <tr key={band.grade}><td><strong>{band.grade}</strong></td><td>{bandRange(index)}</td><td>{band.max}</td></tr>)}</tbody>
    </table>
    <p className="fine">SGPA and CGPA are weighted by credits. A subject's grade comes from its total marks out of 100.</p>
  </details>
}
