import { useCallback, useEffect, useState } from 'react'
import Welcome from './components/Welcome'
import Auth from './components/Auth'
import Onboarding from './components/Onboarding'
import Workspace from './components/Workspace'
import { apiRequest, fromApiProfile, getToken, setToken, toApiProfile } from './lib/api'
import './App.css'

const createInitialProfile = () => ({
  name: '', avatarUrl: '', graduationYear: String(new Date().getFullYear() + 3), courseDuration: '4', semester: '1', scale: '10',
  historyMode: 'semesters', previousSemesters: [], existingCgpa: '', completedCredits: '', targetCgpa: '9.00', subjects: [],
})

function App() {
  const [screen, setScreen] = useState('welcome')
  const [page, setPage] = useState('overview')
  const [authInitialMode, setAuthInitialMode] = useState('register')
  const [profile, setProfile] = useState(createInitialProfile)
  const [sessionUser, setSessionUser] = useState(null)
  const [booting, setBooting] = useState(true)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveState, setSaveState] = useState('idle')
  const [saveError, setSaveError] = useState('')

  const profileIsSetUp = useCallback((value) => Boolean(value?.name?.trim() && value?.graduationYear), [])

  useEffect(() => {
    let active = true
    const restoreSession = async () => {
      const token = getToken()
      if (!token) { if (active) setBooting(false); return }
      try {
        const response = await apiRequest('/auth/me')
        if (!active) return
        setSessionUser(response.user)
        const loadedProfile = fromApiProfile(response.user.profile)
        setProfile(loadedProfile)
        setScreen(profileIsSetUp(loadedProfile) ? 'workspace' : 'onboarding')
      } catch {
        setToken('')
        if (active) setScreen('welcome')
      } finally {
        if (active) setBooting(false)
      }
    }
    restoreSession()
    return () => { active = false }
  }, [profileIsSetUp])

  const updateProfile = useCallback((value) => {
    setProfile(value)
    setSaveState('pending')
  }, [])

  const saveProfile = useCallback(async () => {
    if (!getToken()) return false
    setSaving(true)
    setSaveState('saving')
    setSaveError('')
    try {
      const response = await apiRequest('/profile', { method: 'PUT', body: { profile: toApiProfile(profile) } })
      if (response.user) setSessionUser(response.user)
      setSaveState('saved')
      return true
    } catch (error) {
      setSaveError(error.message)
      setSaveState('error')
      return false
    } finally { setSaving(false) }
  }, [profile])

  useEffect(() => {
    if (screen !== 'workspace' || !getToken()) return undefined
    const timer = window.setTimeout(() => { saveProfile() }, 850)
    return () => window.clearTimeout(timer)
  }, [profile, screen, saveProfile])

  const openAuth = (mode) => {
    setAuthInitialMode(mode)
    setAuthError('')
    setScreen('auth')
  }

  const handleAuth = async ({ mode, email, password }) => {
    setAuthLoading(true)
    setAuthError('')
    try {
      const response = await apiRequest(`/auth/${mode}`, { method: 'POST', auth: false, body: { email, password } })
      setToken(response.token)
      setSessionUser(response.user)
      const loadedProfile = fromApiProfile(response.user.profile)
      setProfile(loadedProfile)
      if (mode === 'register' || !profileIsSetUp(loadedProfile)) setScreen('onboarding')
      else { setPage('overview'); setScreen('workspace') }
    } catch (error) { setAuthError(error.message) }
    finally { setAuthLoading(false) }
  }

  const completeOnboarding = async () => {
    const saved = await saveProfile()
    if (saved) { setPage('overview'); setScreen('workspace') }
  }

  const logout = () => {
    setToken('')
    setSessionUser(null)
    setProfile(createInitialProfile())
    setSaveError('')
    setSaveState('idle')
    setScreen('welcome')
  }

  const changeEmail = async (email, password) => {
    const response = await apiRequest('/auth/email', { method: 'PATCH', body: { email, password } })
    setSessionUser(response.user)
    return true
  }

  const changePassword = async (currentPassword, newPassword) => {
    await apiRequest('/auth/password', { method: 'PATCH', body: { currentPassword, newPassword } })
    return true
  }


  if (booting) return <main className="boot-screen"><div className="boot-mark">K<span>.</span></div><p>Opening your academic space…</p></main>

  return <>
    {screen === 'welcome' && <Welcome onGetStarted={() => openAuth('register')} onLogin={() => openAuth('login')} />}
    {screen === 'auth' && <Auth initialMode={authInitialMode} onBack={() => setScreen('welcome')} onSubmit={handleAuth} loading={authLoading} serverError={authError} />}
    {screen === 'onboarding' && sessionUser && <Onboarding profile={profile} setProfile={updateProfile} onBack={logout} onComplete={completeOnboarding} saving={saving} saveError={saveError} />}
    {screen === 'workspace' && sessionUser && <Workspace profile={profile} setProfile={updateProfile} email={sessionUser.email} page={page} setPage={setPage} saving={saving} saveState={saveState} saveError={saveError} onSave={saveProfile} onLogout={logout} onChangeEmail={changeEmail} onChangePassword={changePassword} />}
  </>
}

export default App
