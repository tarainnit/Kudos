export const GRADE_BANDS = [
  { grade: 'A+', min: 93, max: 10 },
  { grade: 'A', min: 85, max: 9 },
  { grade: 'B+', min: 77, max: 8 },
  { grade: 'B', min: 69, max: 7 },
  { grade: 'C+', min: 61, max: 6 },
  { grade: 'C', min: 53, max: 5 },
  { grade: 'D', min: 45, max: 4 },
  { grade: 'F', min: 0, max: 0 },
]

// Practical subjects can total something like 92.5. If your college rounds totals
// to the nearest whole mark before grading (92.5 -> 93 -> A+), set this to true.
export const ROUND_TOTAL_BEFORE_GRADING = true

export const bandRange = (index) => {
  const band = GRADE_BANDS[index]
  if (index === 0) return `${band.min}–100`
  if (index === GRADE_BANDS.length - 1) return `Below ${GRADE_BANDS[index - 1].min}`
  return `${band.min}–${GRADE_BANDS[index - 1].min - 1}`
}

// ---------- small input helpers ----------
export const hasValue = (value) => value !== null && value !== undefined && String(value).trim() !== ''
export const asNumber = (value) => (hasValue(value) ? Number(value) : NaN)
export const cleanDecimal = (text) => {
  const cleaned = String(text).replace(/,/g, '.').replace(/[^0-9.]/g, '')
  const [whole, ...rest] = cleaned.split('.')
  return rest.length ? `${whole}.${rest.join('')}` : whole
}
export const fmt = (value, digits = 2) => (Number.isFinite(value) ? value.toFixed(digits) : '—')
export const marksText = (value) => String(Math.round(value * 10) / 10) // 87, 92.5
export const roundUp = (value) => Math.ceil(value * 100 - 1e-9) / 100 // "at least" figures round up

// ---------- subjects ----------
export const ASSESSMENT_FIELDS = (type) => type === 'practical'
  ? [
      { key: 'cap', label: 'CAP', max: 10, weight: 10 },
      { key: 'practical', label: 'Internal practical', max: 15, weight: 15 },
      { key: 'midterm', label: 'Midterm theory', max: 30, weight: 15, note: '30 raw marks → 15' },
      { key: 'endterm', label: 'End-term theory', max: 60, weight: 60 },
    ]
  : [
      { key: 'cap', label: 'CAP', max: 10, weight: 10 },
      { key: 'midterm', label: 'Midterm theory', max: 30, weight: 30 },
      { key: 'endterm', label: 'End-term theory', max: 60, weight: 60 },
    ]

export const emptyAssessments = () => ({ cap: '', practical: '', midterm: '', endterm: '' })

export function makeBlankSubject(type = 'theory') {
  return { name: '', credits: '', type, targetGrade: '', actual: emptyAssessments() }
}

export function gradeForMarks(marks) {
  const total = ROUND_TOTAL_BEFORE_GRADING ? Math.round(marks) : marks
  return GRADE_BANDS.find((band) => total >= band.min) || GRADE_BANDS[GRADE_BANDS.length - 1]
}

// Three quiet groups that colour grades and subject cards: 1 excellent, 2 good, 3 average and below.
export const gradeTier = (band) => (band.max >= 9 ? 1 : band.max >= 7 ? 2 : 3)

export function gradeForPoint(point) {
  if (!Number.isFinite(point) || point <= 0) return GRADE_BANDS[GRADE_BANDS.length - 1]
  return GRADE_BANDS.filter((band) => band.max >= point && band.max > 0).sort((a, b) => a.max - b.max)[0] || GRADE_BANDS[0]
}

export function subjectAssessment(subject) {
  const fields = ASSESSMENT_FIELDS(subject.type)
  const values = subject.actual || {}
  const entered = fields.filter((field) => hasValue(values[field.key]) && Number.isFinite(Number(values[field.key])))
  const marks = entered.reduce((sum, field) => {
    const raw = Number(values[field.key])
    return sum + (field.key === 'midterm' && subject.type === 'practical' ? raw / 2 : raw)
  }, 0)
  const complete = entered.length === fields.length
  return {
    fields, values, marks, complete,
    enteredCount: entered.length,
    missing: fields.filter((field) => !entered.includes(field)),
    grade: complete ? gradeForMarks(marks) : null,
  }
}

