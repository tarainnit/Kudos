import { useMemo, useState } from 'react'
import { Chip, Icon, Mascot, Ring, GradeBadge, Seg } from './ui'
import Ruler from './Ruler'
import SemesterChart, { ChartTable } from './SemesterChart'
import { useNav, passTo, PAGES } from '../lib/nav'
import {
  GRADE_BANDS, academicYearFor, assessmentAims, calculateProfile, fmt, goalPlan, routePath, semesterHistory, subjectAssessment,
} from '../lib/academic'

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
function Num({ value, className = '' }) {
  const [whole, decimals] = fmt(value).split('.')
  return <span className={`bignum ${className}`}><span className="i">{whole}</span><span className="d">.{decimals}</span></span>
}
const sems = (n) => `${n} semester${n === 1 ? '' : 's'}`

// How many semesters in a row the SGPA has gone up.
function risingRun(history) {
  if (history.length < 2) return 0
  let n = 1
  for (let i = history.length - 1; i > 0 && history[i].sgpa > history[i - 1].sgpa; i -= 1) n += 1
  return n
}

function makeNotes({ history, rows, plan, target, empty }) {
  const notes = []
  const run = risingRun(history)
  if (run >= 3) notes.push({ tone: 'green', icon: 'trend', title: `Your SGPA has risen ${run} semesters in a row`, body: `From ${fmt(history[history.length - run].sgpa)} to ${fmt(history[history.length - 1].sgpa)}.` })

  // The subject where the grade you want leans hardest on the marks still to come.
  const stretch = rows
    .filter(({ subject, summary }) => !summary.complete && subject.targetGrade && summary.missing.length === 1)
    .map(({ subject, summary }) => {
      const field = summary.missing[0]
      const hit = assessmentAims(subject, subject.targetGrade)
      return { subject, field, need: hit.aims[field.key], reachable: hit.reachable }
    })
    .filter((x) => x.reachable && x.need / x.field.max >= 0.8)
    .sort((a, b) => b.need / b.field.max - a.need / a.field.max)[0]
  if (stretch) {
    const lower = GRADE_BANDS[GRADE_BANDS.findIndex((b) => b.grade === stretch.subject.targetGrade) + 1]
    const alt = lower && lower.grade !== 'F' ? assessmentAims(stretch.subject, lower.grade) : null
    notes.push({
      tone: 'amber', icon: 'target',
      title: `${stretch.subject.name || 'A subject'} needs ${stretch.need} of ${stretch.field.max} in the ${stretch.field.label.toLowerCase()} for ${stretch.subject.targetGrade}`,
      body: alt?.reachable ? `${lower.grade} needs ${alt.aims[stretch.field.key]}.` : 'That is a tall order, so it is worth planning for.',
      action: { label: 'See what each grade needs', to: PAGES.subjects },
    })
  }
  const blank = rows.filter(({ summary }) => summary.enteredCount === 0)
  if (blank.length) notes.push({ tone: 'lav', icon: 'info', title: `${blank.map(({ subject }) => subject.name || 'A subject').join(' and ')} ${blank.length > 1 ? 'have' : 'has'} no marks yet`, body: 'Add marks as you get them and the SGPA fills in.' })
  if (empty) return notes.slice(0, 4)
  if (plan.status === 'out') notes.push({ tone: 'lav', icon: 'flag', title: `${fmt(target)} is out of reach by graduation`, body: 'Try a lower target in the Planner.', action: { label: 'Open the planner', to: PAGES.planner } })
  else if (plan.status !== 'above') notes.push({ tone: 'lav', icon: 'flag', title: `${fmt(plan.graduationSgpa)} a semester reaches ${fmt(target)}`, body: `Averaged over your last ${sems(plan.left)}.`, action: { label: 'Open the planner', to: PAGES.planner } })
  return notes.slice(0, 4)
}

const CHEER_KEY = 'kudos:cheer'
const cheered = () => { try { return Number(window.localStorage.getItem(CHEER_KEY)) || 0 } catch { return 0 } }

