import { createContext, useContext } from 'react'

export const PAGES = {
  overview: '/overview',
  subjects: '/subjects',
  planner: '/planner',
  academic: '/academic-profile',
  profile: '/my-profile',
  settings: '/settings',
}
export const PAGE_TITLES = {
  overview: 'Overview', subjects: 'Subjects', planner: 'Planner',
  academic: 'Academic profile', profile: 'My profile', settings: 'Settings',
}
export const PAGE_BY_PATH = Object.fromEntries(Object.entries(PAGES).map(([page, path]) => [path, page]))
export const PUBLIC_PATHS = ['/', '/login', '/signup']

export const normalizePath = (path) => {
  const trimmed = path.length > 1 ? path.replace(/\/+$/, '') : path
  return trimmed || '/'
}

export const NavContext = createContext({ go: () => {}, path: '/' })
export const useNav = () => useContext(NavContext)
