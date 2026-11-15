import logo from "../assets/logo/logo.png"
import mascot from "../assets/mascot/happy.png"
import AboutKudos from "./AboutKudos"
import Features from "./Features"
import HowItWorks from "./HowItWorks"
import Creator from "./Creator"

function Welcome({ onGetStarted, onLogin }) {
  return (
    <main className="landing-page">
      <header className="header">
        <a className="header-logo" href="#top" aria-label="Kudos home">
          <img src={logo} className="header-logo-image" alt="" />
          <span>Kudos<span className="brand-dot">.</span></span>
        </a>
        <nav className="nav" aria-label="Main navigation">
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
          <button className="login-button" onClick={onLogin}>Sign in</button>
          <button className="nav-cta" onClick={onGetStarted}>Get started <span>↗</span></button>
        </nav>
      </header>

      <section className="hero" id="top">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-star">✳</span> YOUR ACADEMIC SIDEKICK</div>
          <h1>Your grades.<br /><span>Your goals.</span> Your growth.</h1>
          <p className="description">Make sense of your scores, keep an eye on your CGPA, and figure out what it takes to reach your next big goal.</p>
          <div className="hero-actions">
            <button className="get-started-button" onClick={onGetStarted}>Get started for free <span>→</span></button>
            <a className="text-link" href="#how-it-works">See how it works <span>↓</span></a>
          </div>
          <div className="hero-note"><span className="note-icon">♡</span> A little less grade anxiety. A little more clarity.</div>
        </div>
        <div className="hero-art" aria-label="Kudos academic progress illustration">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="floating-chip chip-top"><span>✦</span> Goal getter</div>
          <div className="score-card">
            <div className="score-card-top"><span>YOUR CGPA</span><span className="live-dot">● LIVE TRACKING</span></div>
            <div className="score-number">8.42<span>/10</span></div>
            <div className="score-trend">↗ 0.24 <span>this semester</span></div>
            <div className="score-bar"><span /></div>
            <div className="score-card-bottom"><span>Keep that momentum</span><span>♡</span></div>
          </div>
          <img src={mascot} className="hero-mascot" alt="Kudos mascot" />
          <div className="floating-chip chip-bottom">✧ One step at a time</div>
          <div className="sparkle sparkle-one">✳</div><div className="sparkle sparkle-two">✦</div>
        </div>
        <div className="hero-scroll">SCROLL TO EXPLORE <span>↓</span></div>
      </section>

      <AboutKudos />
      <Features />
      <HowItWorks />
      <Creator />
      <footer className="site-footer"><span>♡ KUDOS</span><span>Made for the journey, not just the grades.</span><button onClick={onGetStarted}>Start tracking <span>→</span></button></footer>
    </main>
  )
}

export default Welcome
