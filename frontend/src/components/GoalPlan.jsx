import { useMemo } from 'react'
import smile from '../assets/mascot/smile.png'
import { fmt, goalPlan } from '../lib/academic'

const sems = (n) => `${n} semester${n === 1 ? '' : 's'}`

function describe(plan) {
  const { status, target, left } = plan
  if (status === 'above') {
    return {
      headline: `You're already above your ${fmt(target)} target.`,
      rows: plan.holdSgpa > 0 ? [['To stay there', `${fmt(plan.holdSgpa)}+ SGPA this semester`]] : [],
    }
  }
  if (status === 'now') {
    const rows = [['This semester', `${fmt(plan.fastestSgpa)}+ SGPA`]]
    if (left > 1) rows.push(['Or spread it out', `${sems(left)} · ${fmt(plan.graduationSgpa)}+ each`])
    return { headline: `You can reach ${fmt(target)} this semester.`, rows }
  }
  if (status === 'later') {
    const rows = [
      ['This semester alone', `needs ${plan.thisSemester.toFixed(1)}, which isn't possible`],
      ['Fastest route', `${sems(plan.fastest)} · ${fmt(plan.fastestSgpa)}+ each`],
    ]
    if (plan.fastest < left) rows.push(['By graduation', `${sems(left)} · ${fmt(plan.graduationSgpa)}+ each`])
    return { headline: `One semester isn't enough, but ${fmt(target)} is reachable.`, rows }
  }
  return {
    headline: `${fmt(target)} is out of reach by graduation.`,
    rows: [['Best possible', `${fmt(plan.best)} with a 10 every semester`]],
  }
}

export default function GoalPlan({ profile, compact = false }) {
  const plan = useMemo(() => goalPlan(profile), [profile])
  const { headline, rows } = describe(plan)
  return <div className={`goal-plan${compact ? ' compact' : ''}${plan.status === 'above' ? ' has-mascot' : ''}`}>
    {plan.status === 'above' && <img className="goal-mascot" src={smile} alt="" />}
    <p className="goal-headline">{headline}</p>
    {rows.length > 0 && <dl className="goal-rows">{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    <p className="fine">
      Assumes about {Math.round(plan.credits * 10) / 10} credits a semester
      {plan.creditsAssumed ? ' (a guess, so add this semester\'s subjects for a sharper answer)' : ''}. Each semester is a plain average of that SGPA.
    </p>
  </div>
}
