import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { connectDatabase } from './config/db.js'
import authRoutes from './routes/auth.js'
import profileRoutes from './routes/profile.js'

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set to a random value at least 32 characters long.')
}

const app = express()
// Hosts like Render/Railway/Heroku sit behind a proxy. Without this, every visitor shares the proxy's IP
// and the rate limiter below would treat them all as one person.
app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 1))
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((value) => value.trim())
app.use(helmet())
app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '1mb' }))
// Only the endpoints that check or create credentials are limited. /me runs on every page load and must not be.
const limiterOptions = { standardHeaders: 'draft-8', legacyHeaders: false, message: { message: 'Too many attempts. Please wait a few minutes and try again.' } }
const credentialLimiter = rateLimit({ ...limiterOptions, windowMs: 15 * 60 * 1000, limit: 30, skipSuccessfulRequests: true })
const registerLimiter = rateLimit({ ...limiterOptions, windowMs: 60 * 60 * 1000, limit: 200 })
app.use(['/api/auth/login', '/api/auth/email', '/api/auth/password'], credentialLimiter)
const recoveryLimiter = rateLimit({ ...limiterOptions, windowMs: 15 * 60 * 1000, limit: 10 })
app.use(['/api/auth/forgot', '/api/auth/reset'], recoveryLimiter)
app.use('/api/auth/register', registerLimiter)
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Kudos API' }))
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use((req, res) => res.status(404).json({ message: 'Route not found.' }))
app.use((error, _req, res, _next) => {
  console.error(error)
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ message: 'Some profile details are invalid.', details: error.message })
  }
  if (error?.code === 11000) return res.status(409).json({ message: 'An account with this email already exists.' })
  res.status(500).json({ message: 'Something went wrong. Please try again.' })
})

const port = Number(process.env.PORT) || 5000
connectDatabase().then(() => app.listen(port, () => console.log(`Kudos API listening on port ${port}`)))
  .catch((error) => { console.error('Could not start Kudos API:', error.message); process.exit(1) })
