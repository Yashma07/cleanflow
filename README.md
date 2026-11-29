# CLEANFLOW — River Cleaning & Restoration Platform

[![CI Build](https://github.com/Yashma07/cleanflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Yashma07/cleanflow/actions)
[![Next.js](https://img.shields.io/badge/Next.js-15.2.3-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6.5.0-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)

CLEANFLOW is a full-stack community platform built with **Next.js 15 App Router** to coordinate and support **physical river cleaning drives** through digital pollution reporting, report status tracking, volunteer mobilization, event management, interactive before-and-after photo comparisons, and honest progress analytics.

---

> [!IMPORTANT]
> ### ⚠️ Why Does GitHub Pages Show the README.md?
> If you turned on **GitHub Pages** pointing to the `main` branch, you will see this `README.md` instead of the web application.
> 
> **Here is why:**
> - **GitHub Pages** is strictly a **static HTML file host** (using Jekyll). It looks for an `index.html` file in the root. Because Next.js source code is located in `src/app/`, GitHub Pages falls back to rendering `README.md`.
> - **CLEANFLOW is a full-stack Node.js web application** with dynamic Server-Side Rendering (SSR), API routes (`/api/auth`, `/api/reports`), Server Actions, and a Prisma database.
> - **To run CLEANFLOW live on the web**, connect your GitHub `main` branch to a Node.js cloud platform like **[Vercel](https://vercel.com)** (1-click, free) or **[Render](https://render.com)**. See the [Deployment Instructions](#-how-to-deploy-live-from-github-main-branch) below!

---

## 📁 Repository Directory Structure

The repository is organized following clean, modular Next.js 15 enterprise patterns:

```text
CLEANFLOW/
├── .github/
│   └── workflows/
│       └── ci.yml             # Automated CI pipeline (lint, Vitest, build)
├── prisma/
│   ├── schema.prisma          # Database models (User, Report, Event, Registration, Gallery)
│   └── seed.ts                # Seed script for initial admin, volunteers & sample drives
├── public/                    # Static assets & icons
├── src/
│   ├── app/                   # Next.js App Router (Pages & Backend APIs)
│   │   ├── (public pages)/    # about, awareness, events, gallery, report, track
│   │   ├── admin/             # Role-protected Admin Dashboard & Management tabs
│   │   ├── api/               # Server API routes (auth, reports, events, uploads, analytics)
│   │   ├── login/ & register/ # Authentication & user registration flows
│   │   ├── profile/           # Volunteer profile & attendance history
│   │   ├── layout.tsx         # Root layout with responsive navigation & footer
│   │   └── page.tsx           # Homepage with verified impact & activity shortcuts
│   ├── components/            # Modular React client & server components
│   │   ├── charts/            # Recharts analytics visualizations
│   │   ├── features/          # Before/After slider, Report form, Admin tables
│   │   ├── layout/            # Navbar, Mobile menu drawer, Footer, Admin nav
│   │   ├── maps/              # Interactive Leaflet maps (pollution pins & picker)
│   │   └── ui/                # UI primitives & SampleDataBadge component
│   └── lib/                   # Shared backend utilities & security
│       ├── auth.ts            # JWT session issuance & verification
│       ├── db.ts              # Prisma database client singleton
│       ├── rbac.ts            # Role-Based Access Control (Admin / Volunteer)
│       ├── storage.ts         # Secure magic-byte photo validation & storage
│       ├── tracking.ts        # Unique Report ID generator (e.g. CF-2026-XXXX)
│       └── validators/        # Zod request validation schemas
├── tests/                     # Automated Vitest unit & integration test suites
├── uploads/                   # Local photo uploads directory (.gitignore protected)
├── .env.example               # Template environment configuration
├── DEPLOYMENT.md              # Full production guide (PostgreSQL, Cloudflare R2, Render)
├── package.json               # Dependencies & project scripts
├── tailwind.config.ts         # Custom environmental Forest & Lime palette
└── tsconfig.json              # TypeScript configuration
```

---

## 🚀 How to Deploy Live from GitHub `main` Branch

### Option 1: Deploy to Vercel (Recommended — 100% Free & Fastest)

Vercel is built specifically for Next.js and integrates natively with your GitHub repository:

1. Go to [vercel.com](https://vercel.com) and click **Sign Up** (or Log In) with **GitHub**.
2. Click **Add New...** -> **Project**.
3. Import your repository: **`Yashma07/cleanflow`**.
4. In the **Environment Variables** section, add:
   - `DATABASE_URL`: Your PostgreSQL connection string (e.g., from [Neon.tech](https://neon.tech) or [Supabase](https://supabase.com) free tier).
   - `JWT_SECRET`: Any random 32+ character secret string (e.g. `your-super-secure-production-jwt-secret-key-32chars`).
   - `NEXT_PUBLIC_APP_URL`: Your Vercel deployment URL (e.g. `https://cleanflow.vercel.app`).
5. Click **Deploy**. Vercel will build the app and give you a live production URL!
6. Every time you push a commit to `main`, Vercel automatically redeploys your site.

---

### Option 2: Deploy to Render (Web Service)

1. Go to [render.com](https://render.com) and log in with your GitHub account.
2. Click **New +** -> **Web Service**.
3. Connect your repository: **`Yashma07/cleanflow`**.
4. Configure the settings:
   - **Environment:** `Node`
   - **Branch:** `main`
   - **Build Command:**
     ```bash
     npm install && npx prisma generate && npx prisma db push && npm run build
     ```
   - **Start Command:**
     ```bash
     npm run start
     ```
5. Under **Environment Variables**, add:
   - `NODE_ENV` = `production`
   - `DATABASE_URL` = `file:./dev.db` (for SQLite with persistent disk) or your PostgreSQL URL
   - `JWT_SECRET` = `your-secure-random-secret-key-min-32-chars`
   - `NEXT_PUBLIC_APP_URL` = `https://your-cleanflow-app.onrender.com`
6. Click **Create Web Service**.

---

## 💻 Local Setup Instructions

### Prerequisites
- **Node.js** `20+`
- **npm**

```powershell
# 1. Clone repository
git clone https://github.com/Yashma07/cleanflow.git
cd cleanflow

# 2. Install dependencies
npm install

# 3. Configure local environment
Copy-Item .env.example .env

# 4. Generate & seed SQLite database
npx prisma generate
npx prisma db push
npm run db:seed

# 5. Start dev server
npm run dev
```

Visit `http://localhost:3000` in your browser.

---

## 🧪 Testing

Run the automated test suite:
```powershell
npm test
```
All 12 unit and integration tests verify authentication, input validation, role-based access control, and tracking ID generation.

---

## 🔑 Default Demonstration Accounts

| Role | Email | Password | Access |
|---|---|---|---|
| **Administrator** | `admin@cleanflow.org` | `Admin@Cleanflow123` | Full Admin Dashboard, Report Review, Event Creation |
| **Volunteer** | `maya@cleanflow.org` | `Volunteer@123` | Event Registration, Profile, Participation History |
| **Public User** | Any registered email | Custom password | Submit Reports, Track Status, Join Events |

> *Note: Rotate or customize administrative seed credentials before deploying to public environments.*
