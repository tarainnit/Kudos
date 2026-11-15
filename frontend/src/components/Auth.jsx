import { useState } from 'react'
import logo from '../assets/logo/logo.png'

export default function Auth({ onBack, onSubmit, loading, serverError, initialMode = 'register' }) {
  const [mode, setMode] = useState(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (mode === 'register' && password !== confirmPassword) return setError('Your passwords do not match.')
    await onSubmit({ mode, email: email.trim(), password })
  }

  return (
    <main className="setup-shell auth-shell">
      <header className="setup-header">
        <button className="back-link" onClick={onBack}>← <span>Back to home</span></button>
        <a className="header-logo" href="#auth"><img src={logo} className="header-logo-image" alt=""/><span>Kudos<span className="brand-dot">.</span></span></a>
        <span className="setup-save">YOUR ACADEMIC SPACE</span>
      </header>
      <div className="auth-layout">
        <section className="auth-aside">
          <div className="setup-aside-kicker">A LITTLE MORE CLARITY</div>
          <h1>Your academic journey, all in one place.</h1>
          <p>Keep your actual performance, plans and progress together — and make your next academic move with confidence.</p>
          <div className="auth-aside-note"><span>✦</span><div><strong>Built around your college's grading system.</strong><small>Credit-weighted CGPA. Subject-level grades. Separate what-if planning.</small></div></div>
        </section>
        <section className="auth-card" id="auth">
          <div className="auth-tabs">
            <button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>Create account</button>
            <button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>Sign in</button>
          </div>
          <div className="form-kicker">{mode === 'register' ? 'START WITH KUDOS' : 'WELCOME BACK'}</div>
          <h2>{mode === 'register' ? 'Create your account.' : 'Good to see you again.'}</h2>
          <p className="form-intro">{mode === 'register' ? 'Your account keeps your academic profile and progress available across sessions.' : 'Sign in to pick up where you left off.'}</p>
          <form onSubmit={submit}>
            <label className="field-label" htmlFor="auth-email">Email address</label>
            <input id="auth-email" className="field-control" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" />
            <label className="field-label" htmlFor="auth-password">Password</label>
            <input id="auth-password" className="field-control" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required placeholder="At least 8 characters" />
            {mode === 'register' && <>
              <label className="field-label" htmlFor="auth-confirm">Confirm password</label>
              <input id="auth-confirm" className="field-control" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} required placeholder="Enter your password again" />
            </>}
            {(error || serverError) && <div className="form-error">{error || serverError}</div>}
            <button className="primary-action auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'register' ? 'Create my account' : 'Sign in'} <span>→</span></button>
          </form>
          <p className="auth-footnote">Your password is securely hashed before it is stored.</p>
        </section>
      </div>
    </main>
  )
}
