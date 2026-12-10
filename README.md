# Whiz

An anonymous confession wall and ephemeral secret-sharing web app. Post confessions freely with optional campus hints, or lock private notes behind a `phrase--code` key that turns to ash when time runs out.

---

## Features

### 1. Anonymous Confession Wall (No login required to post or browse)
- **Post Confession:** Share thoughts anonymously with an optional `From` (defaults to `Anonymous`), `To`, and optional hints (**Branch**, **Year**, **Gender**).
- **View Confessions:** Scrollable wall with **search**, **branch & year filters**, anonymous **heart reactions**, and subtle card border shifts every 10 posts.
- **Report Moderation (Login required):** Logged-in users can report a confession with a reason and message for admin review.

### 2. Ephemeral Secret Sharing
- **Create a Secret (Login required):** Messages are encrypted at rest with **AES-256-GCM** and paired with an anonymous `phrase--code` key (and a 1-click `/?key=...` shareable link).
- **View a Secret (No login required):** Anyone with the `phrase--code` can unlock and read the note before the countdown hits zero and the text disintegrates into ash.
- **Per-Device Burn Enforcement:** Each browser's `deviceId` (hashed with SHA-256) gets its own server-enforced countdown—preventing the same device from re-opening an expired secret without blocking other users on shared Wi-Fi. Optional **Burn after 1 view** wipes the secret globally on first read.

### 3. Admin Dashboard
- Accounts matching `ADMIN_EMAIL` are automatically granted `admin` role.
- View **analytics** (users, secret phrases, confessions, open reports), inspect **reported confessions** and **hide/unhide** them from the public wall, and browse all **users** and **secret phrases**.

---

## Tech Stack

- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, AES-256-GCM & SHA-256 (`crypto`), `express-rate-limit`, `cors`
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Motion (`motion/react`), Lucide Icons

---

## Project Structure

```text
whiz/
├── backend/
│   ├── api/index.js                      # Vercel serverless entry (optional)
│   └── src/
│       ├── config/db.js                  # MongoDB connection (reuses warm connections)
│       ├── controllers/
│       │   ├── adminController.js        # Analytics, users, secrets, hide/unhide
│       │   ├── authController.js         # Signup, login, getMe
│       │   ├── confessionController.js   # Wall, post, report, like + seed data
│       │   └── secretController.js       # Encrypted secrets + per-device burn
│       ├── middleware/
│       │   └── authMiddleware.js         # `protect` (JWT) & `restrictTo('admin')`
│       ├── models/
│       │   ├── Confession.js             # Confession + embedded reports + likes
│       │   ├── Secret.js                 # Encrypted secret + viewerTimers
│       │   └── User.js                   # User schema + bcrypt pre-save hook
│       ├── routes/
│       │   ├── adminRoutes.js            # /api/admin/*
│       │   ├── authRoutes.js             # /api/auth/*
│       │   ├── confessionRoutes.js       # /api/confessions/*
│       │   └── secretRoutes.js           # /api/secrets/*
│       ├── utils/encryption.js           # AES-256-GCM encrypt & decrypt
│       ├── app.js                        # Express app, CORS, JSON parser
│       └── server.js                     # Local / Render entry point
└── frontend/
    └── src/
        ├── components/
        │   ├── ui/                       # DotGridBackground, WorkflowModal, WhizLogo
        │   ├── AdminDashboard.tsx        # Analytics, reports, users, secret phrases
        │   ├── AshSecretReveal.tsx       # Countdown + canvas ash disintegration
        │   ├── ConfessionWall.tsx        # Filters, 10-by-10 borders, likes, report modal
        │   └── PostConfessionCard.tsx    # Anonymous confession form + posted animation
        ├── lib/api.ts                    # Fetch API client + whiz_device_id helper
        └── App.tsx                       # Main UI (dark/white mode, ?key links)
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/signup` | Public | Create account & get JWT |
| `POST` | `/api/auth/login` | Public | Log in & get JWT |
| `GET` | `/api/auth/me` | Protected | Get logged-in user |
| `GET` | `/api/confessions` | Public | Get visible confessions (auto-seeds dummy posts if empty) |
| `POST` | `/api/confessions` | Public (rate-limited) | Post an anonymous confession |
| `POST` | `/api/confessions/:id/like` | Public | Increment heart reaction |
| `POST` | `/api/confessions/:id/report` | Protected | Report a confession with reason & message |
| `POST` | `/api/secrets/unlock` | Public (rate-limited) | Unlock & decrypt a secret (per-device burn timer) |
| `POST` | `/api/secrets` | Protected | Create an encrypted secret |
| `GET` | `/api/secrets/my` | Protected | List your created secrets |
| `DELETE` | `/api/secrets/:id` | Protected (owner) | Delete a secret |
| `GET` | `/api/admin/overview` | Admin | Analytics, users, secret phrases, reported confessions |
| `PATCH` | `/api/admin/confessions/:id/toggle-hide` | Admin | Hide or unhide a confession from public wall |

---

## Local Development

### 1. Backend
```bash
cd backend
npm install
```
Create `backend/.env` (see `backend/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_jwt_secret
JWT_EXPIRES_IN=7d
MESSAGE_ENCRYPTION_KEY=64_hex_characters_for_aes_256_encryption
FRONTEND_URL=http://localhost:5173
ADMIN_EMAIL=your_admin_email@example.com
```
Run the backend:
```bash
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Deployment

- **Backend (Render):** Root Directory `backend`, Build `npm install`, Start `npm start`, set environment variables (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `MESSAGE_ENCRYPTION_KEY`, `FRONTEND_URL`, `ADMIN_EMAIL`).
- **Frontend (Vercel):** Root Directory `frontend` (Vite), set `VITE_API_URL=https://your-backend-url/api` (as **Config**).
