# Kudos — CGPA tracker and predictor

Kudos is a college-specific academic tracker configured for the 10-point grade scale described in the project brief. The project is split into a React + Vite frontend and an Express + MongoDB backend.

## What is included

### Student workspace
- Separate Overview, Academic Profile, Subjects & Credits, My Profile and Settings pages with working navigation.
- First-time onboarding for name, graduation year, course duration, current semester, academic history, subjects, credits, assessment structure and target CGPA.
- Editable academic history, course timeline, target CGPA and fixed college grade reference.
- Subject management with theory-only or theory + practical structure and an individual target grade.
- Actual Performance and What-If Simulator modes. The two mark sets are stored separately.
- Assessment-level targets based on a subject grade goal and the CGPA/SGPA goal.
- A subject remains in Planning / In Progress until every assessment component has a mark. Missing marks are never treated as zero and do not create an F.
- Grade letters and grade points are displayed together.
- Profile details, profile photo URL/upload, account email management, password change, sign out and JSON data export.

### Backend
- Account registration and sign-in.
- Password hashing with bcrypt and authenticated API routes using JWT.
- MongoDB persistence for account, academic profile, subject structure, credits, actual marks and simulated marks.
- Server-side validation for course duration, semester range, CGPA, credits and assessment mark limits.
- Health check at `GET /api/health`.

## College grading and assessment rules

| Marks | Grade | Grade point |
|---|---|---:|
| 93–100 | A+ | 10 |
| 85–92 | A | 9 |
| 77–84 | B+ | 8 |
| 69–76 | B | 7 |
| 61–68 | C+ | 6 |
| 53–60 | C | 5 |
| 45–52 | D | 4 |
| Below 45 | F | 0 |

All subjects total 100 final marks.

**Theory-only:** CAP 10 + midterm theory 30 + end-term theory 60.

**Theory + practical:** CAP 10 + internal practical 15 + midterm theory (raw mark out of 30, converted to 15) + end-term theory 60.

For both SGPA and CGPA, credits are used as weights rather than taking a simple average. A CGPA entered directly must be accompanied by completed credits so subsequent semester results can be combined accurately.

## Requirements

- Node.js 22 LTS (or a compatible recent Node release supported by Vite 8)
- npm
- A MongoDB database. MongoDB Atlas is the easiest option for a hosted database; a local MongoDB server also works.

## First-time setup

### 1. Create the database

For MongoDB Atlas:
1. Create a free Atlas account and a database deployment.
2. Create a database user and password.
3. In Network Access, allow your development IP address. For a short local test, Atlas also offers a temporary wide allow-list; restrict it again before sharing or deploying the project.
4. Copy the application connection string. Replace the username, password and host placeholders. The database name in the example is `kudos`.

Keep the database username/password private. URL-encode reserved characters in the password before placing it in the connection string. Do not commit credentials or paste them into source files.

### 2. Configure and start the backend

Open a terminal in the `backend` folder:

```bash
npm install
```

Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`) and fill in `MONGODB_URI`. Generate a fresh JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Put the generated value in `JWT_SECRET`. Keep `.env` private; it is excluded by `.gitignore`.

Start the API:

```bash
npm run dev
```

A successful start prints `Connected to MongoDB` and `Kudos API listening on port 5000`. You can check the API in a browser at `http://localhost:5000/api/health`.

### 3. Configure and start the frontend

Open a second terminal in the `frontend` folder:

```bash
npm install
```

Copy `.env.example` to `.env` (PowerShell: `Copy-Item .env.example .env`). The default API URL works when the backend is running locally:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. Create a Kudos account, then complete the first-time academic setup. When you return later, the app restores your signed-in session and academic profile.

### 4. Profile photo uploads (optional)

The profile page supports an image URL without any extra service. To enable file uploads, create a Cloudinary account and an **unsigned upload preset** restricted to images. Add the Cloudinary cloud name and preset name to `frontend/.env`:

```env
VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_unsigned_preset
```

Restart Vite after changing environment values. Cloudinary stores the image; Kudos saves only its secure URL in MongoDB. Do not put a Cloudinary API secret in a `VITE_` variable.

## Useful commands

Frontend:

```bash
npm run dev
npm run build
npm run lint
```

Backend:

```bash
npm run dev
npm start
```

## Deployment outline

1. Deploy the backend to a Node hosting service and set `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN` and `NODE_ENV` in its environment settings.
2. Deploy the frontend as a Vite static site and set `VITE_API_URL` to the deployed API base URL.
3. Add the deployed frontend origin to `CLIENT_ORIGIN` on the backend.
4. Add the production frontend's Cloudinary variables only if profile image uploads are enabled.
5. Use HTTPS for both frontend and API. Before a public production launch, move session handling from browser local storage to secure HttpOnly cookies, add email verification and account-recovery flows, and configure backups/monitoring.

## Notes

- The project is integrated to call the backend; it is not a live hosted service yet. You must configure a reachable MongoDB database and run/deploy the API before account creation and syncing can work.
- Automatic saving is debounced while the workspace is open. The header reports the save state, and server validation errors are surfaced in the workspace.
- The grading system is deliberately fixed to the specific college scale configured above; it is not presented as a generic grade-scale editor.
- Course start year is derived as `graduation year − course duration`. Academic year is derived from course start year and current semester; no duplicate “year of study” field is required.
