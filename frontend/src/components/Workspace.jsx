import logo from '../assets/logo/logo.png'
import Link from './Link'
import Overview from './Overview'
import SubjectsPage from './SubjectsPage'
import Planner from './Planner'
import AcademicProfile from './AcademicProfile'
import MyProfile from './MyProfile'
import SettingsPage from './SettingsPage'
import { PAGES, PAGE_TITLES } from '../lib/nav'

const MAIN_NAV = ['overview', 'subjects', 'planner', 'academic']
const ACCOUNT_NAV = ['profile', 'settings']
const SAVE_TEXT = { saving: 'Saving…', pending: 'Unsaved changes', saved: 'Saved', error: 'Couldn\'t save', invalid: 'Not saved yet' }

export default function Workspace({ page, profile, setProfile, email, saveState, saveNote, onChangeEmail, onChangePassword, onLogout }) {
  const initial = (profile.name || email || 'K').trim().slice(0, 1).toUpperCase()
  const navLink = (id) => <Link key={id} to={PAGES[id]} className={`nav-link${page === id ? ' on' : ''}`} aria-current={page === id ? 'page' : undefined}>{PAGE_TITLES[id]}</Link>

  return <div className="shell">
    <aside className="side">
      <Link to={PAGES.overview} className="brand"><img src={logo} alt="" /><span>Kudos<i>.</i></span></Link>
      <nav className="side-nav" aria-label="Main">{MAIN_NAV.map(navLink)}</nav>
      <div className="side-foot">
        <nav className="side-nav" aria-label="Account">{ACCOUNT_NAV.map(navLink)}</nav>
        <div className="who">
          {profile.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : <span className="avatar">{initial}</span>}
          <span>{profile.name || email}</span>
        </div>
      </div>
    </aside>

    <div className="main">
      <nav className="top-nav" aria-label="Main">{[...MAIN_NAV, ...ACCOUNT_NAV].map(navLink)}</nav>
      <div className="save-line" role="status">
        {saveState !== 'idle' && <span className={`save-${saveState}`}>{SAVE_TEXT[saveState]}{(saveState === 'invalid' || saveState === 'error') && saveNote ? ` — ${saveNote}` : ''}</span>}
      </div>
      <div className={`page${page === 'planner' ? ' page-wide' : ''}`}>
        {page === 'overview' && <Overview profile={profile} />}
        {page === 'subjects' && <SubjectsPage profile={profile} setProfile={setProfile} />}
        {page === 'planner' && <Planner profile={profile} setProfile={setProfile} />}
        {page === 'academic' && <AcademicProfile profile={profile} setProfile={setProfile} />}
        {page === 'profile' && <MyProfile profile={profile} setProfile={setProfile} email={email} />}
        {page === 'settings' && <SettingsPage email={email} profile={profile} onChangeEmail={onChangeEmail} onChangePassword={onChangePassword} onLogout={onLogout} />}
      </div>
    </div>
  </div>
}
