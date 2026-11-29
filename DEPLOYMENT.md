# CLEANFLOW — Production Deployment & PostgreSQL Migration Guide

## 1. Switch Database from SQLite to PostgreSQL

CLEANFLOW currently uses local SQLite (`prisma/dev.db`) for zero-friction local development. For multi-user online deployment:

1. Provision a managed PostgreSQL database (e.g., Neon, Supabase, Railway, or AWS RDS).
2. In `prisma/schema.prisma`, update the datasource provider:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. Set `DATABASE_URL` in your production environment:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/cleanflow?sslmode=require"
   ```
4. Generate Prisma client and push/migrate schema:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init_postgres
   # For CI/CD production:
   npx prisma migrate deploy
   ```

## 2. Configure Cloud Image Storage

Locally, `src/lib/storage.ts` saves validated images into `./uploads/` outside `public/` and serves them via `/api/uploads/[filename]`.
If deploying to a serverless host with an ephemeral filesystem (such as Vercel):
- Update `saveUploadedImage` and `readUploadedImage` in `src/lib/storage.ts` to upload to **AWS S3**, **Cloudflare R2**, **Supabase Storage**, or **Cloudinary**.
- Keep the existing `validateImageFileMetadata` and `detectImageExtensionFromBytes` checks before forwarding uploads to object storage.

## 3. Secure Secrets & Admin Credentials

1. Generate a unique 32+ character `JWT_SECRET` (for example with `openssl rand -base64 48`) and set it in your hosting provider's environment variables.
2. Set `NODE_ENV="production"` and `NEXT_PUBLIC_APP_URL="https://your-domain.com"`.
3. **Rotate or delete demo accounts** before public launch:
   - Set strong `ADMIN_SEED_EMAIL` and `ADMIN_SEED_PASSWORD` environment variables before seeding a fresh production database, or change the password after first login using `/forgot-password` / `/reset-password`.

## 4. Optional Email Integration (Resend)

CLEANFLOW includes safe conditional email delivery in `src/lib/mailer.ts` for password resets and notifications.
- When `RESEND_API_KEY` and `EMAIL_FROM` are unset, the app **never pretends an email was sent**.
- To enable real emails in production, configure:
  ```env
  RESEND_API_KEY="re_..."
  EMAIL_FROM="CLEANFLOW <notifications@your-domain.com>"
  ```
