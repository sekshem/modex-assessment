# Testing the System Locally

## Current Status ✅

- ✅ Node.js v20.17.0 installed
- ✅ npm 10.8.2 installed
- ✅ Backend dependencies installed
- ✅ Frontend dependencies installed
- ✅ Prisma Client generated
- ⚠️  .env files need to be created
- ⚠️  PostgreSQL needs to be set up
- ⚠️  Redis (optional) needs to be set up

## Step-by-Step Testing Guide

### Step 1: Create Environment Files

#### Backend (.env)
Create a file named `.env` in the root directory with:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticket_booking?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
```

#### Frontend (frontend/.env)
Create a file named `.env` in the `frontend` directory with:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_ENABLE_LIVE_UPDATES=false
VITE_POLLING_INTERVAL=5000
```

### Step 2: Set Up PostgreSQL

#### Option A: Using Docker (Recommended if Docker Desktop is installed)

```powershell
# Start PostgreSQL container
docker run -d --name postgres-ticket -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ticket_booking -p 5432:5432 postgres:15-alpine

# Verify it's running
docker ps
```

#### Option B: Install PostgreSQL Locally

1. Download from: https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember the password you set (or use 'postgres')
4. Update DATABASE_URL in .env if password is different

#### Option C: Use Cloud Database (for testing)

- Use a free PostgreSQL instance from:
  - Supabase (https://supabase.com)
  - Neon (https://neon.tech)
  - Railway (https://railway.app)
- Update DATABASE_URL in .env with the connection string

### Step 3: Set Up Redis (Optional)

Redis is only needed for the booking expiry worker. The system will work without it, but expired bookings won't be automatically released.

#### Option A: Using Docker

```powershell
docker run -d --name redis-ticket -p 6379:6379 redis:7-alpine
```

#### Option B: Install Redis Locally

- Windows: Use WSL2 or Docker
- Or skip Redis for now (system will work without it)

### Step 4: Run Database Migrations

```powershell
npm run prisma:migrate
```

This will:
- Create all database tables
- Set up relationships
- Add indexes and constraints

### Step 5: Seed the Database

```powershell
npm run seed
```

This creates:
- Sample users
- Sample slots/shows
- Sample seats
- A sample booking

### Step 6: Start the Backend

Open a new terminal/PowerShell window:

```powershell
npm run dev
```

You should see:
```
Server running on port 3000
API Documentation available at http://localhost:3000/api-docs
```

### Step 7: Start the Frontend

Open another terminal/PowerShell window:

```powershell
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### Step 8: Test the System

#### 8.1 Health Check

```powershell
# In PowerShell
Invoke-WebRequest -Uri http://localhost:3000/health

# Or in browser
# http://localhost:3000/health
```

Expected response:
```json
{"status":"ok","timestamp":"2024-12-25T..."}
```

#### 8.2 List Slots

```powershell
Invoke-WebRequest -Uri http://localhost:3000/api/slots | Select-Object -ExpandProperty Content
```

Or open in browser: http://localhost:3000/api/slots

#### 8.3 Test Frontend

1. Open browser: http://localhost:5173
2. You should see the home page with slots
3. Click on a slot to view details
4. Try selecting seats and creating a booking

#### 8.4 Run Tests

```powershell
# Backend unit tests
npm test

# Backend integration tests
npm test -- tests/integration

# Concurrency test (after seeding)
$env:TEST_SLOT_ID="<slot-id-from-seed>"
$env:TEST_USER_ID="<user-id-from-seed>"
npm run concurrency-test
```

## Quick Test Commands

### Test API Endpoints

```powershell
# Health check
curl http://localhost:3000/health

# List slots
curl http://localhost:3000/api/slots

# Get slot details (replace with actual ID)
curl http://localhost:3000/api/slots/<slot-id>

# Create booking (replace IDs)
$body = @{
    userId = "user-id-here"
    slotId = "slot-id-here"
    seats = @("1", "2")
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:3000/api/bookings -Method POST -Body $body -ContentType "application/json"
```

## Troubleshooting

### Database Connection Error

**Error**: `Can't reach database server`

**Solutions**:
1. Verify PostgreSQL is running: `docker ps` (if using Docker)
2. Check DATABASE_URL in .env matches your setup
3. Test connection: `psql -U postgres -d ticket_booking` (if psql is available)

### Redis Connection Error

**Error**: `Redis connection error`

**Solutions**:
1. Redis is optional - the system works without it
2. If you want booking expiry, start Redis: `docker run -d -p 6379:6379 redis:7-alpine`
3. Or comment out Redis usage in the code temporarily

### Port Already in Use

**Error**: `Port 3000 is already in use`

**Solutions**:
1. Change PORT in .env to another port (e.g., 3001)
2. Or stop the service using port 3000

### Migration Errors

**Error**: `Migration failed`

**Solutions**:
1. Ensure database exists
2. Check DATABASE_URL is correct
3. Try: `npm run prisma:migrate reset` (WARNING: deletes all data)

## Verification Checklist

- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Health endpoint returns 200 OK
- [ ] Can list slots via API
- [ ] Can view slots in frontend
- [ ] Can select seats
- [ ] Can create bookings
- [ ] Tests pass
- [ ] Concurrency test runs successfully

## Next Steps After Testing

1. **Deploy to Production**: See [DEPLOYMENT.md](./DEPLOYMENT.md)
2. **Record Video**: See [VIDEO_CHECKLIST.md](./VIDEO_CHECKLIST.md)
3. **Run E2E Tests**: `npm run test:e2e`
4. **Create Submission**: See [SUBMISSION_INSTRUCTIONS.md](./SUBMISSION_INSTRUCTIONS.md)

---

**Happy Testing!** 🚀

