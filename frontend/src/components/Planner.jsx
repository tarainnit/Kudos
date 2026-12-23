import { useMemo, useState } from 'react'
import CgpaSimulator from './CgpaSimulator'
import SgpaSimulator from './SgpaSimulator'
import Link from './Link'
import RouteMap from './RouteMap'
import { Chip, Mascot, Seg, Stepper } from './ui'
import { handoff, passTo, PAGES } from '../lib/nav'
import { calculateProfile, fmt, goalPlan, routePath } from '../lib/academic'

const LETTER = { 10: 'A+', 9: 'A', 8: 'B+', 7: 'B', 6: 'C+', 5: 'C', 4: 'D' }
// "9.2 a semester" is hard to picture, so say it in grades.
function gradeMix(sgpa) {
  if (sgpa >= 10) return 'An A+ in every subject.'
  const lo = Math.max(4, Math.min(9, Math.floor(sgpa)))
  const higher = Math.round(Math.min(1, Math.max(0, sgpa - lo)) * 10)
  if (higher === 0) return `${LETTER[lo]} in every subject.`
  return `About ${higher} in every 10 subjects at ${LETTER[lo + 1]}, the rest at ${LETTER[lo]}.`
}
const sems = (n) => `${n} semester${n === 1 ? '' : 's'}`

function Plan({ profile, setProfile }) {
  const [credits, setCredits] = useState(null)
  const [pick, setPick] = useState(null)
  const plan = useMemo(() => goalPlan(profile, credits), [profile, credits])
  const semester = Number(profile.semester) || 1
  const target = Number(profile.targetCgpa) || 9
  const n = Math.min(pick ?? plan.left, plan.left)
  const route = plan.routes[n - 1]
  const path = route?.possible ? routePath(plan, n, route.need) : []
  const fastest = plan.routes.find((r) => r.possible)

  const reach = plan.status !== 'above' && route?.possible

  return <section className="panel plan">
    <div className="plan-controls">
      <div><span>Target CGPA</span><Stepper label="target CGPA" value={target} step={0.1} min={1} max={10} format={(v) => v.toFixed(2)} onChange={(v) => setProfile((cur) => ({ ...cur, targetCgpa: String(v) }))} /></div>
      <div><span>Credits a semester</span><Stepper label="credits per semester" value={Math.round(plan.credits)} min={10} max={40} onChange={setCredits} /></div>
    </div>

    {plan.status === 'above' && <p className="verdict"><Chip tone="green" icon="check">Already there</Chip>{plan.holdSgpa > 0 ? `Score ${fmt(plan.holdSgpa)} or higher this semester to stay at ${fmt(target)}.` : `You're above ${fmt(target)}.`}</p>}
    {plan.status !== 'above' && !fastest && <p className="verdict"><b>{fmt(target)}</b> is out of reach by graduation. The best you can finish on is {fmt(plan.best)}.</p>}

    {plan.status !== 'above' && fastest && <div className="pace">
      <p id="pace-label">Get there in</p>
      <div className="paces" role="radiogroup" aria-labelledby="pace-label">
        {plan.routes.map((r) => <button key={r.n} role="radio" aria-checked={n === r.n} aria-label={r.possible ? `${sems(r.n)}, ${fmt(r.need)} SGPA each` : `${sems(r.n)}, out of reach`} disabled={!r.possible} className={n === r.n ? 'on' : ''} onClick={() => setPick(r.n)}>
          <b>{r.n}</b><small>sem{r.n === 1 ? '' : 's'}</small>
        </button>)}
      </div>
    </div>}

    {reach && <>
      <div className="need">
        <p className="need-num"><b>{fmt(route.need)}</b><span>SGPA{n > 1 ? ' each semester' : ' this semester'}</span></p>
        <p className="sub">{gradeMix(route.need)}</p>
      </div>
      <RouteMap now={plan.cgpa} target={target} stops={path.map((cgpa, i) => ({ semester: semester + i, cgpa }))} />
    </>}
  </section>
}

export default function Planner({ profile, setProfile }) {
  const [tab, setTab] = useState(() => handoff.plannerTab || 'plan')
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const needsPast = (Number(profile.semester) || 1) > 1 && calc.previousCredits === 0

  return <>
    <header className="page-head tabs-head">
      <div><h1>Planner</h1><p className="sub">Plan the road to your target.</p></div>
      <Seg label="Planner view" value={tab} onChange={(v) => { passTo({ plannerTab: null }); setTab(v) }}
        options={[{ value: 'plan', label: 'Your plan' }, { value: 'whatif', label: 'What if' }, { value: 'marks', label: 'This semester' }]} />
    </header>

    {needsPast && tab !== 'marks' ? <section className="panel empty empty-lg">
      <Mascot kind="sleepy" size={150} hop={false} alt="" />
      <h2>The planner needs a little history</h2>
      <p>Add your earlier SGPAs or your CGPA so far.</p>
      <Link to={PAGES.academic} className="btn btn-primary">Add past results</Link>
    </section>
      : tab === 'plan' ? <Plan profile={profile} setProfile={setProfile} />
        : <section className="panel pred-panel">
          {tab === 'whatif' ? <CgpaSimulator key={`${profile.semester}-${profile.courseDuration}`} profile={profile} /> : <SgpaSimulator profile={profile} />}
        </section>}
  </>
}
