import { useRef, useState } from 'react'
import Link from './Link'
import { PAGES } from '../lib/nav'

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''

export default function MyProfile({ profile, setProfile, email }) {
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef(null)
  const initial = (profile.name || email || 'K').trim().slice(0, 1).toUpperCase()
  const update = (key, value) => setProfile((cur) => ({ ...cur, [key]: value }))

  const upload = async (file) => {
    setUploadError(''); setMessage('')
    if (!file) return
    if (!file.type.startsWith('image/')) return setUploadError('Choose an image file.')
    if (file.size > 5 * 1024 * 1024) return setUploadError('Choose an image smaller than 5 MB.')
    if (!CLOUD_NAME || !UPLOAD_PRESET) return setUploadError('Photo upload isn\'t set up yet. Paste an image link below instead.')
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
    <header className="page-head"><h1>My profile</h1><p>Changes save automatically.</p></header>
    <section className="card stack">
      <div className="profile-top">
        {profile.avatarUrl ? <img className="profile-photo" src={profile.avatarUrl} alt="Your profile" /> : <span className="profile-photo avatar">{initial}</span>}
        <div>
          <button className="btn btn-quiet btn-sm" onClick={() => fileRef.current?.click()} disabled={uploading}>{uploading ? 'Uploading…' : 'Change photo'}</button>
          <input ref={fileRef} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => upload(e.target.files?.[0])} />
        </div>
      </div>
      {message && <p className="ok">{message}</p>}
      {uploadError && <p className="err" role="alert">{uploadError}</p>}
      <label className="field"><span className="label">Name</span>
        <input className="input" value={profile.name} maxLength={60} onChange={(e) => update('name', e.target.value)} /></label>
      <label className="field"><span className="label">Photo link (optional)</span>
        <input className="input" type="url" value={profile.avatarUrl || ''} onChange={(e) => update('avatarUrl', e.target.value)} placeholder="https://…" /></label>
      <p className="muted">Signed in as {email}. <Link to={PAGES.settings} className="btn-text">Change email or password</Link></p>
    </section>
  </div>
}
