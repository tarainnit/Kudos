import { asNumber, emptyAssessments, hasValue } from './academic'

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
    const error = new Error('Could not reach the Kudos server. Check your connection and try again.')
    error.network = true
    throw error
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return data
}

const text = (value) => (value === null || value === undefined ? '' : String(value))

export function fromApiProfile(raw = {}) {
  return {
    name: raw.name || '',
    avatarUrl: raw.avatarUrl || '',
    graduationYear: raw.graduationYear ? String(raw.graduationYear) : '',
    courseDuration: String(raw.courseDuration || 4),
    semester: String(raw.currentSemester || raw.semester || 1),
    historyMode: raw.historyMode || 'semesters',
    previousSemesters: (raw.previousSemesters || []).map((item) => ({ sgpa: text(item.sgpa), credits: text(item.credits) })),
    semesterLog: (raw.semesterLog || []).map((item) => ({
      semester: item.semester, sgpa: item.sgpa, credits: item.credits,
      subjects: (item.subjects || []).map((subject) => {
        const actual = emptyAssessments()
        Object.keys(actual).forEach((key) => { actual[key] = text(subject.actual?.[key]) })
        return { name: subject.name || '', credits: text(subject.credits), type: subject.structure || 'theory', assumedGrade: subject.assumedGrade || '', actual }
      }),
    })),
    existingCgpa: text(raw.existingCgpa),
    completedCredits: text(raw.completedCredits),
    targetCgpa: String(raw.targetCgpa ?? 9),
    subjects: (raw.subjects || []).map((subject) => {
      const actual = emptyAssessments()
      Object.keys(actual).forEach((key) => { actual[key] = text(subject.actual?.[key]) })
      return {
        name: subject.name || '',
        credits: text(subject.credits),
        type: subject.structure || subject.type || 'theory',
        targetGrade: subject.targetGrade || '',
        actual,
      }
    }),
  }
}

const numberOrNull = (value) => (hasValue(value) && Number.isFinite(Number(value)) ? Number(value) : null)

export function toApiProfile(profile) {
  const semester = Number(profile.semester)
  const useHistory = profile.historyMode === 'semesters'
  return {
    name: profile.name,
    avatarUrl: profile.avatarUrl || '',
    graduationYear: Number(profile.graduationYear),
    courseDuration: Number(profile.courseDuration),
    currentSemester: semester,
    historyMode: profile.historyMode,
    // Never send more past-semester rows than the current semester allows.
    previousSemesters: useHistory
      ? (profile.previousSemesters || []).slice(0, Math.max(0, semester - 1)).map((item, index) => ({
          semester: index + 1, sgpa: numberOrNull(item.sgpa), credits: numberOrNull(item.credits),
        }))
      : [],
    semesterLog: (profile.semesterLog || []).filter((item) => item.semester < semester).map((item) => ({
      semester: item.semester, sgpa: numberOrNull(item.sgpa), credits: numberOrNull(item.credits),
      subjects: (item.subjects || []).map((subject) => ({
        name: subject.name || '', credits: numberOrNull(subject.credits), structure: subject.type || 'theory',
        assumedGrade: subject.assumedGrade || null,
        actual: Object.fromEntries(Object.keys(emptyAssessments()).map((key) => [key, numberOrNull(subject.actual?.[key])])),
      })),
    })),
    existingCgpa: useHistory ? null : numberOrNull(profile.existingCgpa),
    completedCredits: useHistory ? null : numberOrNull(profile.completedCredits),
    targetCgpa: asNumber(profile.targetCgpa),
    subjects: (profile.subjects || []).map((subject) => ({
      name: subject.name || '',
      credits: numberOrNull(subject.credits),
      structure: subject.type || 'theory',
      targetGrade: subject.targetGrade || null,
      actual: Object.fromEntries(Object.keys(emptyAssessments()).map((key) => [key, numberOrNull(subject.actual?.[key])])),
    })),
  }
}
