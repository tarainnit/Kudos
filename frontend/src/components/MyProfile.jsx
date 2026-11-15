import { useRef, useState } from 'react'
import { academicYearFor } from '../lib/academic'

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''

function MyProfile({ profile, setProfile, email, onSave, saving, onNavigate }) {
  const [editing, setEditing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef(null)
  const initials = (profile.name || email || 'K').trim().slice(0, 1).toUpperCase()
  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }))
  const updateSemester = (value) => setProfile((current) => ({
    ...current,
    semester: value,
    ...(current.historyMode === 'semesters' ? { previousSemesters: Array.from({ length: Math.max(0, Number(value) - 1) }, (_, index) => current.previousSemesters[index] || { sgpa: '', credits: '' }) } : {}),
  }))

  const uploadPicture = async (file) => {
    setUploadError('')
    setMessage('')
    if (!file) return
    if (!file.type.startsWith('image/')) return setUploadError('Choose an image file.')
    if (file.size > 5 * 1024 * 1024) return setUploadError('Choose an image smaller than 5 MB.')
    if (!CLOUD_NAME || !UPLOAD_PRESET) return setUploadError('Cloud image upload is not configured yet. Add the Cloudinary settings in frontend/.env, or paste an image URL below.')
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', UPLOAD_PRESET)
      formData.append('folder', 'kudos/profile-images')
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, { method: 'POST', body: formData })
      const data = await response.json()
      if (!response.ok || !data.secure_url) throw new Error(data.error?.message || 'The image could not be uploaded.')
      update('avatarUrl', data.secure_url)
      setMessage('Profile picture uploaded. Save your profile to keep it.')
    } catch (error) {
      setUploadError(error.message || 'The image could not be uploaded.')
    } finally {
      setUploading(false)
    }
  }

  const save = async () => {
    const ok = await onSave()
    if (ok !== false) {
      setEditing(false)
      setMessage('Profile details saved.')
    }
  }

  return <div className="workspace-page">
    <div className="section-page-heading"><div><span className="form-kicker">YOUR ACCOUNT</span><h1>My profile</h1><p>Your personal details and academic identity in one place.</p></div>{!editing && <button className="primary-action" onClick={() => { setEditing(true); setMessage('') }}>Edit profile <span>↗</span></button>}</div>
    <section className="panel profile-hero-card">
      <div className="profile-photo-wrap">{profile.avatarUrl ? <img className="profile-photo" src={profile.avatarUrl} alt="Profile" /> : <div className="profile-photo initials-photo">{initials}</div>}{editing && <button className="photo-edit-button" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? 'Uploading…' : 'Change photo'}</button>}<input ref={fileRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => uploadPicture(event.target.files?.[0])}/></div>
      <div className="profile-hero-copy"><span className="form-kicker">KUDOS MEMBER</span><h2>{profile.name || 'Your name'}</h2><p>{email}</p><span className="profile-semester-label">Semester {profile.semester} · Academic year {academicYearFor(profile)}</span></div>
    </section>
    {(message || uploadError) && <div className={uploadError ? 'inline-message error-message' : 'inline-message'}>{uploadError || message}</div>}
    <div className="profile-details-grid">
      <section className="panel form-panel">
        <div className="section-card-heading"><div><span className="form-kicker">PERSONAL INFORMATION</span><h2>About you</h2></div></div>
        <label className="profile-field"><span>Full name</span>{editing ? <input className="field-control" value={profile.name} onChange={(event) => update('name', event.target.value)} maxLength={60}/> : <div className="profile-value">{profile.name || 'Not added yet'}</div>}</label>
        <label className="profile-field"><span>Email address</span><div className="profile-value email-value">{email || 'Not available'} <button className="inline-text-button" onClick={() => onNavigate('settings')}>Manage in settings</button></div></label>
        {editing && <label className="profile-field"><span>Profile picture URL</span><input className="field-control" type="url" value={profile.avatarUrl || ''} onChange={(event) => update('avatarUrl', event.target.value)} placeholder="https://…" /></label>}
      </section>
      <section className="panel form-panel">
        <div className="section-card-heading"><div><span className="form-kicker">ACADEMIC IDENTITY</span><h2>Your course</h2></div></div>
        <div className="profile-fact-grid"><div><span>CURRENT SEMESTER</span><strong>Semester {profile.semester}</strong></div><div><span>ACADEMIC YEAR</span><strong>{academicYearFor(profile)}</strong></div><div><span>GRADUATION YEAR</span><strong>{profile.graduationYear}</strong></div><div><span>COURSE DURATION</span><strong>{profile.courseDuration} years</strong></div></div>
        {editing && <div className="profile-academic-edit"><label className="profile-field"><span>Current semester</span><select className="field-control" value={profile.semester} onChange={(event) => updateSemester(event.target.value)}>{Array.from({ length: Number(profile.courseDuration) * 2 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>Semester {value}</option>)}</select></label><label className="profile-field"><span>Graduation year</span><select className="field-control" value={profile.graduationYear} onChange={(event) => update('graduationYear', event.target.value)}>{Array.from({ length: 12 }, (_, index) => new Date().getFullYear() + index - 2).map((year) => <option key={year} value={year}>{year}</option>)}</select></label></div>}
        <button className="subtle-link" onClick={() => onNavigate('academic')}>View full academic profile ↗</button>
      </section>
    </div>
    {editing && <div className="page-footer-actions"><button className="secondary-action" onClick={() => setEditing(false)}>Cancel</button><button className="primary-action" onClick={save} disabled={saving || uploading}>{saving ? 'Saving…' : 'Save profile'} <span>✓</span></button></div>}
  </div>
}

export default MyProfile