// How many marks to aim for in each remaining component to land on the target grade.
export function assessmentAims(subject, targetGrade) {
  const band = GRADE_BANDS.find((item) => item.grade === targetGrade)
  const summary = subjectAssessment(subject)
  if (!band || summary.complete) return { aims: {}, reachable: true, band }
  const remaining = summary.missing.reduce((sum, field) => sum + field.weight, 0)
  const gap = Math.max(0, band.min - (ROUND_TOTAL_BEFORE_GRADING ? 0.5 : 0) - summary.marks)
  const aims = {}
  summary.missing.forEach((field) => {
    const share = remaining ? Math.min(field.weight, Math.ceil((gap * field.weight) / remaining)) : 0
    aims[field.key] = Math.min(field.max, field.key === 'midterm' && subject.type === 'practical' ? share * 2 : share)
  })
  return { aims, reachable: gap <= remaining, band, gap }
}

// ---------- CGPA / SGPA ----------
function previousTotals(profile) {
  if (profile.historyMode === 'cgpa') {
    const cgpa = asNumber(profile.existingCgpa)
    const credits = asNumber(profile.completedCredits)
    return Number.isFinite(cgpa) && Number.isFinite(credits) && credits > 0
      ? { points: cgpa * credits, credits } : { points: 0, credits: 0 }
  }
  return (profile.previousSemesters || []).reduce((total, row) => {
    const sgpa = asNumber(row.sgpa)
    const credits = asNumber(row.credits)
    return Number.isFinite(sgpa) && Number.isFinite(credits) && credits > 0
      ? { points: total.points + sgpa * credits, credits: total.credits + credits } : total
  }, { points: 0, credits: 0 })
}

export function calculateProfile(profile) {
  const previous = previousTotals(profile)
  let currentCredits = 0
  let currentCompletedCredits = 0
  let currentPoints = 0
  ;(profile.subjects || []).forEach((subject) => {
    const credits = asNumber(subject.credits)
    if (!Number.isFinite(credits) || credits <= 0) return
    currentCredits += credits
    const summary = subjectAssessment(subject)
    if (summary.complete) {
      currentCompletedCredits += credits
      currentPoints += summary.grade.max * credits
    }
  })
  const currentSgpa = currentCompletedCredits ? currentPoints / currentCompletedCredits : null
  const totalCredits = previous.credits + currentCompletedCredits
  const target = asNumber(profile.targetCgpa)
  return {
    previousPoints: previous.points,
    previousCredits: previous.credits,
    currentCredits, currentCompletedCredits, currentSgpa, currentPoints,
    cgpa: previous.credits ? previous.points / previous.credits : null,
    projectedCgpa: totalCredits ? (previous.points + currentPoints) / totalCredits : null,
    requiredSgpa: currentCredits && Number.isFinite(target)
      ? (target * (previous.credits + currentCredits) - previous.points) / currentCredits : null,
  }
}

// ---------- goal plan: what SGPA, and how many semesters ----------
export function goalPlan(profile, creditsOverride) {
  const calc = calculateProfile(profile)
  const target = asNumber(profile.targetCgpa) || 0
  const total = (Number(profile.courseDuration) || 4) * 2
  const left = Math.max(1, total - (Number(profile.semester) || 1) + 1) // includes this semester
  const P = calc.previousPoints
  const C = calc.previousCredits

  let credits = calc.currentCredits
  let creditsAssumed = false
  if (!(credits > 0)) {
    const past = (profile.previousSemesters || []).map((row) => asNumber(row.credits)).filter((value) => value > 0)
    credits = past.length ? past.reduce((a, b) => a + b, 0) / past.length : 20
    creditsAssumed = true
  }
  if (creditsOverride > 0) { credits = creditsOverride; creditsAssumed = false }

  // SGPA needed in each of n equal semesters (this one included) to finish n semesters at the target.
  const need = (n) => (target * (C + credits * n) - P) / (credits * n)
  let fastest = null
  for (let n = 1; n <= left; n += 1) {
    if (need(n) <= 10 + 1e-9) { fastest = n; break }
  }
  const cgpa = C > 0 ? P / C : null
  const status = cgpa !== null && cgpa >= target ? 'above' : fastest === 1 ? 'now' : fastest ? 'later' : 'out'
  const routes = Array.from({ length: left }, (_, i) => ({ n: i + 1, need: roundUp(Math.max(0, need(i + 1))), possible: need(i + 1) <= 10 + 1e-9 }))
  return {
    status, target, cgpa, left, credits, creditsAssumed, fastest, routes, P, C,
    thisSemester: need(1),
    fastestSgpa: fastest ? roundUp(Math.max(0, need(fastest))) : null,
    graduationSgpa: roundUp(Math.max(0, need(left))),
    holdSgpa: roundUp(Math.max(0, need(1))),
    best: (P + 10 * credits * left) / (C + credits * left),
  }
}

