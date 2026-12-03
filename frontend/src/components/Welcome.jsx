import logo from '../assets/logo/logo.png'
import mascot from '../assets/mascot/happy.png'
import Creator from './Creator'
import Link from './Link'

const STEPS = [
  ['Tell us where you are', 'Your course length, current semester and graduation year.'],
  ['Add your marks', 'Past semesters as SGPA and credits, then this semester\'s subjects and the marks you have so far.'],
  ['Set a target CGPA', 'Kudos tells you the SGPA you need and how many semesters it will take.'],
]

export default function Welcome() {
  return <main className="landing">
    <header className="landing-bar">
      <Link to="/" className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
      <nav>
        <a href="#how">How it works</a>
        <a href="#creator">About</a>
        <Link to="/login" className="btn-text">Sign in</Link>
        <Link to="/signup" className="btn btn-primary btn-sm">Get started</Link>
      </nav>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <h1>Find out what it takes to reach your <em>target CGPA</em>.</h1>
        <p>Add your past semesters and this semester's subjects. Kudos works out the SGPA you need, and how many semesters it will take to get there.</p>
        <div className="hero-actions">
          <Link to="/signup" className="btn btn-primary">Get started</Link>
          <Link to="/login" className="btn-text">I already have an account</Link>
        </div>
        <p className="fine">Free to use. Built for a 10-point, credit-weighted grading scale.</p>
      </div>
      <img src={mascot} className="hero-mascot" alt="Kudos mascot" />
    </section>

    <section className="landing-section" id="how">
      <h2>How it works</h2>
      <ol className="steps">
        {STEPS.map(([title, text], index) => <li key={title}><span>{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}
      </ol>
    </section>

    <section className="landing-section">
      <h2>What you get</h2>
      <ul className="plain-list">
        <li><strong>Your CGPA, weighted by credits.</strong> Subject grades come straight from the marks you enter.</li>
        <li><strong>A clear goal plan.</strong> The SGPA you need this semester and in every semester after it.</li>
        <li><strong>A what-if planner.</strong> Try different SGPAs for upcoming semesters and see where your CGPA lands.</li>
      </ul>
    </section>

    <Creator />

    <footer className="landing-foot">
      <span>Kudos</span>
      <Link to="/signup" className="btn-text">Start tracking</Link>
    </footer>
  </main>
}
