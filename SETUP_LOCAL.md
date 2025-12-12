# Local Setup Instructions

## Prerequisites

- Node.js 20+ ✅ (Installed: v20.17.0)
- npm 10+ ✅ (Installed: 10.8.2)
- PostgreSQL 15+ (Check below)
- Redis 7+ (Optional, for booking expiry worker)

## Step-by-Step Setup

### 1. Install Dependencies ✅

```bash
# Backend (already done)
npm install

# Frontend (already done)
cd frontend
npm install
cd ..
```

### 2. Set Up Environment Variables

Create `.env` file in root directory:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ticket_booking?schema=public"
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
```

Create `frontend/.env` file:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_ENABLE_LIVE_UPDATES=false
VITE_POLLING_INTERVAL=5000
```

### 3. Set Up Database

#### Option A: Using PostgreSQL (if installed)

```bash
# Create database
createdb ticket_booking

# Or using psql
psql -U postgres -c "CREATE DATABASE ticket_booking;"
```

#### Option B: Using Docker (if Docker Desktop is installed)

```bash
# Start PostgreSQL only
docker run -d --name postgres-demo -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=ticket_booking -p 5432:5432 postgres:15-alpine

# Start Redis only
docker run -d --name redis-demo -p 6379:6379 redis:7-alpine
```

### 4. Generate Prisma Client

```bash
npm run prisma:generate
```

### 5. Run Migrations

```bash
npm run prisma:migrate
```

### 6. Seed Database

```bash
npm run seed
```

### 7. Start Services

#### Terminal 1: Backend
```bash
npm run dev
```

#### Terminal 2: Frontend
```bash
cd frontend
npm run dev
```

### 8. Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Docs**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

## Testing

### Run Tests
```bash
# Backend tests
npm test

# Frontend tests
cd frontend && npm test

# E2E tests
npm run test:e2e
```

### Concurrency Test
```bash
# First, get slot and user IDs from seeded data
# Then:
export TEST_SLOT_ID="<slot-id>"
export TEST_USER_ID="<user-id>"
npm run concurrency-test
```

## Troubleshooting

### Database Connection Error
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env
- Verify database exists

### Redis Connection Error
- Redis is optional (booking expiry won't work without it)
- Can start backend without Redis for basic testing

### Port Already in Use
- Change PORT in .env
- Or stop the service using the port

