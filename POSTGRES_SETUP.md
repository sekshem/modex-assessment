# PostgreSQL Setup Guide

## Option 1: Docker (Easiest - if Docker Desktop is installed)

```powershell
# Start PostgreSQL container
docker run -d --name postgres-ticket `
  -e POSTGRES_PASSWORD=postgres `
  -e POSTGRES_DB=ticket_booking `
  -p 5432:5432 `
  postgres:15-alpine

# Verify it's running
docker ps

# Test connection (if psql is available)
docker exec -it postgres-ticket psql -U postgres -d ticket_booking
```

## Option 2: Install PostgreSQL Locally

### Windows

1. **Download**: https://www.postgresql.org/download/windows/
2. **Install**: Use the installer (pgAdmin included)
3. **During installation**:
   - Set password to `postgres` (or remember your password)
   - Port: 5432 (default)
   - Locale: Default
4. **After installation**:
   - Open pgAdmin or psql
   - Create database: `CREATE DATABASE ticket_booking;`
   - Or use command line: `createdb ticket_booking`

### Verify Installation

```powershell
# If psql is in PATH
psql -U postgres -d ticket_booking

# Or use pgAdmin (GUI tool)
```

## Option 3: Cloud Database (Free Tier)

### Supabase (Recommended)

1. Go to https://supabase.com
2. Sign up (free)
3. Create new project
4. Go to Settings > Database
5. Copy connection string
6. Update DATABASE_URL in .env

Example:
```
DATABASE_URL="postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres"
```

### Neon

1. Go to https://neon.tech
2. Sign up (free)
3. Create project
4. Copy connection string
5. Update DATABASE_URL in .env

## Option 4: Railway (Free Tier)

1. Go to https://railway.app
2. Sign up
3. New Project > Database > PostgreSQL
4. Copy connection string
5. Update DATABASE_URL in .env

## After Setup

Once PostgreSQL is running:

```powershell
# Run migrations
npm run prisma:migrate

# Seed database
npm run seed
```

## Test Connection

```powershell
# If psql is available
psql "postgresql://postgres:postgres@localhost:5432/ticket_booking"

# Or test via Prisma
npm run prisma:studio
```

---

**Choose the option that works best for you!**

