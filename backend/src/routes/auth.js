import { Router } from 'express'
import User from '../models/User.js'
import { createToken, publicUser } from '../utils/token.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()
const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '')

router.post('/register', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' })
    if (await User.exists({ email })) return res.status(409).json({ message: 'An account with this email already exists.' })
    const user = await User.create({ email, passwordHash: await User.hashPassword(password) })
    res.status(201).json({ token: createToken(user.id), user: publicUser(user) })
  } catch (error) { next(error) }
})

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const user = await User.findOne({ email }).select('+passwordHash')
    const password = String(req.body.password || '')
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Email or password is incorrect.' })
    res.json({ token: createToken(user.id), user: publicUser(user) })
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
    if (newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters.' })
    user.passwordHash = await User.hashPassword(newPassword)
    await user.save()
    res.json({ message: 'Password updated successfully.' })
  } catch (error) { next(error) }
})

export default router
