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

export function gradeForMarks(marks) {
  return GRADE_BANDS.find((band) => marks >= band.min) || GRADE_BANDS[GRADE_BANDS.length - 1]
}

export function gradeForPoint(point) {
  if (!Number.isFinite(point) || point <= 0) return GRADE_BANDS[GRADE_BANDS.length - 1]
  return GRADE_BANDS.filter((band) => band.max >= point && band.max > 0).sort((a, b) => a.max - b.max)[0] || GRADE_BANDS[0]
}

export function subjectAssessment(subject, mode = 'actual') {
  const fields = ASSESSMENT_FIELDS(subject.type || subject.structure)
  const values = subject[mode] || {}
  const enteredFields = fields.filter((field) => values[field.key] !== '' && values[field.key] !== null && values[field.key] !== undefined)
  const complete = enteredFields.length === fields.length
  const marks = fields.reduce((sum, field) => {
    const value = Number(values[field.key])
    if (values[field.key] === '' || values[field.key] === null || values[field.key] === undefined || !Number.isFinite(value)) return sum
    return sum + (field.key === 'midterm' && (subject.type || subject.structure) === 'practical' ? value / 2 : value)
  }, 0)
  const enteredWeight = enteredFields.reduce((sum, field) => sum + field.weight, 0)
  const grade = complete ? gradeForMarks(marks) : null
  return { fields, values, complete, enteredCount: enteredFields.length, marks, enteredWeight, grade }
}

export function assessmentAims(subject, mode, targetGrade) {
  const summary = subjectAssessment(subject, mode)
  const target = GRADE_BANDS.find((band) => band.grade === targetGrade)
  if (!target) return summary.fields.map((field) => ({ ...field, aim: null }))
  const missing = summary.fields.filter((field) => summary.values[field.key] === '' || summary.values[field.key] === null || summary.values[field.key] === undefined)
  const remainingWeight = missing.reduce((sum, field) => sum + field.weight, 0)
  const gap = Math.max(0, target.min - summary.marks)
  return summary.fields.map((field) => {
    if (summary.values[field.key] !== '' && summary.values[field.key] !== null && summary.values[field.key] !== undefined) return { ...field, aim: null, entered: true }
    const contribution = remainingWeight ? Math.min(field.weight, Math.ceil(gap * field.weight / remainingWeight)) : 0
    const rawAim = field.key === 'midterm' && (subject.type || subject.structure) === 'practical'
      ? Math.min(field.max, Math.ceil(contribution * 2))
      : Math.min(field.max, contribution)
    return { ...field, aim: rawAim, entered: false }
  })
}

export function calculateProfile(profile) {
  const previous = profile.historyMode === 'semesters'
    ? (profile.previousSemesters || []).reduce((acc, item) => {
        const hasSgpa = item.sgpa !== '' && item.sgpa !== null && item.sgpa !== undefined && Number.isFinite(Number(item.sgpa))
        const hasCredits = item.credits !== '' && item.credits !== null && item.credits !== undefined && Number(item.credits) > 0
        if (hasSgpa && hasCredits) {
          const credits = Number(item.credits)
          acc.points += Number(item.sgpa) * credits
          acc.credits += credits
        }
        return acc
      }, { points: 0, credits: 0 })
    : (() => {
        const hasCgpa = profile.existingCgpa !== '' && profile.existingCgpa !== null && profile.existingCgpa !== undefined
        const hasCredits = profile.completedCredits !== '' && profile.completedCredits !== null && profile.completedCredits !== undefined && Number(profile.completedCredits) > 0
        const credits = hasCgpa && hasCredits ? Number(profile.completedCredits) : 0
        return { points: credits ? Number(profile.existingCgpa) * credits : 0, credits }
      })()
  const subjects = profile.subjects || []
  const currentCredits = subjects.reduce((sum, subject) => sum + (Number(subject.credits) || 0), 0)
  const requiredSgpa = currentCredits > 0
    ? ((Number(profile.targetCgpa) * (previous.credits + currentCredits)) - previous.points) / currentCredits
    : Number(profile.targetCgpa) || 0
  const completed = subjects.map((subject) => ({ subject, result: subjectAssessment(subject, 'actual') }))
    .filter(({ result }) => result.complete)
  const currentCompletedCredits = completed.reduce((sum, item) => sum + (Number(item.subject.credits) || 0), 0)
  const currentPoints = completed.reduce((sum, item) => sum + item.result.grade.max * (Number(item.subject.credits) || 0), 0)
  const currentSgpa = currentCompletedCredits ? currentPoints / currentCompletedCredits : null
  const totalCredits = previous.credits + currentCompletedCredits
  const projectedCgpa = totalCredits ? (previous.points + currentPoints) / totalCredits : null
  return {
    previousPoints: previous.points,
    previousCredits: previous.credits,
    currentCredits,
    currentCompletedCredits,
    currentSgpa,
    currentPoints,
    cgpa: previous.credits ? previous.points / previous.credits : null,
    projectedCgpa,
    requiredSgpa,
  }
}

export function academicYearFor(profile) {
  const duration = Number(profile.courseDuration) || 4
  const semester = Number(profile.semester || profile.currentSemester) || 1
  const graduation = Number(profile.graduationYear) || new Date().getFullYear() + 3
  const startYear = graduation - duration
  const year = startYear + Math.floor((semester - 1) / 2)
  return `${year}–${String(year + 1).slice(-2)}`
}

export function makeBlankSubject(type = 'theory') {
  return {
    name: '', credits: '', type, targetGrade: '',
    actual: emptyAssessments(), simulated: emptyAssessments(),
  }
}
