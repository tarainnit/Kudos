import { createContext, useContext } from 'react'

export const PAGES = {
  overview: '/overview',
  subjects: '/subjects',
  planner: '/planner',
  history: '/history',
  academic: '/academic-profile',
  profile: '/my-profile',
  settings: '/settings',
}
export const PAGE_TITLES = {
  overview: 'Overview', subjects: 'Subjects', planner: 'Planner', history: 'History',
  academic: 'Academic profile', profile: 'My profile', settings: 'Settings',
}
export const PAGE_BY_PATH = Object.fromEntries(Object.entries(PAGES).map(([page, path]) => [path, page]))
export const PUBLIC_PATHS = ['/', '/login', '/signup', '/forgot-password', '/reset-password']

export const normalizePath = (path) => {
  const trimmed = path.length > 1 ? path.replace(/\/+$/, '') : path
  return trimmed || '/'
}

export const NavContext = createContext({ go: () => {}, path: '/' })
export const useNav = () => useContext(NavContext)

// A one-shot note passed between pages, e.g. "open subject 2 when Subjects loads".
export const handoff = { openSubject: null, finish: false, plannerTab: null }
export const passTo = (patch) => Object.assign(handoff, patch)
