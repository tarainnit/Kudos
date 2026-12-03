import { useState } from 'react'

export default function SettingsPage({ email, onChangeEmail, onChangePassword, onLogout, profile }) {
  const [newEmail, setNewEmail] = useState(email || '')
  const [emailPassword, setEmailPassword] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [emailNote, setEmailNote] = useState({ ok: '', err: '' })
  const [passwordNote, setPasswordNote] = useState({ ok: '', err: '' })
  const [busy, setBusy] = useState(false)

  const submitEmail = async (event) => {
    event.preventDefault()
    setEmailNote({ ok: '', err: '' }); setBusy(true)
    try { await onChangeEmail(newEmail, emailPassword); setEmailNote({ ok: 'Email updated.', err: '' }); setEmailPassword('') }
    catch (error) { setEmailNote({ ok: '', err: error.message }) }
    finally { setBusy(false) }
  }

  const submitPassword = async (event) => {
    event.preventDefault()
    setPasswordNote({ ok: '', err: '' })
    if (newPassword !== confirmPassword) return setPasswordNote({ ok: '', err: 'Your new passwords do not match.' })
    setBusy(true)
    try {
      await onChangePassword(currentPassword, newPassword)
      setPasswordNote({ ok: 'Password updated. Other devices have been signed out.', err: '' })
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch (error) { setPasswordNote({ ok: '', err: error.message }) }
    finally { setBusy(false) }
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), email, profile }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'kudos-academic-data.json'
    link.click()
    URL.revokeObjectURL(url)
  }

  return <div className="stack-lg">
    <header className="page-head"><h1>Settings</h1><p>Your sign-in details and account data.</p></header>

    <section className="card">
      <h2>Email</h2>
      <form className="stack" onSubmit={submitEmail}>
        <label className="field"><span className="label">Email address</span>
          <input className="input" type="email" autoComplete="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required /></label>
        <label className="field"><span className="label">Current password</span>
          <input className="input" type="password" autoComplete="current-password" value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} required /></label>
        {emailNote.ok && <p className="ok">{emailNote.ok}</p>}{emailNote.err && <p className="err" role="alert">{emailNote.err}</p>}
        <div><button className="btn btn-quiet" type="submit" disabled={busy}>Update email</button></div>
      </form>
    </section>

    <section className="card">
      <h2>Password</h2>
      <form className="stack" onSubmit={submitPassword}>
        <label className="field"><span className="label">Current password</span>
          <input className="input" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required /></label>
        <div className="grid2">
          <label className="field"><span className="label">New password</span>
            <input className="input" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required /></label>
          <label className="field"><span className="label">Confirm new password</span>
            <input className="input" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required /></label>
        </div>
        {passwordNote.ok && <p className="ok">{passwordNote.ok}</p>}{passwordNote.err && <p className="err" role="alert">{passwordNote.err}</p>}
        <div><button className="btn btn-quiet" type="submit" disabled={busy}>Update password</button></div>
      </form>
    </section>

    <section className="card stack">
      <h2>Your data</h2>
      <p className="muted">Download a backup of your profile, subjects and marks. This doesn't delete anything from your account.</p>
      <div><button className="btn btn-quiet" onClick={exportData}>Download my data</button></div>
    </section>

    <section className="card split-row">
      <div><h2>Sign out</h2><p className="muted">You'll need your email and password to come back.</p></div>
      <button className="btn btn-quiet" onClick={onLogout}>Sign out</button>
    </section>
  </div>
}
