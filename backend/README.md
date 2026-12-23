# Kudos API

Express + MongoDB API for the Kudos CGPA tracker.

## Setup

1. Install Node.js 22 LTS.
2. Run `npm install` in this folder.
3. Copy `.env.example` to `.env`.
4. Add your MongoDB Atlas (or local MongoDB) URI and a random `JWT_SECRET` of at least 32 characters.
5. Set `CLIENT_ORIGIN=http://localhost:5173` for local Vite development.
6. Run `npm run dev`.

The API starts only after MongoDB connects. Check `GET /api/health` after it starts.

## Routes

- `POST /api/auth/register` — create an account
- `POST /api/auth/login` — sign in
- `GET /api/auth/me` — current account
- `PATCH /api/auth/email` — update email after password confirmation
- `PATCH /api/auth/password` — change password
- `POST /api/auth/forgot` — email a password-reset link (always answers the same, so it can't reveal who has an account)
- `POST /api/auth/reset` — set a new password with the emailed token
- `GET /api/profile` — get academic profile
- `PUT /api/profile` — validate and save academic profile and all subjects/marks

Authenticated routes require `Authorization: Bearer <token>`.

## Password reset email

Set `CLIENT_URL`, `MAIL_FROM_EMAIL` and one of `BREVO_API_KEY` / `RESEND_API_KEY`. With none set, the reset link is printed in the server log (development only; production refuses to pretend it sent mail). Reset links expire after 30 minutes, work once, and sign the account out everywhere.

## Security notes

Passwords are stored as bcrypt hashes. Do not commit `.env`. For public production, configure HTTPS and move from browser-stored JWTs to secure HttpOnly cookie sessions; add verification/recovery flows before real users depend on the service.
