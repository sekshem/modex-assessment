# Quick Test Guide

Fastest way to test the system locally.

## Prerequisites Check

Run the test script:
```powershell
.\scripts\test-local-setup.ps1
```

## Minimal Setup (Without Docker)

### 1. Create .env Files

**Root `.env`**:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticket_booking?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
NODE_ENV=development
```

**Frontend `frontend/.env`**:
```
VITE_API_BASE_URL=http://localhost:3000/api
```

### 2. Start PostgreSQL (Choose One)

**Option A: Docker**
```powershell
docker run -d --name pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ticket_booking -p 5432:5432 postgres:15-alpine
```

**Option B: Local Installation**
- Install PostgreSQL from https://www.postgresql.org/download/
- Create database: `createdb ticket_booking`
- Update DATABASE_URL if password differs

### 3. Setup Database

```powershell
# Generate Prisma Client (already done)
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Seed data
npm run seed
```

### 4. Start Services

**Terminal 1 - Backend:**
```powershell
npm run dev
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm run dev
```

### 5. Test

1. **Backend**: http://localhost:3000/health
2. **Frontend**: http://localhost:5173
3. **API Docs**: http://localhost:3000/api-docs

## Quick API Test

```powershell
# Health check
Invoke-WebRequest http://localhost:3000/health

# List slots
Invoke-WebRequest http://localhost:3000/api/slots
```

## Skip Redis (Optional)

The system works without Redis. Booking expiry won't work, but all other features will.

---

**That's it!** The system should be running and ready to test.

