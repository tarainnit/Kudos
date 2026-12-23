import { useState } from 'react'
import logo from '../assets/logo/logo.png'
import Link from './Link'
import { apiRequest } from '../lib/api'
import { useNav } from '../lib/nav'

const Shell = ({ title, lead, children }) => <main className="auth-page">
  <header className="landing-bar">
    <Link to="/" className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
    <Link to="/login" className="btn-text">Back to sign in</Link>
  </header>
  <section className="auth-card">
    <h1>{title}</h1>
    {lead && <p className="muted">{lead}</p>}
    {children}
  </section>
</main>

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setError(''); setBusy(true)
    try {
      const response = await apiRequest('/auth/forgot', { method: 'POST', auth: false, body: { email: email.trim() } })
      setSent(response.message)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  if (sent) return <Shell title="Check your email" lead={sent}>
    <p className="fine">Nothing there? Look in spam, or try again in a minute.</p>
    <Link to="/login" className="btn btn-primary btn-block">Back to sign in</Link>
  </Shell>

  return <Shell title="Forgot your password?" lead="Enter your email and we'll send you a link to choose a new one.">
    <form onSubmit={submit}>
      <label className="field"><span className="label">Email</span>
        <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
    </form>
  </Shell>
}

export function ResetPassword() {
  const { go } = useNav()
  const token = new URLSearchParams(window.location.search).get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (password !== confirm) return setError('Your passwords do not match.')
    setBusy(true)
    try {
      await apiRequest('/auth/reset', { method: 'POST', auth: false, body: { token, password } })
      setDone(true)
    } catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }

  if (!token) return <Shell title="This link isn't complete" lead="Open the link from your email again, or ask for a new one.">
    <Link to="/forgot-password" className="btn btn-primary btn-block">Get a new link</Link>
  </Shell>
  if (done) return <Shell title="Password updated" lead="You've been signed out everywhere. Sign in with your new password.">
    <button className="btn btn-primary btn-block" onClick={() => go('/login')}>Sign in</button>
  </Shell>

  return <Shell title="Choose a new password">
    <form onSubmit={submit}>
      <label className="field"><span className="label">New password</span>
        <input className="input" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required placeholder="At least 8 characters" /></label>
      <label className="field"><span className="label">Confirm new password</span>
        <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required /></label>
      {error && <p className="err" role="alert">{error}</p>}
      <button className="btn btn-primary btn-block" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Update password'}</button>
    </form>
  </Shell>
}