export default function Overview({ profile, prefs }) {
  const { go } = useNav()
  const calc = useMemo(() => calculateProfile(profile), [profile])
  const plan = useMemo(() => goalPlan(profile), [profile])
  const history = useMemo(() => semesterHistory(profile), [profile])
  const subjects = useMemo(() => profile.subjects || [], [profile.subjects])
  const rows = useMemo(() => subjects.map((subject) => ({ subject, summary: subjectAssessment(subject) })), [subjects])
  const [show, setShow] = useState('both')
  const [view, setView] = useState('chart')
  const [sel, setSel] = useState(null)
  const [seenRun, setSeenRun] = useState(cheered)

  const target = Number(profile.targetCgpa) || 0
  const semester = Number(profile.semester) || 1
  const total = (Number(profile.courseDuration) || 4) * 2
  const firstName = (profile.name || '').trim().split(' ')[0]
  const cgpa = calc.cgpa
  const empty = cgpa === null
  const run = risingRun(history)
  const graded = rows.filter(({ summary }) => summary.complete).length
  const prev = history.length > 1 ? history[history.length - 2].cgpa : null
  const best = history.length ? history.reduce((b, h) => (h.sgpa > b.sgpa ? h : b)) : null
  const notes = useMemo(() => makeNotes({ history, rows, plan, target, empty }), [history, rows, plan, target, empty])
  const bubble = notes.find((n) => n.tone === 'amber') || notes[0]

  const chartRows = useMemo(() => {
    const path = plan.status === 'out' ? [] : routePath(plan, plan.left, plan.graduationSgpa)
    const out = history.map((h) => ({ sem: h.sem, state: 'done', sgpa: h.sgpa, cgpa: h.cgpa }))
    for (let k = 0; k < plan.left; k += 1) {
      out.push({ sem: semester + k, state: k === 0 ? 'current' : 'future', sgpa: k === 0 && calc.currentSgpa !== null ? calc.currentSgpa : undefined, pcgpa: path[k] })
    }
    return out
  }, [history, plan, semester, calc.currentSgpa])

  const detail = (() => {
    const r = sel !== null ? chartRows[sel] : null
    if (!r) return 'Select a semester to see how it went.'
    if (r.state === 'done') { const h = history.find((x) => x.sem === r.sem); return `Semester ${r.sem}: SGPA ${fmt(r.sgpa)} over ${h.credits} credits, and your CGPA became ${fmt(r.cgpa)}.` }
    if (r.state === 'current') return `Semester ${r.sem} is in progress, with ${graded} of ${subjects.length} subjects graded so far.`
    return plan.status === 'out' ? `Semester ${r.sem} is still ahead.` : `Semester ${r.sem} is still ahead. A steady ${fmt(plan.graduationSgpa)} SGPA from here lands on ${fmt(target)}.`
  })()

  const planLine = plan.status === 'above' ? `You're above ${fmt(target)} right now. A semester at ${fmt(plan.holdSgpa)} or higher keeps you there.`
    : plan.status === 'out' ? `${fmt(target)} is out of reach by graduation. The best you can finish on is ${fmt(plan.best)}.`
      : `A steady ${fmt(plan.graduationSgpa)} SGPA over your last ${sems(plan.left)} gets you to ${fmt(target)}.`

  const open = (index) => { passTo({ openSubject: index }); go(PAGES.subjects) }
  const finish = () => { passTo({ finish: true }); go(PAGES.subjects) }
  const dismissCheer = () => { setSeenRun(run); try { window.localStorage.setItem(CHEER_KEY, String(run)) } catch { /* ignore */ } }
  const showCheer = !empty && prefs.celebrations && run >= 3 && seenRun < run
  const needsPast = empty && semester > 1

  return <>
    <header className="greet">
      <div>
        <h1>{greeting()}{firstName ? `, ${firstName}` : ''}</h1>
        <p className="sub">Semester {semester} of {total}, {academicYearFor(profile)}</p>
      </div>
      <div className="greet-mascot">
        {prefs.reactions && bubble && <p className="bubble" role="note">{bubble.title}.</p>}
        <Mascot kind="wink" size={92} alt="Kudos mascot, winking" />
      </div>
    </header>

    <div className="ov-grid">
      {empty ? (
        <section className="cgpa-hero hero-welcome">
          <div className="welcome-copy">
            <h2>{needsPast ? 'Add your past results to get started' : `Welcome${firstName ? `, ${firstName}` : ''}. Let's get your first semester in.`}</h2>
            <p>{needsPast ? 'Kudos needs your earlier SGPAs, or your CGPA so far, to show where you stand and what you need next.' : 'Add your subjects, drop in marks as they arrive, and Kudos will show where your CGPA is heading.'}</p>
            <ol className="welcome-steps">
              <li className={subjects.length ? 'done' : ''}><span>{subjects.length ? <Icon name="check" size={14} /> : 1}</span>Add this semester's subjects</li>
              <li className={rows.some(({ summary }) => summary.enteredCount) ? 'done' : ''}><span>{rows.some(({ summary }) => summary.enteredCount) ? <Icon name="check" size={14} /> : 2}</span>Enter marks as you get them</li>
              <li><span>3</span>Check the CGPA you're aiming for</li>
            </ol>
            {needsPast
              ? <button className="btn btn-pink" onClick={() => go(PAGES.academic)}><Icon name="book" size={18} />Add past results</button>
              : <button className="btn btn-pink" onClick={() => go(PAGES.subjects)}><Icon name="plus" size={18} />{subjects.length ? 'Enter marks' : 'Add your subjects'}</button>}
          </div>
          <Mascot kind="happy" size={190} className="welcome-mascot" alt="Kudos mascot, smiling" />
        </section>
      ) : (
        <section className="cgpa-hero" aria-label="CGPA and target">
          <div className="hero-top">
            <div>
              <p className="hero-label">CGPA</p>
              <Num value={cgpa} className="hero-num" />
              {prev !== null && <p className="hero-delta"><Chip tone="green" icon="trend">{cgpa >= prev ? '+' : ''}{fmt(cgpa - prev)}</Chip><span>since semester {history[history.length - 2].sem}</span></p>}
            </div>
            <div className="hero-target">
              <p className="hero-label">Target</p>
              <Num value={target} className="target-num" />
              <p className="togo">{cgpa >= target ? 'Reached' : `${fmt(target - cgpa)} to go`}</p>
            </div>
          </div>
          <Ruler current={cgpa} target={target} past={history.length ? history.map((h) => h.cgpa) : [cgpa]} />
          <div className="hero-plan">
            <p>{planLine}</p>
            <button className="btn btn-light btn-sm" onClick={() => go(PAGES.planner)}>See the plan<Icon name="chevR" size={16} /></button>
          </div>
        </section>
      )}

      <section className="ledger" aria-label="Semester figures">
        <div className="ledger-row">
          <p className="l-label">This semester's SGPA</p>
          <p className="l-val">{calc.currentSgpa !== null ? fmt(calc.currentSgpa) : '–'}</p>
          <p className="l-note">{subjects.length ? `${graded} of ${subjects.length} subjects graded` : 'Appears once a subject is graded'}</p>
        </div>
        <div className="ledger-row">
          <p className="l-label">Credits completed</p>
          <p className="l-val">{calc.previousCredits ? Math.round(calc.previousCredits * 10) / 10 : '–'}</p>
          <p className="l-note">{calc.previousCredits ? `Before semester ${semester}` : 'Add your past results to see this'}</p>
        </div>
        <div className="ledger-row">
          <p className="l-label">Best semester</p>
          <p className="l-val">{best ? fmt(best.sgpa) : '–'}</p>
          <p className="l-note">{best ? `Semester ${best.sem}` : 'Your first one will show up here'}</p>
        </div>
      </section>

      <section className="panel chart-panel">
        <div className="panel-head">
          <div><h2>Progress</h2><p className="sub">SGPA and CGPA by semester</p></div>
          {history.length > 0 && <div className="panel-tools">
            <Seg label="Series" value={show} onChange={setShow} options={[{ value: 'both', label: 'Both' }, { value: 'sgpa', label: 'SGPA' }, { value: 'cgpa', label: 'CGPA' }]} />
            <button className={`icon-btn${view === 'table' ? ' on' : ''}`} aria-pressed={view === 'table'} aria-label="View as table" title="View as table" onClick={() => setView(view === 'table' ? 'chart' : 'table')}><Icon name="table" size={18} /></button>
          </div>}
        </div>
        {history.length === 0 ? (
          <div className="empty">
            <Mascot kind="sleepy" size={112} hop={false} alt="" />
            <h3>Nothing to chart yet</h3>
            <p>{profile.historyMode === 'cgpa' && !empty ? 'You entered a single CGPA, so there are no semesters to plot. Add them one by one and the trend appears here.' : 'Once you have a finished semester, its SGPA and your running CGPA show up here, with a projection towards your target.'}</p>
            {profile.historyMode === 'cgpa' && !empty && <button className="btn btn-soft btn-sm" onClick={() => go(PAGES.academic)}>Add semesters</button>}
          </div>
        ) : view === 'table' ? <ChartTable rows={chartRows} target={target} /> : <>
          <SemesterChart rows={chartRows} target={target} show={show} selected={sel} onSelect={(i) => setSel(sel === i ? null : i)} />
          <p className="detail" aria-live="polite">{detail}</p>
        </>}
      </section>

      <section className="panel cur">
        <div className="panel-head">
          <div><h2>Current subjects</h2><p className="sub">{subjects.length ? `${Math.round(calc.currentCredits * 10) / 10} credits across ${subjects.length} subjects` : 'Nothing added yet'}</p></div>
          <button className="btn btn-soft btn-sm" onClick={() => go(PAGES.subjects)}>Open subjects<Icon name="chevR" size={16} /></button>
        </div>
        {subjects.length === 0 ? (
          <div className="empty empty-sm">
            <Mascot kind="sleepy" size={84} hop={false} alt="" />
            <p>No subjects yet. Add the ones you're taking this semester.</p>
            <button className="btn btn-primary btn-sm" onClick={() => go(PAGES.subjects)}><Icon name="plus" size={16} />Add a subject</button>
          </div>
        ) : (
          <ul className="subj-list">
            {rows.map(({ subject, summary }, index) => {
              const hit = !summary.complete && subject.targetGrade ? assessmentAims(subject, subject.targetGrade) : null
              const one = summary.missing.length === 1 ? summary.missing[0] : null
              return <li key={index}>
                <button className="subj-row" onClick={() => open(index)}>
                  <span className="subj-main">
                    <b>{subject.name || 'Untitled subject'}</b>
                    <small>{subject.credits || '?'} credits{summary.complete ? `, ${summary.marks.toFixed(1)} out of 100, ${summary.grade.max} grade points` : ''}{hit ? `, ${hit.reachable ? `${subject.targetGrade} needs ${one ? `${hit.aims[one.key]} in the ${one.label.toLowerCase()}` : `${Math.ceil(hit.gap)} more`}` : `${subject.targetGrade} is out of reach`}` : ''}</small>
                  </span>
                  {summary.complete ? <GradeBadge grade={summary.grade.grade} /> : <Ring done={summary.enteredCount} total={summary.fields.length} />}
                  <Icon name="chevR" size={16} className="row-chev" />
                </button>
              </li>
            })}
          </ul>
        )}
      </section>

      <div className="side-col">
        <aside className="notes" aria-label="Insights">
          <h2 className="italic-title">Worth knowing</h2>
          {notes.length === 0 ? <p className="muted">Insights appear once you have a semester or two on the board.</p> : (
            <ul>
              {notes.map((n, i) => <li key={i} className={`note note-${n.tone}`}>
                <span className="note-ico"><Icon name={n.icon} size={18} /></span>
                <div>
                  <p className="note-title">{n.title}</p>
                  <p className="note-body">{n.body}</p>
                  {n.action && <button className="link" onClick={() => go(n.action.to)}>{n.action.label}<Icon name="chevR" size={14} /></button>}
                </div>
              </li>)}
            </ul>
          )}
        </aside>

        <section className="actions" aria-label="Quick actions">
          {showCheer && (
            <div className="cheer">
              <Mascot kind="smile" size={74} alt="" />
              <div>
                <h3>{run} semesters, {run - 1} improvements</h3>
                <p>Your SGPA has gone up every single semester. That is rare, so enjoy it.</p>
                <button className="link" onClick={dismissCheer}>Thanks, Kudos</button>
              </div>
            </div>
          )}
          <h2>Jump back in</h2>
          <div className="action-list">
            <button className="act act-primary" onClick={() => go(PAGES.subjects)}><span><Icon name="edit" size={18} /></span><b>Enter marks</b><small>Add what you've received</small></button>
            <button className="act" onClick={() => { passTo({ plannerTab: 'whatif' }); go(PAGES.planner) }}><span><Icon name="sliders" size={18} /></span><b>Try a what-if</b><small>Slide SGPAs, see your CGPA</small></button>
            <button className="act" onClick={() => go(PAGES.planner)}><span><Icon name="route" size={18} /></span><b>Check your plan</b><small>What each semester needs</small></button>
            <button className="act" onClick={finish} disabled={!subjects.length}><span><Icon name="flag" size={18} /></span><b>Finish semester</b><small>Save it and move on</small></button>
          </div>
        </section>
      </div>
    </div>
  </>
}
