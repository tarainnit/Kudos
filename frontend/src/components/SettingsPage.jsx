import { useState } from 'react'

function SettingsPage({ email, onChangeEmail, onChangePassword, onLogout, profile }) {
  const [newEmail, setNewEmail] = useState(email || '')
  const [emailPassword, setEmailPassword] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [emailError, setEmailError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [busy, setBusy] = useState(false)

  const changeEmail = async (event) => {
    event.preventDefault()
    setEmailError(''); setEmailMessage(''); setBusy(true)
    try {
      await onChangeEmail(newEmail, emailPassword)
      setEmailMessage('Your email address has been updated.')
      setEmailPassword('')
    } catch (error) { setEmailError(error.message) }
    finally { setBusy(false) }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    setPasswordError(''); setPasswordMessage('')
    if (newPassword !== confirmPassword) return setPasswordError('Your new passwords do not match.')
    setBusy(true)
    try {
      await onChangePassword(currentPassword, newPassword)
      setPasswordMessage('Your password has been updated.')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
    } catch (error) { setPasswordError(error.message) }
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

  return <div className="workspace-page">
    <div className="section-page-heading"><div><span className="form-kicker">ACCOUNT PREFERENCES</span><h1>Settings</h1><p>Manage your sign-in details, password and account data.</p></div></div>
    <div className="settings-grid">
      <section className="panel form-panel">
        <div className="section-card-heading"><div><span className="form-kicker">SIGN-IN DETAILS</span><h2>Email address</h2></div></div>
        <p className="panel-intro">Your email is used to sign in to Kudos. Confirm the change with your current password.</p>
        <form onSubmit={changeEmail} className="settings-form"><label className="profile-field"><span>Current email</span><div className="profile-value">{email}</div></label><label className="profile-field"><span>New email address</span><input className="field-control" type="email" autoComplete="email" value={newEmail} onChange={(event) => setNewEmail(event.target.value)} required /></label><label className="profile-field"><span>Current password</span><input className="field-control" type="password" autoComplete="current-password" value={emailPassword} onChange={(event) => setEmailPassword(event.target.value)} required /></label>{emailError && <div className="form-error">{emailError}</div>}{emailMessage && <div className="inline-message">{emailMessage}</div>}<button className="secondary-action settings-action" type="submit" disabled={busy}>Update email</button></form>
      </section>
      <section className="panel form-panel">
        <div className="section-card-heading"><div><span className="form-kicker">ACCOUNT SECURITY</span><h2>Change password</h2></div></div>
        <form onSubmit={changePassword} className="settings-form"><label className="profile-field"><span>Current password</span><input className="field-control" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required /></label><label className="profile-field"><span>New password</span><input className="field-control" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required /></label><label className="profile-field"><span>Confirm new password</span><input className="field-control" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /></label>{passwordError && <div className="form-error">{passwordError}</div>}{passwordMessage && <div className="inline-message">{passwordMessage}</div>}<button className="secondary-action settings-action" type="submit" disabled={busy}>Change password</button></form>
      </section>
      <section className="panel form-panel data-panel">
        <div className="section-card-heading"><div><span className="form-kicker">YOUR INFORMATION</span><h2>Data & privacy</h2></div></div>
        <p className="panel-intro">Keep a copy of your academic profile, subjects, assessment marks and simulator values.</p>
        <button className="secondary-action settings-action" onClick={exportData}>Download my Kudos data <span>↓</span></button>
        <small className="helper-copy">This downloads a JSON backup to your device. It does not remove the data stored in your account.</small>
      </section>
      <section className="panel signout-panel">
        <div><span className="form-kicker">WHEN YOU'RE DONE</span><h2>Sign out of Kudos</h2><p>You'll need your email and password to sign in again.</p></div><button className="signout-button" onClick={onLogout}>Sign out <span>↗</span></button>
      </section>
    </div>
  </div>
}

export default SettingsPage
