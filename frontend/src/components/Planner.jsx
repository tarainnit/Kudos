import { useMemo, useState } from 'react'
import CgpaSimulator from './CgpaSimulator'
import SgpaSimulator from './SgpaSimulator'
import Link from './Link'
import { Chip, Icon, Mascot, Seg, Stepper } from './ui'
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

  return <div className="plan-grid">
    <section className="panel target-panel">
      <div className="target-row">
        <div><h2>Your target CGPA</h2><p className="sub">{plan.cgpa !== null ? `Now at ${fmt(plan.cgpa)}` : 'Set a goal'}</p></div>
        <Stepper label="target CGPA" value={target} step={0.1} min={1} max={10} format={(v) => v.toFixed(2)} onChange={(v) => setProfile((cur) => ({ ...cur, targetCgpa: String(v) }))} />
      </div>
      <p className="verdict">
        {plan.status === 'above' ? <><Chip tone="green" icon="check">Already there</Chip>You're above {fmt(target)}. A semester at {fmt(plan.holdSgpa)} or higher keeps you there.</>
          : fastest ? <>{fastest.n === 1 ? <>You can reach <b>{fmt(target)}</b> this semester</> : <>You can reach <b>{fmt(target)}</b> in {sems(fastest.n)}</>}{fastest.n < plan.left ? `, or take your time and spread it over ${plan.left}.` : '.'}</>
            : <><b>{fmt(target)}</b> is out of reach by graduation. Even a 10 every semester ends at {fmt(plan.best)}.</>}
      </p>
    </section>

    <aside className="panel assume">
      <h2>Assumptions</h2>
      <div className="assume-row">
        <div><b>Credits per semester</b>{plan.creditsAssumed && <p className="sub">A guess for now</p>}</div>
        <Stepper label="credits per semester" value={Math.round(plan.credits)} min={10} max={40} onChange={setCredits} />
      </div>
      
    </aside>

    {plan.status !== 'above' && <section className="panel routes-panel">
      <h2>Pick a pace</h2>
      <p className="sub">Faster means a higher SGPA each semester.</p>
      <div className="routes" role="radiogroup" aria-label="How many semesters to reach your target">
        {plan.routes.map((r) => <button key={r.n} role="radio" aria-checked={n === r.n} disabled={!r.possible} className={`route${n === r.n ? ' on' : ''}`} onClick={() => setPick(r.n)}>
          <span className="route-n">{sems(r.n)}</span>
          <span className="route-v">{r.possible ? <>{fmt(r.need)}<small> each</small></> : <small>out of reach</small>}</span>
          {r.possible && fastest.n === r.n && r.n !== plan.left && <Chip tone="pink">Fastest</Chip>}
          {r.n === plan.left && r.possible && <Chip tone="lav">Gentlest</Chip>}
        </button>)}
      </div>
    </section>}

    {route?.possible && plan.status !== 'above' && <section className="panel path-panel">
      <h2>{n === 1 ? 'This semester' : `The next ${n} semesters`}</h2>
      <p className="sub">{gradeMix(route.need)}</p>
      <ol className="path">
        {path.map((cgpa, i) => <li key={i} className={i === path.length - 1 ? 'last' : ''}>
          <span className="path-sem">Semester {semester + i}</span>
          <span className="path-need">{fmt(route.need)}<small> SGPA</small></span>
          <span className="path-cgpa">CGPA {fmt(cgpa)}</span>
          {i === path.length - 1 && <span className="path-goal"><Icon name="flag" size={15} />{fmt(target)} reached</span>}
        </li>)}
      </ol>
    </section>}
  </div>
}

export default function Planner({ profile, setProfile }) {
  const [tab, setTab] = useState(() => handoff.plannerTab || 'plan')
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const needsPast = (Number(profile.semester) || 1) > 1 && calc.previousCredits === 0

  return <>
    <header className="page-head">
      <div><h1>Planner</h1><p className="sub">Plan the road to your target.</p></div>
      <Seg label="Planner view" value={tab} onChange={(v) => { passTo({ plannerTab: null }); setTab(v) }}
        options={[{ value: 'plan', label: 'Your plan' }, { value: 'whatif', label: 'Upcoming semesters' }, { value: 'marks', label: "This semester's marks" }]} />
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
