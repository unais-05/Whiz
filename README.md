# Whiz

An ephemeral, anonymous secret-sharing web app. Hide a message behind a `phrase--code` key and share it anywhere—anyone with the key can read it before it disintegrates into ash.

---

## How It Works

1. **View a secret (No login required):**
   - Enter a `phrase--code` key (or open a direct `/?key=phrase--code` link).
   - Once unlocked, a countdown timer starts (default **30 seconds**). When time runs out, the message disintegrates into ash particles on screen.
2. **Create a secret (Account required):**
   - Sign up or log in to create, track, and delete your secrets.
   - Enter a message and a one-word phrase (no spaces). Whiz automatically appends a random 5-character code (`bluemoon--a9f2c`) so phrases never collide and your username is never exposed.
   - Optionally enable **Burn after 1 view** to delete the secret from MongoDB immediately after it is opened once.

---

## Tech Stack

- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, AES-256-GCM (`crypto`), `express-rate-limit`, `cors`
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Motion (`motion/react`), Lucide Icons

---

## Project Structure

```text
whiz/
├── backend/
│   ├── api/index.js                 # Vercel serverless entry (optional)
│   └── src/
│       ├── config/db.js             # MongoDB connection
│       ├── controllers/             # Auth & Secret route handlers
│       ├── middleware/              # JWT `protect` middleware
│       ├── models/                  # Mongoose User & Secret schemas
│       ├── routes/                  # /api/auth & /api/secrets routes
│       ├── utils/encryption.js      # AES-256-GCM encrypt & decrypt
│       ├── app.js                   # Express app & middleware
│       └── server.js                # Local / Render entry point
└── frontend/
    └── src/
        ├── components/
        │   ├── ui/                  # Topography, WhisperBackground, WorkflowModal, WhizLogo
        │   └── AshSecretReveal.tsx  # Countdown + canvas ash disintegration
        ├── lib/api.ts               # Fetch API client
        └── App.tsx                  # Main UI (dark/white mode, ?key links)
```

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/signup` | Public | Create account & get JWT |
| `POST` | `/api/auth/login` | Public | Log in & get JWT |
| `GET` | `/api/auth/me` | Protected | Get logged-in user |
| `POST` | `/api/secrets/unlock` | Public (rate-limited) | Unlock & decrypt a secret by `lookupKey` |
| `POST` | `/api/secrets` | Protected | Create an encrypted secret |
| `GET` | `/api/secrets/my` | Protected | List your created secrets |
| `DELETE` | `/api/secrets/:id` | Protected (owner) | Delete a secret |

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

- **Backend (Render):** Root Directory `backend`, Build `npm install`, Start `npm start`, set environment variables (`MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `MESSAGE_ENCRYPTION_KEY`, `FRONTEND_URL`).
- **Frontend (Vercel):** Root Directory `frontend` (Vite), set `VITE_API_URL=https://your-backend-url/api`.
