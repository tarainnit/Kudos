import { useRef, useState } from 'react'
import Link from './Link'
import { PAGES } from '../lib/nav'
import { calculateProfile, fmt } from '../lib/academic'

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''

export default function MyProfile({ profile, setProfile, email }) {
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef(null)
  const calc = calculateProfile(profile)
  const initial = (profile.name || email || 'K').trim().slice(0, 1).toUpperCase()
  const update = (key, value) => setProfile((cur) => ({ ...cur, [key]: value }))

  const upload = async (file) => {
    setUploadError(''); setMessage('')
    if (!file) return
    if (!file.type.startsWith('image/')) return setUploadError('Choose an image file.')
    if (file.size > 5 * 1024 * 1024) return setUploadError('Choose an image smaller than 5 MB.')
    if (!CLOUD_NAME || !UPLOAD_PRESET) return setUploadError('Photo upload isn\'t set up yet.')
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
      setMessage('Photo updated.')
    } catch (error) { setUploadError(error.message || 'The image could not be uploaded.') }
    finally { setUploading(false) }
  }

  return <div className="stack-lg">
    <section className="idcard">
      <div className="id-top">
        {profile.avatarUrl ? <img className="avatar-lg avatar-img" src={profile.avatarUrl} alt="" /> : <span className="avatar-lg" aria-hidden="true">{initial}</span>}
        <div><h2>{profile.name || email}</h2><p className="sub">Semester {profile.semester} of {Number(profile.courseDuration) * 2}, class of {profile.graduationYear}</p></div>
      </div>
      <div className="id-stats">
        <div><p className="l-label">CGPA</p><p className="l-val">{fmt(calc.cgpa)}</p></div>
        <div><p className="l-label">Target</p><p className="l-val">{fmt(Number(profile.targetCgpa))}</p></div>
        <div><p className="l-label">Credits completed</p><p className="l-val">{calc.previousCredits ? Math.round(calc.previousCredits * 10) / 10 : '–'}</p></div>
      </div>
    </section>
    <header className="page-head"><div><h1>My profile</h1><p className="sub">Changes save automatically.</p></div></header>
    <section className="card stack">
      <div className="profile-cols">
        <div className="photo-col">
          {profile.avatarUrl ? <img className="profile-photo" src={profile.avatarUrl} alt="Your profile" /> : <span className="profile-photo avatar">{initial}</span>}
          <button className="btn btn-quiet btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? 'Uploading…' : 'Change photo'}</button>
          <input ref={fileRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0])} />
        </div>
        <label className="field"><span className="label">Name</span>
          <input className="input" value={profile.name} maxLength={60} onChange={(e) => update('name', e.target.value)} /></label>
      </div>
      {message && <p className="ok">{message}</p>}
      {uploadError && <p className="err" role="alert">{uploadError}</p>}
      <div className="field"><span className="label">Email</span>
        <div className="email-row">
          <input className="input" value={email} readOnly aria-readonly="true" tabIndex={-1} />
          <Link to={PAGES.settings} className="btn btn-quiet">Change email</Link>
        </div>
      </div>
    </section>
  </div>
}
