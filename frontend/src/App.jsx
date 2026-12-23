import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Welcome from './components/Welcome'
import Auth from './components/Auth'
import { ForgotPassword, ResetPassword } from './components/Recover'
import Onboarding from './components/Onboarding'
import Workspace from './components/Workspace'
import { apiRequest, fromApiProfile, getToken, setToken, toApiProfile } from './lib/api'
import { profileIssue } from './lib/academic'
import { NavContext, PAGES, PUBLIC_PATHS, PAGE_BY_PATH, PAGE_TITLES, normalizePath } from './lib/nav'
import './App.css'
import './workspace.css'

const blankProfile = () => ({
  name: '', avatarUrl: '', graduationYear: String(new Date().getFullYear() + 3), courseDuration: '4', semester: '1',
  historyMode: 'semesters', previousSemesters: [], semesterLog: [], existingCgpa: '', completedCredits: '', targetCgpa: '9', subjects: [],
})
const isSetUp = (profile) => Boolean(profile?.name?.trim() && profile?.graduationYear)
const PUBLIC_TITLES = { '/': 'Kudos | Your Academic Sidekick', '/login': 'Sign in · Kudos', '/signup': 'Create account · Kudos', '/setup': 'Set up · Kudos', '/forgot-password': 'Forgot password · Kudos', '/reset-password': 'New password · Kudos' }

