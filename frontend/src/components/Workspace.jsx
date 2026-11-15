import logo from '../assets/logo/logo.png'
import Overview from './Overview'
import AcademicProfile from './AcademicProfile'
import SubjectsPage from './SubjectsPage'
import MyProfile from './MyProfile'
import SettingsPage from './SettingsPage'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: '▦' },
  { id: 'academic', label: 'Academic profile', icon: '◷' },
  { id: 'subjects', label: 'Subjects & credits', icon: '▤' },
]
const ACCOUNT_ITEMS = [
  { id: 'profile', label: 'My profile', icon: '◉' },
  { id: 'settings', label: 'Settings', icon: '⚙' },
]
const TITLES = { overview: 'Overview', academic: 'Academic profile', subjects: 'Subjects & credits', profile: 'My profile', settings: 'Settings' }

function Avatar({ profile, onClick }) {
  const initials = (profile.name || 'K').trim().slice(0, 1).toUpperCase()
  return <button className="profile-avatar topbar-profile-button" onClick={onClick} aria-label="Open my profile">{profile.avatarUrl ? <img src={profile.avatarUrl} alt="" /> : initials}</button>
}

function Workspace({ profile, setProfile, email, page, setPage, saving, saveState, saveError, onSave, onLogout, onChangeEmail, onChangePassword }) {
  const renderPage = () => {
    if (page === 'academic') return <AcademicProfile profile={profile} setProfile={setProfile} onSave={onSave} saving={saving} saveState={saveState} />
    if (page === 'subjects') return <SubjectsPage profile={profile} setProfile={setProfile} onSave={onSave} saving={saving} />
    if (page === 'profile') return <MyProfile profile={profile} setProfile={setProfile} email={email} onSave={onSave} saving={saving} onNavigate={setPage} />
    if (page === 'settings') return <SettingsPage email={email} onChangeEmail={onChangeEmail} onChangePassword={onChangePassword} onLogout={onLogout} profile={profile} />
    return <Overview profile={profile} setProfile={setProfile} onNavigate={setPage} />
  }

  const navButton = (item) => <button key={item.id} className={`sidebar-link ${page === item.id ? 'active' : ''}`} onClick={() => setPage(item.id)}><span>{item.icon}</span>{item.label}</button>

  return <main className="workspace-shell">
    <aside className="workspace-sidebar">
      <button className="dash-brand" onClick={() => setPage('overview')}><img src={logo} alt=""/><span>Kudos<span>.</span></span></button>
      <div className="sidebar-label">WORKSPACE</div>
      {NAV_ITEMS.map(navButton)}
      <div className="sidebar-section-label">ACCOUNT</div>
      {ACCOUNT_ITEMS.map(navButton)}
      <div className="workspace-sidebar-bottom"><div className="sidebar-help">A little progress<br/>goes a long way. <span>✦</span></div><div className="sidebar-account"><div className="sidebar-account-avatar">{profile.avatarUrl ? <img src={profile.avatarUrl} alt=""/> : (profile.name || 'K').slice(0, 1).toUpperCase()}</div><div><strong>{profile.name || 'Kudos member'}</strong><small>{email}</small></div></div></div>
    </aside>
    <section className="workspace-main">
      <header className="workspace-topbar">
        <div className="workspace-breadcrumb"><span>KUDOS</span><i>/</i><strong>{TITLES[page] || 'Overview'}</strong></div>
        <div className="workspace-topbar-actions"><span className="save-indicator topbar-save-indicator">{saving ? 'Saving…' : saveState === 'pending' ? 'Unsaved changes' : saveState === 'saved' ? 'Saved' : saveState === 'error' ? 'Save issue' : ''}</span><span className="semester-pill">SEMESTER {profile.semester}</span><Avatar profile={profile} onClick={() => setPage('profile')} /></div>
      </header>
      <nav className="workspace-mobile-nav">{[...NAV_ITEMS, ...ACCOUNT_ITEMS].map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => setPage(item.id)}>{item.label}</button>)}</nav>
      <div className="workspace-content">{saveError && <div className="inline-message error-message workspace-save-error">{saveError}</div>}{renderPage()}</div>
    </section>
  </main>
}

export default Workspace
