import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const assessmentSchema = new mongoose.Schema({
  cap: { type: Number, min: 0, max: 10, default: null },
  practical: { type: Number, min: 0, max: 15, default: null },
  // Midterm theory is entered as raw marks out of 30. The app converts it
  // to 15 for practical subjects before calculating the subject total.
  midterm: { type: Number, min: 0, max: 30, default: null },
  endterm: { type: Number, min: 0, max: 60, default: null },
}, { _id: false })

const subjectSchema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 100, default: '' },
  credits: { type: Number, min: 0.5, max: 30, default: null },
  structure: { type: String, enum: ['theory', 'practical'], required: true },
  targetGrade: { type: String, enum: ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', null], default: null },
  actual: { type: assessmentSchema, default: () => ({}) },
  simulated: { type: assessmentSchema, default: () => ({}) },
})

subjectSchema.pre('validate', function validateAssessmentLimits() {
  for (const mode of ['actual', 'simulated']) {
    const values = this[mode] || {}
    const limits = { cap: 10, practical: 15, midterm: 30, endterm: 60 }
    for (const [field, max] of Object.entries(limits)) {
      const value = values[field]
      if (value !== null && value !== undefined && value > max) {
        this.invalidate(`${mode}.${field}`, `${field} cannot exceed ${max} marks.`)
      }
      if (this.structure === 'theory' && field === 'practical' && value !== null && value !== undefined) {
        this.invalidate(`${mode}.practical`, 'Theory-only subjects do not have practical marks.')
      }
    }
  }
})

const semesterRecordSchema = new mongoose.Schema({
  semester: { type: Number, required: true, min: 1 },
  sgpa: { type: Number, min: 0, max: 10, default: null },
  credits: { type: Number, min: 0.5, max: 80, default: null },
}, { _id: false })

const profileSchema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 60, default: '' },
  avatarUrl: { type: String, trim: true, maxlength: 2048, default: '' },
  graduationYear: { type: Number, min: 2020, max: 2100 },
  courseDuration: { type: Number, enum: [3, 4, 5], default: 4 },
  currentSemester: { type: Number, min: 1, max: 10, default: 1 },
  scale: { type: Number, enum: [10], default: 10 },
  historyMode: { type: String, enum: ['semesters', 'cgpa'], default: 'semesters' },
  previousSemesters: { type: [semesterRecordSchema], default: [] },
  existingCgpa: { type: Number, min: 0, max: 10, default: null },
  completedCredits: { type: Number, min: 0, max: 1000, default: null },
  targetCgpa: { type: Number, min: 0, max: 10, default: 9 },
  subjects: { type: [subjectSchema], default: [] },
}, { _id: false })

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  profile: { type: profileSchema, default: () => ({}) },
}, { timestamps: true })

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}
userSchema.statics.hashPassword = (password) => bcrypt.hash(password, 12)

export default mongoose.model('User', userSchema)
