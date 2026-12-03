import jwt from 'jsonwebtoken'

export function createToken(user) {
  return jwt.sign({ tv: user.tokenVersion || 0 }, process.env.JWT_SECRET, {
    subject: user.id.toString(),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

export function publicUser(user) {
  return { id: user.id, email: user.email, profile: user.profile, createdAt: user.createdAt }
}
