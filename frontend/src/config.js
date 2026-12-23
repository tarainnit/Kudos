// Where "Help and feedback" emails go. Set VITE_SUPPORT_EMAIL in frontend/.env (and in Vercel).
export const SUPPORT_EMAIL = (import.meta.env.VITE_SUPPORT_EMAIL || '').trim()
