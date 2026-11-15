const API_ROOT = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '')

export function getToken() {
  return localStorage.getItem('kudos-token') || ''
}

export function setToken(token) {
  if (token) localStorage.setItem('kudos-token', token)
  else localStorage.removeItem('kudos-token')
}

export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`
  let response
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw new Error('Could not reach the Kudos server. Start the backend and check your API URL.')
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || 'The request could not be completed.')
  return data
}

export function fromApiProfile(raw = {}) {
  return {
    name: raw.name || '',
    avatarUrl: raw.avatarUrl || '',
    graduationYear: raw.graduationYear ? String(raw.graduationYear) : '',
    courseDuration: String(raw.courseDuration || 4),
    semester: String(raw.currentSemester || raw.semester || 1),
    scale: '10',
    historyMode: raw.historyMode || 'semesters',
    previousSemesters: (raw.previousSemesters || []).map((item) => ({ sgpa: String(item.sgpa ?? ''), credits: String(item.credits ?? '') })),
    existingCgpa: raw.existingCgpa === null || raw.existingCgpa === undefined ? '' : String(raw.existingCgpa),
    completedCredits: raw.completedCredits === null || raw.completedCredits === undefined ? '' : String(raw.completedCredits),
    targetCgpa: String(raw.targetCgpa ?? 9),
    subjects: (raw.subjects || []).map((subject) => ({
      name: subject.name || '',
      credits: String(subject.credits ?? ''),
      type: subject.structure || subject.type || 'theory',
      targetGrade: subject.targetGrade || '',
      actual: { cap: '', practical: '', midterm: '', endterm: '', ...(subject.actual || {}) },
      simulated: { cap: '', practical: '', midterm: '', endterm: '', ...(subject.simulated || {}) },
    })),
  }
}

export function toApiProfile(profile) {
  return {
    name: profile.name,
    avatarUrl: profile.avatarUrl || '',
    graduationYear: Number(profile.graduationYear),
    courseDuration: Number(profile.courseDuration),
    currentSemester: Number(profile.semester),
    scale: 10,
    historyMode: profile.historyMode,
    previousSemesters: profile.historyMode === 'semesters'
      ? (profile.previousSemesters || []).map((item, index) => ({ semester: index + 1, sgpa: item.sgpa === '' || item.sgpa == null ? null : Number(item.sgpa), credits: item.credits === '' || item.credits == null ? null : Number(item.credits) }))
      : [],
    existingCgpa: profile.historyMode === 'cgpa' && profile.existingCgpa !== '' ? Number(profile.existingCgpa) : null,
    completedCredits: profile.historyMode === 'cgpa' && profile.completedCredits !== '' ? Number(profile.completedCredits) : null,
    targetCgpa: Number(profile.targetCgpa),
    subjects: (profile.subjects || []).map((subject) => ({
      name: subject.name,
      credits: subject.credits === '' || subject.credits === null || subject.credits === undefined ? null : Number(subject.credits),
      structure: subject.type,
      targetGrade: subject.targetGrade || null,
      actual: normalizeAssessments(subject.actual),
      simulated: normalizeAssessments(subject.simulated),
    })),
  }
}

function normalizeAssessments(values = {}) {
  return Object.fromEntries(['cap', 'practical', 'midterm', 'endterm'].map((key) => [
    key, values[key] === '' || values[key] === undefined || values[key] === null ? null : Number(values[key]),
  ]))
}
