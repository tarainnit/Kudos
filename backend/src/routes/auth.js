import { Router } from 'express'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import User from '../models/User.js'
import { createToken, publicUser } from '../utils/token.js'
import { requireAuth } from '../middleware/auth.js'
import { sendMail } from '../utils/mailer.js'

const router = Router()
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '')
// Compared against when an email is unknown, so "no such account" takes as long as "wrong password".
const DUMMY_HASH = await bcrypt.hash('kudos-timing-placeholder', 12)

function passwordProblem(password) {
  if (password.length < 8) return 'Password must be at least 8 characters.'
  // bcrypt only reads the first 72 bytes, so longer passwords would be silently cut short.
  if (Buffer.byteLength(password) > 72) return 'Password must be 72 characters or fewer.'
  return ''
}

router.post('/register', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    const problem = passwordProblem(password)
    if (problem) return res.status(400).json({ message: problem })
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.' })
    const user = await User.create({ email, passwordHash: await User.hashPassword(password) })
    res.status(201).json({ token: createToken(user), user: publicUser(user) })
  } catch (error) { next(error) }
})

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    const user = await User.findOne({ email }).select('+passwordHash')
    const matches = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH)
    if (!user || !matches) return res.status(401).json({ message: 'Email or password is incorrect.' })
    res.json({ token: createToken(user), user: publicUser(user) })
  } catch (error) { next(error) }
})

router.get('/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }))

router.patch('/email', requireAuth, async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    const user = await User.findById(req.user.id).select('+passwordHash')
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Current password is incorrect.' })
    if (email !== user.email && await User.exists({ email })) return res.status(409).json({ message: 'That email address is already in use.' })
    user.email = email
    await user.save()
    res.json({ user: publicUser(user) })
  } catch (error) { next(error) }
})

router.patch('/password', requireAuth, async (req, res, next) => {
  try {
    const currentPassword = String(req.body.currentPassword || '')
    const newPassword = String(req.body.newPassword || '')
    const user = await User.findById(req.user.id).select('+passwordHash')
    if (!user || !(await user.comparePassword(currentPassword))) return res.status(401).json({ message: 'Current password is incorrect.' })
    const problem = passwordProblem(newPassword)
    if (problem) return res.status(400).json({ message: problem.replace('Password', 'New password') })
    user.passwordHash = await User.hashPassword(newPassword)
    user.tokenVersion = (user.tokenVersion || 0) + 1 // signs out every other device
    await user.save()
    // The current device gets a fresh token so it stays signed in.
    res.json({ message: 'Password updated successfully.', token: createToken(user) })
  } catch (error) { next(error) }
})

// ----- forgotten password -----
const RESET_MINUTES = 30
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex')
const clientUrl = () => (process.env.CLIENT_URL || (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',')[0]).trim().replace(/\/+$/, '')

// Always answers the same way, whether or not the email has an account, so it can't be used to find out who is registered.
router.post('/forgot', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const reply = { message: 'If that email has a Kudos account, a reset link is on its way. It works for 30 minutes.' }
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    const user = await User.findOne({ email }).select('+resetRequestedAt')
    // One link a minute per account, so nobody can use this to flood someone's inbox.
    if (!user || (user.resetRequestedAt && Date.now() - user.resetRequestedAt.getTime() < 60 * 1000)) return res.json(reply)
    const token = crypto.randomBytes(32).toString('hex')
    user.resetTokenHash = hashToken(token)
    user.resetTokenExpires = new Date(Date.now() + RESET_MINUTES * 60 * 1000)
    user.resetRequestedAt = new Date()
    await user.save()
    const link = `${clientUrl()}/reset-password?token=${token}`
    // Not awaited: the reply takes the same time for every email address.
    sendMail({
      to: user.email,
      subject: 'Reset your Kudos password',
      text: `Someone asked to reset the password for your Kudos account.\n\nChoose a new password here (the link works for ${RESET_MINUTES} minutes):\n${link}\n\nIf this wasn't you, ignore this email. Your password stays as it is.`,
      html: `<p>Someone asked to reset the password for your Kudos account.</p><p><a href="${link}">Choose a new password</a><br>The link works for ${RESET_MINUTES} minutes.</p><p>If this wasn't you, ignore this email. Your password stays as it is.</p>`,
    }).catch((error) => console.error('Could not send reset email:', error.message))
    res.json(reply)
  } catch (error) { next(error) }
})

router.post('/reset', async (req, res, next) => {
  try {
    const token = String(req.body.token || '')
    const password = String(req.body.password || '')
    const problem = passwordProblem(password)
    if (problem) return res.status(400).json({ message: problem })
    const user = token.length === 64
      ? await User.findOne({ resetTokenHash: hashToken(token), resetTokenExpires: { $gt: new Date() } }).select('+passwordHash +resetTokenHash +resetTokenExpires')
      : null
    if (!user) return res.status(400).json({ message: 'This reset link has expired or was already used. Ask for a new one.' })
    user.passwordHash = await User.hashPassword(password)
    user.tokenVersion = (user.tokenVersion || 0) + 1 // signs out every device
    user.resetTokenHash = null
    user.resetTokenExpires = null
    await user.save()
    res.json({ message: 'Password updated. You can sign in now.' })
  } catch (error) { next(error) }
})

export default router
