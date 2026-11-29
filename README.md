# CLEANFLOW — River Cleaning & Restoration Platform

CLEANFLOW is a full-stack community platform supporting **physical river cleaning activities** through digital pollution reporting, report lifecycle tracking, volunteer mobilization, event management, interactive before-and-after documentation, and honest progress analytics.

## Core Project Principles

- **Physical cleaning first:** The website coordinates real-world cleanups rather than replacing them.
- **No fake statistics:** Sample demonstration records (`isSample = true`) are clearly badged and excluded from verified real-world impact metrics by default.
- **Safe file handling:** Uploaded photos are validated by MIME type, size (<= 5 MB), and magic bytes, stored outside `public/` in `uploads/`, and served safely via `/api/uploads/[filename]`.

---

## Local Setup & Run Instructions

### Prerequisites
- **Node.js** `20+` (verified on `v24.13.0`)
- **npm** (`npm.cmd` on Windows PowerShell if script execution policy restricts `npm.ps1`)

### 1. Install Dependencies
```powershell
npm.cmd install
```

### 2. Configure Environment
Copy `.env.example` to `.env` (already configured for local SQLite):
```powershell
Copy-Item .env.example .env
```

### 3. Initialize & Seed Database
```powershell
npx.cmd prisma generate
npx.cmd prisma db push
npm.cmd run db:seed
```

### 4. Start Development Server
```powershell
npm.cmd run dev
```
Open `http://localhost:3000`.

### 5. Run Tests & Production Build
```powershell
npm.cmd test
npm.cmd run build
npm.cmd run start
```

---

## Roles & Seeded Local Demo Accounts
> **Important:** Rotate or remove seeded demo passwords before deploying publicly.

- **Administrator:** `admin@cleanflow.org` / `Admin@Cleanflow123` (or `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` from `.env`)
- **Sample Volunteer:** `maya@cleanflow.org` / `Volunteer@123`
- **Public Users / New Volunteers:** Register via `/register`

For production PostgreSQL migration, cloud image storage, and email integration steps, see [DEPLOYMENT.md](./DEPLOYMENT.md).
