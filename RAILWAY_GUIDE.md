# Baghdad Events - Railway Deployment Guide

Follow this guide to deploy Baghdad Events on Railway in just a few clicks.

---

## Step 1: Push Code to GitHub

Make sure your updated code is committed and pushed:

```bash
git add .
git commit -m "Railway deployment ready: PostgreSQL, Docker, health checks"
git push origin main
```

---

## Step 2: Create Railway Account & Project

1. Go to [railway.app](https://railway.app) and sign up/login
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your `baghdad-events` repository

---

## Step 3: Add PostgreSQL Database

1. In your Railway project, click **"New"** -> **"Database"** -> **"Add PostgreSQL"**
2. Railway will automatically:
   - Create the database
   - Generate a `DATABASE_URL` environment variable
   - Make it available to your service

> **No manual configuration needed!** The app automatically reads `DATABASE_URL`.

---

## Step 4: Add Environment Variables

1. Go to your service -> **"Variables"** tab
2. Click **"New Variable"** and add the following:

| Variable | Value | Required |
|----------|-------|----------|
| `DATABASE_URL` | Auto-filled by Railway PostgreSQL | Yes |
| `ADMIN_PASSWORD` | Your secure admin password | Yes |
| `JWT_SECRET` | Random long string (generate with `openssl rand -base64 32`) | Yes |
| `NODE_ENV` | `production` | Yes |
| `PORT` | `3000` | Yes (auto-set) |

### Optional Variables:
| Variable | Description | Default |
|----------|-------------|---------|
| `MAX_MAIN` | Max main list reservations | 150 |
| `MAX_SPARE` | Max spare list reservations | 20 |
| `UPLOADS_DIR` | Uploads storage path | `/app/uploads` |

---

## Step 5: Deploy!

1. Railway will **auto-detect the Dockerfile** and deploy
2. The build process:
   - Installs dependencies
   - Generates Prisma client
   - Builds frontend (Vite -> `dist/`)
   - Builds backend (TypeScript -> `dist-server/`)
   - Runs Prisma migrations
   - Seeds initial data (if database is empty)
   - Starts production server
3. Wait for the deployment to finish (green checkmark)

---

## Step 6: Verify Deployment

1. Click the **deployment URL** (e.g., `https://baghdad-events.up.railway.app`)
2. Visit `/health` endpoint to verify the server is running
3. Visit the main page to see your app
4. Access `/admin` and use your `ADMIN_PASSWORD` to log in

---

## Troubleshooting

### Build Failures

**Problem:** Build fails with "Cannot find module"

**Solution:**
- Make sure `postinstall` script is in package.json
- Check that `prisma generate` runs during build

### Database Connection Errors

**Problem:** "Can't reach database" or connection timeout

**Solution:**
- Verify `DATABASE_URL` is set and points to PostgreSQL
- Ensure PostgreSQL service is running (green dot in Railway dashboard)
- Check that migrations ran successfully in deploy logs

### 404 Errors on Page Refresh

**Problem:** Works on home page, but 404 on `/admin` or other routes

**Solution:**
- This is fixed by the SPA fallback in `src/server/index.ts`
- The server serves `index.html` for all non-API routes

### Uploaded Images Disappear

**Problem:** Images uploaded in admin panel disappear after redeploy

**Solution:**
- Add a **Railway Volume** mounted at `/app/uploads`
- Or use external storage like AWS S3, Cloudinary, etc.

**To add a Volume:**
1. Railway Dashboard -> Your Service -> "Volumes" tab
2. Click "New Volume"
3. Mount Path: `/app/uploads`
4. Size: 1GB (or more as needed)

### Admin Login Not Working

**Problem:** Can't log in to admin dashboard

**Solution:**
- Verify `ADMIN_PASSWORD` environment variable is set
- Check that `JWT_SECRET` is set and is a valid string
- Clear browser localStorage and try again

---

## Environment Reference

### Required Environment Variables

```env
DATABASE_URL=postgresql://user:password@host:port/db
ADMIN_PASSWORD=your-secure-password
JWT_SECRET=your-random-secret-key
NODE_ENV=production
PORT=3000
```

### Database Migration Commands (if needed)

If you need to manually run migrations:

```bash
# Using Railway CLI
railway login
railway link

# Run migrations
railway run npx prisma migrate deploy

# Seed data
railway run npx tsx src/server/seed.ts

# Open Prisma Studio
railway run npx prisma studio
```

---

## Architecture

```
User -> Railway Load Balancer -> Docker Container
                                      |
                    +-----------------+-----------------+
                    |                                   |
              Frontend (dist/)                    Backend (dist-server/)
            (React + Vite static)             (Express + tRPC + Prisma)
                    |                                   |
                    +-----------------+-----------------+
                                      |
                              PostgreSQL (Railway DB)
```

- **Frontend**: React 19 + Vite -> built to `dist/`, served by Express
- **Backend**: Express + tRPC + Prisma -> compiled to `dist-server/`
- **Database**: PostgreSQL via Railway
- **File Uploads**: Local filesystem (add Volume for persistence)

---

## What Changed for Railway

1. **Database**: SQLite -> PostgreSQL (Railway-native, auto-managed)
2. **Dockerfile**: Multi-stage build for optimized production image
3. **Health Check**: Added `/health` endpoint for Railway monitoring
4. **Server Binding**: Now binds to `0.0.0.0` (required for Docker)
5. **Uploads Path**: Configurable via `UPLOADS_DIR` env var
6. **Migrations**: Auto-run on container startup via `prisma migrate deploy`
7. **Seeding**: Auto-seeds initial data if database is empty

---

## Support

If you still have issues:
1. Check **Railway deployment logs** (Dashboard -> Service -> Deployments -> Logs)
2. Check **/health** endpoint: `https://your-app.up.railway.app/health`
3. Verify all environment variables are set correctly
