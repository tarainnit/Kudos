import logo from '../assets/logo/logo.png'
import Link from './Link'
import { Glide, Icon } from './ui'
import Overview from './Overview'
import SubjectsPage from './SubjectsPage'
import Planner from './Planner'
import HistoryPage from './HistoryPage'
import AcademicProfile from './AcademicProfile'
import MyProfile from './MyProfile'
import SettingsPage from './SettingsPage'
import { PAGES, PAGE_TITLES } from '../lib/nav'
import { usePrefs } from '../lib/prefs'

const MAIN_NAV = [['overview', 'home'], ['subjects', 'layers'], ['planner', 'route'], ['history', 'history'], ['academic', 'book']]
const PHONE_NAV = [...MAIN_NAV, ['settings', 'sliders']]
const SAVE_TEXT = { saving: 'Saving…', pending: 'Unsaved changes', saved: 'Saved', error: 'Couldn\'t save', invalid: 'Not saved yet' }

export default function Workspace({ page, profile, setProfile, email, saveState, saveNote, onChangeEmail, onChangePassword, onLogout }) {
  const [prefs, setPref] = usePrefs()
  const initial = (profile.name || email || 'K').trim().slice(0, 1).toUpperCase()
  const avatar = profile.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : <span className="avatar">{initial}</span>
  const item = ([id, icon], phone = false) => <Link key={id} to={PAGES[id]} aria-current={page === id ? 'page' : undefined}>
    <Icon name={icon} size={phone ? 22 : 20} />{phone ? <span>{id === 'academic' ? 'Academic' : PAGE_TITLES[id]}</span> : PAGE_TITLES[id]}</Link>
  const saveLine = saveState !== 'idle' && <p className={`save-note save-${saveState}`} role="status" title={saveNote || undefined}>
    {SAVE_TEXT[saveState]}{(saveState === 'invalid' || saveState === 'error') && saveNote ? `: ${saveNote}` : ''}</p>

  return <div className="shell">
    <aside className="side">
      <Glide on={page} />
      <Link to={PAGES.overview} className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
      <nav className="nav" aria-label="Main">{MAIN_NAV.map((n) => item(n))}</nav>
      <div className="side-foot">
        <nav className="nav" aria-label="Account">{item(['settings', 'sliders'])}</nav>
        {saveLine}
        <Link to={PAGES.profile} className="who" aria-current={page === 'profile' ? 'page' : undefined}>
          {avatar}
          <span><b>{profile.name || email}</b><small>Semester {profile.semester}</small></span>
        </Link>
      </div>
    </aside>

    <header className="topbar">
      <Link to={PAGES.overview} className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
      <span className="topbar-end">{saveLine}<Link to={PAGES.profile} className="avatar-link" aria-label="My profile" aria-current={page === 'profile' ? 'page' : undefined}>{avatar}</Link></span>
    </header>

    <main className="main" id="main">
      <div className="page" key={page}>
        {page === 'overview' && <Overview profile={profile} prefs={prefs} />}
        {page === 'subjects' && <SubjectsPage profile={profile} setProfile={setProfile} prefs={prefs} />}
        {page === 'planner' && <Planner profile={profile} setProfile={setProfile} />}
        {page === 'history' && <HistoryPage profile={profile} />}
        {page === 'academic' && <AcademicProfile profile={profile} setProfile={setProfile} />}
        {page === 'profile' && <MyProfile profile={profile} setProfile={setProfile} email={email} />}
        {page === 'settings' && <SettingsPage email={email} profile={profile} prefs={prefs} setPref={setPref} onChangeEmail={onChangeEmail} onChangePassword={onChangePassword} onLogout={onLogout} />}
      </div>
    </main>

    <nav className="bottomnav" aria-label="Main"><Glide on={page} />{PHONE_NAV.map((n) => item(n, true))}</nav>
  </div>
}
