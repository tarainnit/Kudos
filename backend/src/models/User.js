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
})

subjectSchema.pre('validate', function validateAssessmentLimits() {
  if (this.structure === 'theory' && this.actual?.practical != null) {
    this.invalidate('actual.practical', 'Theory-only subjects do not have practical marks.')
  }
})

const semesterRecordSchema = new mongoose.Schema({
  semester: { type: Number, required: true, min: 1 },
  sgpa: { type: Number, min: 0, max: 10, default: null },
  credits: { type: Number, min: 0.5, max: 80, default: null },
}, { _id: false })

// A finished semester as it looked when the student closed it: the subjects and marks behind the SGPA.
// Only semesters finished inside Kudos (or entered in detail) have one; older semesters stay as SGPA and credits.
const GRADES = ['A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'F', null]
const loggedSubjectSchema = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 100, default: '' },
  credits: { type: Number, min: 0.5, max: 30, default: null },
  structure: { type: String, enum: ['theory', 'practical'], required: true },
  // Set only when the semester was closed before every mark was in: the grade Kudos counted instead.
  assumedGrade: { type: String, enum: GRADES, default: null },
  actual: { type: assessmentSchema, default: () => ({}) },
}, { _id: false })

const semesterLogSchema = new mongoose.Schema({
  semester: { type: Number, required: true, min: 1, max: 10 },
  sgpa: { type: Number, min: 0, max: 10, default: null },
  credits: { type: Number, min: 0.5, max: 80, default: null },
  subjects: { type: [loggedSubjectSchema], default: [] },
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
  semesterLog: { type: [semesterLogSchema], default: [] },
  existingCgpa: { type: Number, min: 0, max: 10, default: null },
  completedCredits: { type: Number, min: 0, max: 1000, default: null },
  targetCgpa: { type: Number, min: 0, max: 10, default: 9 },
  subjects: { type: [subjectSchema], default: [] },
}, { _id: false })

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  // Bumped when the password changes so older sign-in tokens stop working.
  tokenVersion: { type: Number, default: 0 },
  // Password reset: only a hash of the emailed token is stored, and it expires.
  resetTokenHash: { type: String, select: false, default: null },
  resetTokenExpires: { type: Date, select: false, default: null },
  resetRequestedAt: { type: Date, select: false, default: null },
  profile: { type: profileSchema, default: () => ({}) },
}, { timestamps: true })

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash)
}
userSchema.statics.hashPassword = (password) => bcrypt.hash(password, 12)

export default mongoose.model('User', userSchema)
