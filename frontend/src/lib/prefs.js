import { useCallback, useState } from 'react'

const KEY = 'kudos:prefs'
const DEFAULTS = { reactions: true, celebrations: true }

// Small per-device preferences. Nothing here goes to the server.
const read = () => {
  try { return { ...DEFAULTS, ...JSON.parse(window.localStorage.getItem(KEY) || '{}') } } catch { return DEFAULTS }
}

export function usePrefs() {
  const [prefs, setPrefs] = useState(read)
  const setPref = useCallback((key, value) => {
    setPrefs((cur) => {
      const next = { ...cur, [key]: value }
      try { window.localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: keep it in memory */ }
      return next
    })
  }, [])
  return [prefs, setPref]
}