// ---------- what-if: simulate future SGPAs ----------
export function defaultSimRows(profile) {
  const plan = goalPlan(profile)
  const calc = calculateProfile(profile)
  const base = calc.cgpa ?? Math.min(10, plan.target) // start from "keep doing what you're doing"
  const first = Number(profile.semester) || 1
  return Array.from({ length: plan.left }, (_, index) => ({
    semester: first + index,
    sgpa: Math.round((index === 0 && calc.currentSgpa !== null ? calc.currentSgpa : base) * 100) / 100,
    credits: String(Math.round(plan.credits * 10) / 10),
  }))
}

export function simulate(profile, rows) {
  const { previousPoints, previousCredits } = calculateProfile(profile)
  let points = previousPoints
  let credits = previousCredits
  const after = rows.map((row) => {
    const rowCredits = asNumber(row.credits) || 0
    points += (Number(row.sgpa) || 0) * rowCredits
    credits += rowCredits
    return credits ? points / credits : null
  })
  return { after, final: after.length ? after[after.length - 1] : null }
}

// One SGPA that, repeated every simulated semester, lands exactly on the target.
export function steadySgpa(profile, rows) {
  const { previousPoints, previousCredits } = calculateProfile(profile)
  const added = rows.reduce((sum, row) => sum + (asNumber(row.credits) || 0), 0)
  if (!added) return null
  const target = asNumber(profile.targetCgpa) || 0
  const value = (target * (previousCredits + added) - previousPoints) / added
  return Math.min(10, Math.max(0, Math.round(value * 100) / 100))
}

// ---------- SGPA what-if: simulate the marks still to come ----------
const enteredFields = (subject) => ASSESSMENT_FIELDS(subject.type).filter((field) => hasValue(subject.actual?.[field.key]) && Number.isFinite(Number(subject.actual[field.key])))

// Average share of marks scored so far across all subjects (0.8 if nothing is entered yet).
export function performanceRatio(subjects) {
  let got = 0
  let out = 0
  ;(subjects || []).forEach((subject) => enteredFields(subject).forEach((field) => { got += Number(subject.actual[field.key]); out += field.max }))
  return out ? got / out : 0.8
}

// Starting guesses for the components that have no marks yet, at the given score ratio.
export function defaultSimMarks(subject, ratio) {
  const done = enteredFields(subject).map((field) => field.key)
  const sim = {}
  ASSESSMENT_FIELDS(subject.type).forEach((field) => { if (!done.includes(field.key)) sim[field.key] = String(Math.round(ratio * field.max)) })
  return sim
}

// Real marks stay as they are; the simulated ones fill the gaps.
export const simulatedSubject = (subject, simMarks) => ({ ...subject, actual: { ...subject.actual, ...simMarks } })

// ---------- finishing a semester ----------
// A subject with marks still missing is counted at the grade you are aiming for
// (or, if that is out of reach, the best grade that still is).
function assumedBand(subject, fallback) {
  const wanted = subject.targetGrade || fallback || 'A'
  const order = GRADE_BANDS.map((b) => b.grade)
  for (let i = Math.max(0, order.indexOf(wanted)); i < order.length; i += 1) {
    if (order[i] === 'F' || assessmentAims(subject, order[i]).reachable) return GRADE_BANDS[i]
  }
  return GRADE_BANDS[GRADE_BANDS.length - 1]
}

