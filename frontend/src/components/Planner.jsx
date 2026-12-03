import GoalPlan from './GoalPlan'
import CgpaSimulator from './CgpaSimulator'
import SgpaSimulator from './SgpaSimulator'
import { cleanDecimal } from '../lib/academic'

export default function Planner({ profile, setProfile }) {
  return <div className="stack-lg">
    <header className="page-head"><h1>Planner</h1><p>Try out semesters and marks to see where your CGPA could land.</p></header>

    <div className="planner-grid">
      <div className="planner-main">
        <section className="card">
          <div className="card-head"><h2>CGPA what-if</h2></div>
          <p className="muted tight">Pick an SGPA for each upcoming semester.</p>
          <CgpaSimulator key={`${profile.semester}-${profile.courseDuration}`} profile={profile} />
        </section>

        <section className="card">
          <div className="card-head"><h2>SGPA what-if</h2></div>
          <p className="muted tight">Try marks for what's left this semester and see the SGPA they give.</p>
          <SgpaSimulator profile={profile} />
        </section>
      </div>

      <aside className="planner-side">
        <section className="card">
          <div className="card-head"><h2>Your goal</h2></div>
          <label className="field inline-field"><span className="label">Target CGPA</span>
            <input className="input" inputMode="decimal" value={profile.targetCgpa} onChange={(e) => setProfile((cur) => ({ ...cur, targetCgpa: cleanDecimal(e.target.value) }))} /></label>
          <GoalPlan profile={profile} compact />
        </section>
      </aside>
    </div>
  </div>
}
