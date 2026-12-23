import { useState } from 'react'
import Link from './Link'
import { GradeBadge, Icon, Mascot } from './ui'
import { PAGES } from '../lib/nav'
import { baselineBefore, fmt, marksText, semesterRecords } from '../lib/academic'

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

function Detail({ record }) {
  if (!record.subjects) return null
  if (record.subjects.length === 0) return <p className="hist-note">No subjects were saved for this semester.</p>
  return <div className="hist-body">
    <table className="data-table">
      <thead><tr><th>Subject</th><th className="num">Credits</th><th className="num">Total</th><th className="num">GP</th><th className="num">Grade</th></tr></thead>
      <tbody>
        {record.subjects.map((subject, i) => <tr key={i}>
          <th scope="row">{subject.name || 'Untitled subject'}</th>
          <td className="num">{subject.credits || '–'}</td>
          <td className="num">{subject.marks !== null ? marksText(subject.marks) : '–'}</td>
          <td className="num">{subject.band ? subject.band.max : '–'}</td>
          <td className="num">{subject.band ? <GradeBadge grade={subject.band.grade} /> : '–'}{subject.assumed && <span className="assumed">assumed</span>}</td>
        </tr>)}
      </tbody>
    </table>
  </div>
}

export default function HistoryPage({ profile }) {
  const records = semesterRecords(profile).reverse()
  const base = baselineBefore(profile)
  const [open, setOpen] = useState(() => new Set())
  const toggle = (sem) => setOpen((cur) => { const next = new Set(cur); if (next.has(sem)) next.delete(sem); else next.add(sem); return next })

  return <>
    <header className="page-head">
      <div><h1>History</h1><p className="sub">Your finished semesters.</p></div>
    </header>

    {records.length === 0 && !base ? (
      <section className="panel empty empty-lg">
        <Mascot kind="sleepy" size={150} hop={false} alt="" />
        <h2>No finished semesters yet</h2>
        <p>When you finish a semester, its subjects, marks and grades are kept here.</p>
        <Link to={PAGES.subjects} className="btn btn-primary">Go to subjects</Link>
      </section>
    ) : <div className="hist-list">
      {records.map((record) => {
        const detailed = record.subjects !== null
        const isOpen = open.has(record.sem)
        const head = <>
          <div>
            <h2>Semester {record.sem}</h2>
            <p className="sub">{record.credits !== null ? `${fmt(record.credits, 0)} credits` : ''}{detailed ? `${record.credits !== null ? ', ' : ''}${plural(record.subjects.length, 'subject')}` : record.credits !== null ? ', no subject details' : 'No details'}</p>
          </div>
          <div className="hist-num"><b>{record.sgpa !== null ? fmt(record.sgpa) : '–'}</b><small>SGPA</small></div>
          {detailed ? <Icon name="chevR" size={18} className="hist-chev" /> : <div className="hist-num hist-cgpa"><b>{record.cgpa !== null ? fmt(record.cgpa) : '–'}</b><small>CGPA</small></div>}
        </>
        return <article key={record.sem} className={`hist-item${isOpen ? ' is-open' : ''}`}>
          {detailed
            ? <button className="hist-head" aria-expanded={isOpen} onClick={() => toggle(record.sem)}>{head}</button>
            : <div className="hist-head">{head}</div>}
          {detailed && isOpen && <Detail record={record} />}
        </article>
      })}
      {base && <p className="hist-base"><Icon name="info" size={18} />Before semester {base.upTo + 1}: CGPA {fmt(base.cgpa)} over {fmt(base.credits, 0)} credits. No subject details.</p>}
    </div>}
  </>
}
