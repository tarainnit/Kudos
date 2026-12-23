import { useState } from 'react'
import logo from '../assets/logo/logo.png'
import Link from './Link'
import { useNav } from '../lib/nav'

export default function Auth({ mode, onSubmit, loading, serverError, onModeChange }) {
  const { go } = useNav()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const register = mode === 'register'

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (register && password !== confirm) return setError('Your passwords do not match.')
    await onSubmit({ mode, email: email.trim(), password })
  }
  const switchMode = () => { setError(''); onModeChange(); go(register ? '/login' : '/signup') }

  return <main className="auth-page">
    <header className="landing-bar">
      <Link to="/" className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
      <Link to="/" className="btn-text">Back to home</Link>
    </header>
    <section className="auth-card">
      <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted">{register ? 'Your profile and marks are saved to your account.' : 'Sign in to pick up where you left off.'}</p>
      <form onSubmit={submit}>
        <label className="field"><span className="label">Email</span>
          <input className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label>
        <label className="field"><span className="label">Password</span>
          <input className="input" type="password" autoComplete={register ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required placeholder="At least 8 characters" /></label>
        {register && <label className="field"><span className="label">Confirm password</span>
          <input className="input" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} minLength={8} required /></label>}
        {(error || serverError) && <p className="err" role="alert">{error || serverError}</p>}
        {!register && <p className="forgot"><Link to="/forgot-password" className="btn-text">Forgot password?</Link></p>}
        <button className="btn btn-primary btn-block" type="submit" disabled={loading}>{loading ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      </form>
      <p className="switch">{register ? 'Already have an account?' : 'New to Kudos?'} <button type="button" className="btn-text" onClick={switchMode}>{register ? 'Sign in' : 'Create an account'}</button></p>
    </section>
  </main>
}
