# Deployment Instructions

Complete guide for deploying the Ticket Booking System to production.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Backend Deployment (Render/Railway)](#backend-deployment)
4. [Frontend Deployment (Vercel)](#frontend-deployment)
5. [Database Setup](#database-setup)
6. [Environment Variables](#environment-variables)
7. [Verification](#verification)
8. [CI/CD Configuration](#cicd-configuration)

---

## Prerequisites

- GitHub account
- Render account (or Railway)
- Vercel account
- Node.js 20+ installed locally
- Docker and Docker Compose (for local development)
- Git installed

---

## Local Development Setup

### Using Docker Compose

```bash
# Start all services (Postgres, Redis, Backend)
docker-compose -f docker-compose.dev.yml up -d

# Run migrations
docker-compose -f docker-compose.dev.yml exec backend npx prisma migrate deploy

# Seed database
docker-compose -f docker-compose.dev.yml exec backend npm run seed

# View logs
docker-compose -f docker-compose.dev.yml logs -f backend

# Stop services
docker-compose -f docker-compose.dev.yml down
```

### Manual Setup

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your local database URL

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed database
npm run seed

# Start development server
npm run dev
```

---

## Backend Deployment

### Option 1: Render

#### Step 1: Create Web Service

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Select the repository and branch (`main`)

#### Step 2: Configure Service

**Name**: `ticket-booking-backend`  
**Region**: Choose closest to your users  
**Branch**: `main`  
**Root Directory**: `/` (root of repository)

**Build Command**:
```bash
npm install && npm run build
```

**Start Command**:
```bash
npm start
```

**Environment**: `Node`

#### Step 3: Add Environment Variables

Click **"Environment"** tab and add:

```bash
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
NODE_ENV=production
PORT=3000
LOG_LEVEL=info
```

#### Step 4: Create PostgreSQL Database

1. Click **"New +"** → **"PostgreSQL"**
2. Name: `ticket-booking-db`
3. Database: `ticket_booking`
4. Copy the **Internal Database URL** (for Render services)
5. Copy the **External Connection String** (for local access)
6. Add to backend service environment variables as `DATABASE_URL`

#### Step 5: Create Redis Instance

1. Click **"New +"** → **"Redis"**
2. Name: `ticket-booking-redis`
3. Copy connection details
4. Add to backend service environment variables

#### Step 6: Deploy

1. Click **"Manual Deploy"** → **"Deploy latest commit"**
2. Wait for build to complete
3. Check logs for any errors
4. Your backend URL: `https://ticket-booking-backend.onrender.com`

#### Step 7: Run Migrations

After first deployment, run migrations:

```bash
# Option 1: Via Render Shell
# Click "Shell" tab in Render dashboard
npx prisma migrate deploy

# Option 2: Via local connection
# Use external database URL
DATABASE_URL="your-external-db-url" npx prisma migrate deploy
```

### Option 2: Railway

#### Step 1: Create Project

1. Go to [Railway Dashboard](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository

#### Step 2: Add Services

1. **PostgreSQL**: Click **"New"** → **"Database"** → **"Add PostgreSQL"**
2. **Redis**: Click **"New"** → **"Database"** → **"Add Redis"**
3. **Web Service**: Click **"New"** → **"GitHub Repo"** → Select your repo

#### Step 3: Configure Web Service

**Settings** → **Deploy**:
- **Root Directory**: `/`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`

#### Step 4: Add Environment Variables

Railway automatically provides database URLs. Add:

```bash
DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_HOST=${{Redis.REDIS_HOST}}
REDIS_PORT=${{Redis.REDIS_PORT}}
REDIS_PASSWORD=${{Redis.REDIS_PASSWORD}}
NODE_ENV=production
PORT=3000
LOG_LEVEL=info
```

#### Step 5: Deploy

Railway auto-deploys on push to `main`. Or click **"Deploy"** manually.

---

## Frontend Deployment

### Vercel Deployment

#### Step 1: Import Project

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Select the repository

#### Step 2: Configure Project

**Framework Preset**: Vite  
**Root Directory**: `frontend`  
**Build Command**: `npm run build`  
**Output Directory**: `dist`  
**Install Command**: `npm install`

#### Step 3: Add Environment Variables

Click **"Environment Variables"** and add:

```bash
VITE_API_BASE_URL=https://your-backend-url.onrender.com/api
VITE_ENABLE_LIVE_UPDATES=false
VITE_POLLING_INTERVAL=5000
```

**Important**: Replace `your-backend-url.onrender.com` with your actual backend URL.

#### Step 4: Deploy

1. Click **"Deploy"**
2. Wait for build to complete
3. Your frontend URL: `https://your-project.vercel.app`

#### Step 5: Update Backend CORS

Add your Vercel URL to backend CORS configuration:

```typescript
// In backend src/index.ts
app.use(cors({
  origin: [
    'http://localhost:5173',
    'https://your-project.vercel.app'
  ]
}));
```

Redeploy backend after CORS update.

---

## Database Setup

### Running Migrations

#### On Render

```bash
# Via Render Shell
cd /opt/render/project/src
npx prisma migrate deploy
```

#### On Railway

```bash
# Via Railway CLI
railway run npx prisma migrate deploy
```

#### Via Local Connection

```bash
# Use external database URL
DATABASE_URL="postgresql://user:pass@host:5432/db" npx prisma migrate deploy
```

### Seeding Database

```bash
# Via Render Shell or Railway CLI
npm run seed
```

Or via local connection:
```bash
DATABASE_URL="your-external-db-url" npm run seed
```

---

## Environment Variables

### Backend Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `REDIS_HOST` | Redis hostname | `redis-12345.redislabs.com` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password | `your-password` |
| `NODE_ENV` | Environment | `production` |
| `PORT` | Server port | `3000` |
| `LOG_LEVEL` | Logging level | `info` |
| `JWT_SECRET` | JWT secret (if using auth) | `your-secret-key` |

### Frontend Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `https://backend.onrender.com/api` |
| `VITE_ENABLE_LIVE_UPDATES` | Enable polling | `false` |
| `VITE_POLLING_INTERVAL` | Polling interval (ms) | `5000` |

### Setting Secrets in GitHub

For CI/CD workflows:

1. Go to repository → **Settings** → **Secrets and variables** → **Actions**
2. Add secrets:
   - `VERCEL_TOKEN`: Get from Vercel → Settings → Tokens
   - `VERCEL_ORG_ID`: Get from Vercel → Settings → General
   - `VERCEL_PROJECT_ID`: Get from Vercel project settings
   - `RENDER_API_KEY`: Get from Render → Account Settings → API Keys
   - `RENDER_SERVICE_ID`: Get from Render service settings

---

## Verification

### 1. Health Check

```bash
# Backend health
curl https://your-backend.onrender.com/health

# Expected response:
# {"status":"ok","timestamp":"2024-12-25T10:00:00.000Z"}
```

### 2. API Endpoints

```bash
# List slots
curl https://your-backend.onrender.com/api/slots

# Get slot details
curl https://your-backend.onrender.com/api/slots/{slot-id}

# Create booking (replace with actual IDs)
curl -X POST https://your-backend.onrender.com/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id",
    "slotId": "slot-id",
    "seats": ["1", "2"]
  }'
```

### 3. Frontend Verification

1. Open frontend URL: `https://your-project.vercel.app`
2. Open browser DevTools → Network tab
3. Navigate through the app
4. Verify API calls are made to backend
5. Check for CORS errors

### 4. Database Verification

```bash
# Connect to database (using external connection string)
psql "postgresql://user:pass@host:5432/db"

# Check tables
\dt

# Check bookings
SELECT * FROM bookings LIMIT 10;
```

---

## CI/CD Configuration

### GitHub Actions Workflows

The repository includes three workflows:

1. **`.github/workflows/backend-ci.yml`**: Backend lint, test, build
2. **`.github/workflows/frontend-ci.yml`**: Frontend lint, test, build
3. **`.github/workflows/deploy.yml`**: Deployment automation

### Workflow Triggers

- **Push to `main`**: Runs all tests and builds
- **Pull Request**: Runs tests only
- **Manual**: Can trigger deployment via workflow_dispatch

### Setting Up CI/CD

1. **Enable GitHub Actions**: Already enabled by default
2. **Add Secrets**: See [Environment Variables](#environment-variables)
3. **Push to main**: Workflows run automatically

### Docker Image Registry

Backend builds Docker image and pushes to GitHub Container Registry:

```bash
# Pull image
docker pull ghcr.io/your-username/your-repo/backend:main

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="..." \
  -e REDIS_HOST="..." \
  ghcr.io/your-username/your-repo/backend:main
```

---

## Troubleshooting

### Backend Issues

**Build fails**:
- Check Node.js version (should be 20+)
- Verify all dependencies in package.json
- Check build logs for specific errors

**Database connection fails**:
- Verify DATABASE_URL is correct
- Check database is accessible (not private IP only)
- Ensure migrations have run

**Redis connection fails**:
- Verify REDIS_HOST and REDIS_PORT
- Check Redis instance is running
- Verify network connectivity

### Frontend Issues

**Build fails**:
- Check VITE_API_BASE_URL is set
- Verify all dependencies installed
- Check for TypeScript errors

**API calls fail**:
- Verify VITE_API_BASE_URL points to correct backend
- Check CORS configuration in backend
- Verify backend is running and accessible

**CORS errors**:
- Add frontend URL to backend CORS whitelist
- Redeploy backend after CORS update

### Common Errors

**"Cannot find module '@prisma/client'"**:
```bash
# Run migrations to generate Prisma Client
npx prisma migrate deploy
```

**"Database connection timeout"**:
- Check database URL format
- Verify database is accessible from deployment platform
- Check firewall rules

**"Redis connection refused"**:
- Verify Redis host and port
- Check Redis instance is running
- Verify network connectivity

---

## Production Checklist

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Database created and migrations run
- [ ] Redis instance created and connected
- [ ] Environment variables configured
- [ ] CORS configured correctly
- [ ] Health checks passing
- [ ] API endpoints responding
- [ ] Frontend can communicate with backend
- [ ] SSL certificates active (HTTPS)
- [ ] Monitoring configured
- [ ] Logs accessible
- [ ] Database backups enabled

---

## Next Steps

1. Set up monitoring (e.g., Sentry, LogRocket)
2. Configure alerts for errors
3. Set up database backups
4. Configure CDN for frontend assets
5. Set up staging environment
6. Configure rate limiting
7. Set up API analytics

---

**Last Updated**: December 2024  
**Version**: 1.0

