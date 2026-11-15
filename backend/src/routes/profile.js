import { Router } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { publicUser } from '../utils/token.js'

const router = Router()
router.use(requireAuth)

router.get('/', (req, res) => res.json({ profile: req.user.profile }))

router.put('/', async (req, res, next) => {
  try {
    const incoming = req.body.profile
    if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
      return res.status(400).json({ message: 'A profile object is required.' })
    }

    const duration = Number(incoming.courseDuration ?? req.user.profile.courseDuration)
    const semester = Number(incoming.currentSemester ?? incoming.semester ?? req.user.profile.currentSemester)
    const graduationYear = Number(incoming.graduationYear ?? req.user.profile.graduationYear)
    const targetCgpa = Number(incoming.targetCgpa ?? req.user.profile.targetCgpa)
    const historyMode = incoming.historyMode || req.user.profile.historyMode || 'semesters'
    if (![3, 4, 5].includes(duration)) return res.status(400).json({ message: 'Course duration must be 3, 4 or 5 years.' })
    if (!Number.isInteger(semester) || semester < 1 || semester > duration * 2) return res.status(400).json({ message: 'Current semester is outside the selected course duration.' })
    if (!Number.isInteger(graduationYear) || graduationYear < 2020 || graduationYear > 2100) return res.status(400).json({ message: 'Enter a valid graduation year.' })
    if (!Number.isFinite(targetCgpa) || targetCgpa <= 0 || targetCgpa > 10) return res.status(400).json({ message: 'Target CGPA must be above 0 and no higher than 10.' })
    if (!['semesters', 'cgpa'].includes(historyMode)) return res.status(400).json({ message: 'Choose a valid academic-history option.' })

    const name = String(incoming.name ?? req.user.profile.name ?? '').trim()
    if (!name || name.length > 60) return res.status(400).json({ message: 'Name must be between 1 and 60 characters.' })
    const avatarUrl = String(incoming.avatarUrl ?? req.user.profile.avatarUrl ?? '').trim()
    if (avatarUrl && !/^https:\/\//i.test(avatarUrl)) return res.status(400).json({ message: 'Profile image must use a secure HTTPS URL.' })

    const historyRows = historyMode === 'semesters' ? incoming.previousSemesters || [] : []
    if (!Array.isArray(historyRows)) return res.status(400).json({ message: 'Academic history must be provided as a list.' })
    if (historyRows.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) {
      return res.status(400).json({ message: 'Each academic history row must be a valid semester record.' })
    }
    const previousSemesters = historyRows.map((item, index) => ({
      semester: Number(item.semester || index + 1),
      sgpa: item.sgpa === '' || item.sgpa === null || item.sgpa === undefined ? null : Number(item.sgpa),
      credits: item.credits === '' || item.credits === null || item.credits === undefined ? null : Number(item.credits),
    }))
    if (previousSemesters.length > semester - 1) return res.status(400).json({ message: 'Academic history cannot contain the current or a future semester.' })
    for (const item of previousSemesters) {
      if ((item.sgpa !== null && (!Number.isFinite(item.sgpa) || item.sgpa < 0 || item.sgpa > 10)) || (item.credits !== null && (!Number.isFinite(item.credits) || item.credits < 0.5 || item.credits > 80))) {
        return res.status(400).json({ message: 'Each previous semester needs a valid SGPA (0–10) and credit total.' })
      }
    }

    let existingCgpa = null
    let completedCredits = null
    if (historyMode === 'cgpa') {
      existingCgpa = incoming.existingCgpa === '' || incoming.existingCgpa === null || incoming.existingCgpa === undefined ? null : Number(incoming.existingCgpa)
      completedCredits = incoming.completedCredits === '' || incoming.completedCredits === null || incoming.completedCredits === undefined ? null : Number(incoming.completedCredits)
      if (existingCgpa === null || completedCredits === null) {
        existingCgpa = null
        completedCredits = null
      } else if (!Number.isFinite(existingCgpa) || existingCgpa < 0 || existingCgpa > 10 || !Number.isFinite(completedCredits) || completedCredits < 0.5 || completedCredits > 1000) {
        return res.status(400).json({ message: 'Enter both your existing CGPA (0–10) and the credits completed so far.' })
      }
    }

    if (!Array.isArray(incoming.subjects)) return res.status(400).json({ message: 'Subjects must be provided as a list.' })
    if (incoming.subjects.some((subject) => !subject || typeof subject !== 'object' || Array.isArray(subject))) {
      return res.status(400).json({ message: 'Each subject must be a valid subject record.' })
    }
    const subjects = incoming.subjects.map((subject) => ({
      name: String(subject.name || '').trim(),
      credits: subject.credits === '' || subject.credits === null || subject.credits === undefined ? null : Number(subject.credits),
      structure: subject.structure || subject.type,
      targetGrade: subject.targetGrade || null,
      actual: subject.actual || {},
      simulated: subject.simulated || {},
    }))
    for (const subject of subjects) {
      if (subject.name.length > 100 || (subject.credits !== null && (!Number.isFinite(subject.credits) || subject.credits < 0.5 || subject.credits > 30))) {
        return res.status(400).json({ message: 'Subject names must be 100 characters or fewer and credits must be between 0.5 and 30.' })
      }
      if (!['theory', 'practical'].includes(subject.structure)) return res.status(400).json({ message: 'Each subject must be marked as theory-only or theory + practical.' })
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
