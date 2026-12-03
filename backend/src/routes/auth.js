import { Router } from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { createToken, publicUser } from '../utils/token.js'
import { requireAuth } from '../middleware/auth.js'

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

export default router
