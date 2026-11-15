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
- `GET /api/profile` — get academic profile
- `PUT /api/profile` — validate and save academic profile and all subjects/marks

Authenticated routes require `Authorization: Bearer <token>`.

## Security notes

Passwords are stored as bcrypt hashes. Do not commit `.env`. For public production, configure HTTPS and move from browser-stored JWTs to secure HttpOnly cookie sessions; add verification/recovery flows before real users depend on the service.