export function semesterSummary(profile) {
  const calc = calculateProfile(profile)
  const needed = calc.requiredSgpa
  const fallback = needed !== null && needed > 0 ? gradeForPoint(Math.min(10, needed)).grade : 'A'
  const rows = (profile.subjects || []).filter((s) => asNumber(s.credits) > 0).map((subject) => {
    const summary = subjectAssessment(subject)
    return summary.complete ? { subject, band: summary.grade, guess: false } : { subject, band: assumedBand(subject, fallback), guess: true }
  })
  const credits = rows.reduce((sum, r) => sum + asNumber(r.subject.credits), 0)
  const points = rows.reduce((sum, r) => sum + r.band.max * asNumber(r.subject.credits), 0)
  const semester = Number(profile.semester) || 1
  return {
    rows, credits, semester,
    ready: rows.length > 0,
    guessed: rows.filter((r) => r.guess).length,
    isLast: semester >= (Number(profile.courseDuration) || 4) * 2,
    sgpa: credits ? Math.round((points / credits) * 100) / 100 : null,
  }
}

// Moves the finished semester into past results, advances the semester and clears the subjects.
export function finishSemester(profile) {
  const info = semesterSummary(profile)
  if (!info.ready || info.isLast) return null
  const calc = calculateProfile(profile)
  const next = { ...profile, semester: String(info.semester + 1), subjects: [] }
  // Keep what the semester looked like, so the History page can show the subjects behind each SGPA.
  const entry = {
    semester: info.semester, sgpa: info.sgpa, credits: info.credits,
    subjects: info.rows.map(({ subject, band, guess }) => ({
      name: subject.name || '', credits: subject.credits, type: subject.type || 'theory',
      assumedGrade: guess ? band.grade : null, actual: { ...emptyAssessments(), ...subject.actual },
    })),
  }
  next.semesterLog = [...(profile.semesterLog || []).filter((item) => item.semester !== info.semester), entry].sort((a, b) => a.semester - b.semester)
  if (profile.historyMode === 'cgpa') {
    const credits = calc.previousCredits + info.credits
    next.existingCgpa = String(Number(((calc.previousPoints + info.sgpa * info.credits) / credits).toFixed(4)))
    next.completedCredits = String(credits)
  } else {
    const blank = { sgpa: '', credits: '' }
    const rows = Array.from({ length: info.semester - 1 }, (_, i) => (profile.previousSemesters || [])[i] || blank)
    next.previousSemesters = [...rows, { sgpa: String(info.sgpa), credits: String(info.credits) }]
  }
  return next
}

// ---------- history: finished semesters, for the chart ----------
export function semesterHistory(profile) {
  if (profile.historyMode === 'cgpa') return []
  const count = Math.max(0, (Number(profile.semester) || 1) - 1)
  let points = 0
  let credits = 0
  const out = []
  for (let i = 0; i < count; i += 1) {
    const row = (profile.previousSemesters || [])[i] || {}
    const sgpa = asNumber(row.sgpa)
    const cr = asNumber(row.credits)
    if (!(Number.isFinite(sgpa) && Number.isFinite(cr) && cr > 0)) continue
    points += sgpa * cr; credits += cr
    out.push({ sem: i + 1, sgpa, credits: cr, cgpa: points / credits })
  }
  return out
}

// CGPA after each of n semesters that all score the same SGPA.
// What the History page shows: one entry per finished semester.
//   detail  - finished in Kudos (or logged), so the subjects are known
//   summary - only an SGPA and credits were entered
// Semesters with nothing recorded (e.g. everything before a mid-degree start in CGPA mode) are not listed.
export function semesterRecords(profile) {
  const count = Math.max(0, (Number(profile.semester) || 1) - 1)
  const log = new Map((profile.semesterLog || []).map((item) => [Number(item.semester), item]))
  const rows = profile.historyMode === 'cgpa' ? [] : profile.previousSemesters || []
  const out = []
  let points = 0
  let credits = 0
  for (let sem = 1; sem <= count; sem += 1) {
    const logged = log.get(sem)
    const row = rows[sem - 1] || {}
    const sgpa = logged ? Number(logged.sgpa) : asNumber(row.sgpa)
    const cr = logged ? Number(logged.credits) : asNumber(row.credits)
    const known = Number.isFinite(sgpa) && Number.isFinite(cr) && cr > 0
    if (!logged && !known) continue
    if (known && profile.historyMode !== 'cgpa') { points += sgpa * cr; credits += cr }
    out.push({
      sem, sgpa: known ? sgpa : null, credits: known ? cr : null,
      cgpa: known && credits && profile.historyMode !== 'cgpa' ? points / credits : null,
      subjects: logged ? logged.subjects.map(loggedSubject) : null,
    })
  }
  return out
}

