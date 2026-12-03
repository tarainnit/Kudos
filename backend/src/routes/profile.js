import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { publicUser } from '../utils/token.js'

const router = Router()
router.use(requireAuth)

const isBlank = (value) => value === null || value === undefined || String(value).trim() === ''
const toNumber = (value) => (isBlank(value) ? null : Number(value))
const MARK_KEYS = ['cap', 'practical', 'midterm', 'endterm']
const cleanMarks = (marks, structure) => Object.fromEntries(MARK_KEYS.map((key) => {
  if (key === 'practical' && structure === 'theory') return [key, null]
  const value = marks && typeof marks === 'object' ? toNumber(marks[key]) : null
  return [key, Number.isFinite(value) ? value : null]
}))

router.get('/', (req, res) => res.json({ profile: req.user.profile }))

router.put('/', async (req, res, next) => {
  try {
    const incoming = req.body.profile
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return res.status(400).json({ message: 'A profile object is required.' })
    }
    const current = req.user.profile
    const bad = (message) => res.status(400).json({ message })

    const duration = Number(incoming.courseDuration ?? current.courseDuration)
    const semester = Number(incoming.currentSemester ?? incoming.semester ?? current.currentSemester)
    const graduationYear = Number(incoming.graduationYear ?? current.graduationYear)
    const targetCgpa = Number(incoming.targetCgpa ?? current.targetCgpa)
    const historyMode = incoming.historyMode || current.historyMode || 'semesters'
    if (![3, 4, 5].includes(duration)) return bad('Course duration must be 3, 4 or 5 years.')
    if (!Number.isInteger(semester) || semester < 1 || semester > duration * 2) return bad('Current semester is outside the selected course duration.')
    if (!Number.isInteger(graduationYear) || graduationYear < 2020 || graduationYear > 2100) return bad('Enter a valid graduation year.')
    if (!Number.isFinite(targetCgpa) || targetCgpa <= 0 || targetCgpa > 10) return bad('Target CGPA must be above 0 and no higher than 10.')
    if (!['semesters', 'cgpa'].includes(historyMode)) return bad('Choose a valid academic-history option.')

    const name = String(incoming.name ?? current.name ?? '').trim()
    if (!name || name.length > 60) return bad('Name must be between 1 and 60 characters.')
    const avatarUrl = String(incoming.avatarUrl ?? current.avatarUrl ?? '').trim()
    if (avatarUrl && !/^https:\/\//i.test(avatarUrl)) return bad('Profile image must use a secure HTTPS URL.')

    const historyRows = historyMode === 'semesters' ? incoming.previousSemesters || [] : []
    if (!Array.isArray(historyRows)) return bad('Academic history must be provided as a list.')
    if (historyRows.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) {
      return bad('Each academic history row must be a valid semester record.')
    }
    const previousSemesters = historyRows.map((item, index) => ({
      semester: Number(item.semester || index + 1),
      sgpa: toNumber(item.sgpa),
      credits: toNumber(item.credits),
    }))
    if (previousSemesters.length > semester - 1) return bad('Academic history cannot contain the current or a future semester.')
    for (const item of previousSemesters) {
      if ((item.sgpa !== null && (!Number.isFinite(item.sgpa) || item.sgpa < 0 || item.sgpa > 10)) || (item.credits !== null && (!Number.isFinite(item.credits) || item.credits < 0.5 || item.credits > 80))) {
        return bad('Each previous semester needs a valid SGPA (0–10) and credit total.')
      }
    }

    let existingCgpa = null
    let completedCredits = null
    if (historyMode === 'cgpa') {
      existingCgpa = toNumber(incoming.existingCgpa)
      completedCredits = toNumber(incoming.completedCredits)
      if (existingCgpa === null || completedCredits === null) {
        existingCgpa = null
        completedCredits = null
      } else if (!Number.isFinite(existingCgpa) || existingCgpa < 0 || existingCgpa > 10 || !Number.isFinite(completedCredits) || completedCredits < 0.5 || completedCredits > 1000) {
        return bad('Enter both your existing CGPA (0–10) and the credits completed so far.')
      }
    }

    if (!Array.isArray(incoming.subjects)) return bad('Subjects must be provided as a list.')
    if (incoming.subjects.some((subject) => !subject || typeof subject !== 'object' || Array.isArray(subject))) {
      return bad('Each subject must be a valid subject record.')
    }
    const subjects = incoming.subjects.map((subject) => {
      const structure = subject.structure || subject.type
      return {
        name: String(subject.name || '').trim(),
        credits: toNumber(subject.credits),
        structure,
        targetGrade: subject.targetGrade || null,
        actual: cleanMarks(subject.actual, structure),
      }
    })
    for (const subject of subjects) {
      if (subject.name.length > 100 || (subject.credits !== null && (!Number.isFinite(subject.credits) || subject.credits < 0.5 || subject.credits > 30))) {
        return bad('Subject names must be 100 characters or fewer and credits must be between 0.5 and 30.')
      }
      if (!['theory', 'practical'].includes(subject.structure)) return bad('Each subject must be marked as theory-only or theory + practical.')
    }

    req.user.profile = {
      name, avatarUrl, graduationYear, courseDuration: duration, currentSemester: semester,
      scale: 10, historyMode, previousSemesters, existingCgpa, completedCredits,
      targetCgpa, subjects,
    }
    await req.user.save()
    res.json({ user: publicUser(req.user), profile: req.user.profile })
  } catch (error) { next(error) }
})

export default router
