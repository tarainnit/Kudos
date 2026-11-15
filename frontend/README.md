# Kudos frontend

React + Vite student workspace for the Kudos CGPA tracker. It connects to the Express API and MongoDB-backed profile service; it is not a localStorage-only prototype.

## Run locally

1. Run `npm install` in this folder.
2. Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`).
3. Keep `VITE_API_URL=http://localhost:5000/api` when running the backend locally.
4. Start the frontend with `npm run dev` and open the URL printed by Vite.

The backend must be running and connected to MongoDB before a user can register or sign in.

## Screens

- Landing page and account registration/sign-in
- First-time academic onboarding
- Overview with CGPA, semester goal, GPA movement, assessment planner and what-if simulator
- Academic Profile
- Subjects & Credits
- My Profile
- Settings (email, password, data export and sign out)

## Notes

- The workspace writes profile and assessment changes to the authenticated API with a short debounce.
- Actual and simulated assessment values are separate fields.
- Profile picture file upload is optional and requires the Cloudinary variables documented in the project root README. A secure image URL can also be entered directly.