// A logged subject as the History page needs it: total marks, grade, grade point.
export function loggedSubject(subject) {
  const { marks, complete } = subjectAssessment(subject)
  const band = subject.assumedGrade ? GRADE_BANDS.find((b) => b.grade === subject.assumedGrade) : complete ? gradeForMarks(marks) : null
  return { ...subject, marks: complete ? marks : null, band, assumed: Boolean(subject.assumedGrade) }
}

// For the line "Before semester 5: CGPA 8.4 over 80 credits" when a student joined with only a CGPA.
export function baselineBefore(profile) {
  if (profile.historyMode !== 'cgpa') return null
  const cgpa = asNumber(profile.existingCgpa)
  const credits = asNumber(profile.completedCredits)
  if (!(Number.isFinite(cgpa) && Number.isFinite(credits) && credits > 0)) return null
  const logged = (profile.semesterLog || []).reduce((sum, item) => sum + (Number(item.credits) || 0), 0)
  const first = (profile.semesterLog || [])[0]?.semester
  // The stored CGPA already includes semesters finished in Kudos; strip them out for the note.
  const before = Math.max(0, credits - logged)
  if (!first || before <= 0) return { cgpa, credits, upTo: Number(profile.semester) - 1, includesLogged: false }
  const loggedPoints = (profile.semesterLog || []).reduce((sum, item) => sum + (Number(item.sgpa) || 0) * (Number(item.credits) || 0), 0)
  return { cgpa: (cgpa * credits - loggedPoints) / before, credits: before, upTo: first - 1, includesLogged: true }
}

export function routePath(plan, n, sgpa) {
  return Array.from({ length: n }, (_, k) => (plan.P + sgpa * plan.credits * (k + 1)) / (plan.C + plan.credits * (k + 1)))
}

// ---------- validation: mirrors the server so we never send a doomed save ----------
export function profileIssue(profile) {
  const name = (profile.name || '').trim()
  if (!name) return 'add your name'
  const semester = Number(profile.semester)
  const duration = Number(profile.courseDuration)
  if (!Number.isInteger(semester) || semester < 1 || semester > duration * 2) return 'pick a valid semester'
  const target = asNumber(profile.targetCgpa)
  if (!(target > 0 && target <= 10)) return 'target CGPA must be between 0 and 10'
  if (profile.historyMode === 'semesters') {
    const rows = (profile.previousSemesters || []).slice(0, Math.max(0, semester - 1))
    for (const row of rows) {
      if (hasValue(row.sgpa) && !(asNumber(row.sgpa) >= 0 && asNumber(row.sgpa) <= 10)) return 'SGPA must be between 0 and 10'
      if (hasValue(row.credits) && !(asNumber(row.credits) >= 0.5 && asNumber(row.credits) <= 80)) return 'semester credits must be at least 0.5'
    }
  } else {
    if (hasValue(profile.existingCgpa) && !(asNumber(profile.existingCgpa) >= 0 && asNumber(profile.existingCgpa) <= 10)) return 'CGPA must be between 0 and 10'
    if (hasValue(profile.completedCredits) && !(asNumber(profile.completedCredits) >= 0.5)) return 'completed credits must be at least 0.5'
  }
  for (const subject of profile.subjects || []) {
    if (hasValue(subject.credits) && !(asNumber(subject.credits) >= 0.5 && asNumber(subject.credits) <= 30)) return 'subject credits must be between 0.5 and 30'
  }
  if (profile.avatarUrl && !/^https:\/\//i.test(profile.avatarUrl)) return 'profile image must be a secure link'
  return ''
}

export function academicYearFor(profile) {
  const duration = Number(profile.courseDuration) || 4
  const semester = Number(profile.semester || profile.currentSemester) || 1
  const graduation = Number(profile.graduationYear) || new Date().getFullYear() + 3
  const year = graduation - duration + Math.floor((semester - 1) / 2)
  return `${year}–${String(year + 1).slice(-2)}`
}