export default function App() {
  const [path, setPath] = useState(() => normalizePath(window.location.pathname))
  const [profile, setProfile] = useState(blankProfile)
  const [user, setUser] = useState(null)
  const [onboarded, setOnboarded] = useState(false)
  const [booting, setBooting] = useState(true)
  const [bootError, setBootError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [saveState, setSaveState] = useState('idle') // idle | pending | saving | saved | invalid | error
  const [saveNote, setSaveNote] = useState('')
  const profileRef = useRef(profile)
  const editVersion = useRef(0)
  const inFlight = useRef(false)
  const queued = useRef(false)
  const afterLogin = useRef('')

  useEffect(() => { profileRef.current = profile }, [profile])

  // ----- routing: the URL is the source of truth for which screen is showing -----
  const go = useCallback((to, { replace = false } = {}) => {
    const target = normalizePath(to)
    if (target !== normalizePath(window.location.pathname)) window.history[replace ? 'replaceState' : 'pushState'](null, '', target)
    setPath(target)
    if (!replace) window.scrollTo(0, 0)
  }, [])
  useEffect(() => {
    const onPop = () => setPath(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const navValue = useMemo(() => ({ go, path }), [go, path])
  const page = PAGE_BY_PATH[path]

  // ----- restore the session on load -----
  useEffect(() => {
    let active = true
    ;(async () => {
      if (!getToken()) { setBooting(false); return }
      try {
        const response = await apiRequest('/auth/me')
        if (!active) return
        const loaded = fromApiProfile(response.user.profile)
        setUser(response.user); setProfile(loaded); setOnboarded(isSetUp(loaded))
      } catch (error) {
        if (!active) return
        if (error.status === 401) setToken('')
        else setBootError(error.message)
      } finally { if (active) setBooting(false) }
    })()
    return () => { active = false }
  }, [])

  // ----- route guards -----
  useEffect(() => {
    if (booting || bootError) return
    if (!user) {
      if (page || path === '/setup') { afterLogin.current = page ? path : ''; go('/login', { replace: true }) }
      else if (!PUBLIC_PATHS.includes(path)) go('/', { replace: true })
      return
    }
    if (!onboarded) { if (path !== '/setup') go('/setup', { replace: true }); return }
    if (!page) go(PAGES.overview, { replace: true })
  }, [booting, bootError, user, onboarded, path, page, go])

  useEffect(() => {
    document.title = page ? `${PAGE_TITLES[page]} · Kudos` : PUBLIC_TITLES[path] || 'Kudos'
  }, [path, page])

  // ----- saving: one request at a time, never send something the server will reject -----
  const flush = useCallback(async function run() {
    if (!getToken()) return false
    if (inFlight.current) { queued.current = true; return false }
    const issue = profileIssue(profileRef.current)
    if (issue) { setSaveState('invalid'); setSaveNote(issue); return false }
    const startedAt = editVersion.current
    inFlight.current = true
    setSaveState('saving'); setSaveNote('')
    let ok = false
    try {
      const response = await apiRequest('/profile', { method: 'PUT', body: { profile: toApiProfile(profileRef.current) } })
      if (response.user) setUser(response.user)
      ok = true
      if (editVersion.current === startedAt) setSaveState('saved')
    } catch (error) {
      if (error.status === 401) { setToken(''); window.location.assign('/login'); return false }
      setSaveState('error'); setSaveNote(error.message)
    }
    inFlight.current = false
    if (queued.current) { queued.current = false; return run() }
    return ok
  }, [])

  const updateProfile = useCallback((value) => {
    editVersion.current += 1
    setProfile(value)
    setSaveState('pending'); setSaveNote('')
  }, [])

  useEffect(() => {
    if (!onboarded || !user || saveState !== 'pending') return undefined
    const timer = setTimeout(flush, 850)
    return () => clearTimeout(timer)
  }, [profile, saveState, onboarded, user, flush])

  // ----- account actions -----
  const handleAuth = async ({ mode, email, password }) => {
    setAuthLoading(true); setAuthError('')
    try {
      const response = await apiRequest(`/auth/${mode}`, { method: 'POST', auth: false, body: { email, password } })
      setToken(response.token)
      const loaded = fromApiProfile(response.user.profile)
      const ready = mode === 'login' && isSetUp(loaded)
      setUser(response.user); setProfile(loaded); setSaveState('idle'); setOnboarded(ready)
      if (ready && afterLogin.current) go(afterLogin.current, { replace: true })
      afterLogin.current = ''
    } catch (error) { setAuthError(error.message) }
    finally { setAuthLoading(false) }
  }

  const completeOnboarding = async () => {
    const ok = await flush()
    if (ok) { setOnboarded(true); go(PAGES.overview) }
    return ok
  }

  const logout = () => {
    setToken(''); setUser(null); setProfile(blankProfile()); setOnboarded(false); setSaveState('idle')
    go('/')
  }

  const changeEmail = async (email, password) => {
    const response = await apiRequest('/auth/email', { method: 'PATCH', body: { email, password } })
    setUser(response.user)
  }
  const changePassword = async (currentPassword, newPassword) => {
    const response = await apiRequest('/auth/password', { method: 'PATCH', body: { currentPassword, newPassword } })
    if (response.token) setToken(response.token)
  }

  if (booting) return <div className="boot"><div className="boot-mark">K<span>.</span></div><p>Opening Kudos…</p></div>
  if (bootError) return <div className="boot"><div className="boot-mark">K<span>.</span></div><p>{bootError}</p><button className="btn btn-primary" onClick={() => window.location.reload()}>Try again</button></div>

  return <NavContext.Provider value={navValue}>
    {path === '/' && !user && <Welcome />}
    {(path === '/login' || path === '/signup') && !user && (
      <Auth mode={path === '/signup' ? 'register' : 'login'} onSubmit={handleAuth} loading={authLoading} serverError={authError} onModeChange={() => setAuthError('')} />
    )}
    {path === '/forgot-password' && !user && <ForgotPassword />}
    {path === '/reset-password' && !user && <ResetPassword />}
    {path === '/setup' && user && !onboarded && <Onboarding profile={profile} setProfile={updateProfile} onComplete={completeOnboarding} saveNote={saveState === 'error' ? saveNote : ''} />}
    {page && user && onboarded && (
      <Workspace page={page} profile={profile} setProfile={updateProfile} email={user.email} saveState={saveState} saveNote={saveNote}
        onChangeEmail={changeEmail} onChangePassword={changePassword} onLogout={logout} />
    )}
  </NavContext.Provider>
}
