import jwt from 'jsonwebtoken';
export function createToken(userId) {
  return jwt.sign({}, process.env.JWT_SECRET, { subject: userId.toString(), expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
}
export function publicUser(user) {
  return { id: user.id, email: user.email, profile: user.profile, createdAt: user.createdAt };
}
