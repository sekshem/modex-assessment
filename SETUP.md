# Setup Instructions

## Quick Start Commands

### Using Docker Compose (Easiest)

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Start all services (Postgres, Redis, App)
docker-compose up -d

# 3. Wait for services to be healthy, then run migrations
docker-compose exec app npx prisma migrate deploy

# 4. Seed the database
docker-compose exec app npm run seed

# 5. Access the API
# - API: http://localhost:3000
# - API Docs: http://localhost:3000/api-docs
# - Health: http://localhost:3000/health
```

### Local Development

```bash
# 1. Install dependencies
npm install

# 2. Setup environment
cp .env.example .env
# Edit .env with your database URL

# 3. Start PostgreSQL and Redis
# Option A: Using Docker
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:15-alpine
docker run -d -p 6379:6379 redis:7-alpine

# Option B: Use your local installations

# 4. Generate Prisma Client
npm run prisma:generate

# 5. Run migrations
npm run prisma:migrate

# 6. Seed database
npm run seed

# 7. Start development server
npm run dev
```

## Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run concurrency test
# First, get IDs from seeded data:
# - Get a slot ID: GET http://localhost:3000/api/slots
# - Get a user ID: Check database or seed output

export TEST_SLOT_ID=<slot-id-from-seed>
export TEST_USER_ID=<user-id-from-seed>
npm run concurrency-test
```

## Running Concurrency Test

The concurrency test simulates multiple simultaneous booking requests to verify no overbooking occurs.

```bash
# Set required environment variables
export TEST_SLOT_ID=<uuid>
export TEST_USER_ID=<uuid>
export CONCURRENT_REQUESTS=100  # Optional, default is 100

# Run the test
npm run concurrency-test
```

## Database Management

```bash
# Open Prisma Studio (Database GUI)
npm run prisma:studio

# Create a new migration
npm run prisma:migrate

# Apply migrations in production
npm run prisma:migrate:deploy
```

## Production Deployment

### Using Docker

```bash
docker-compose up -d
```

### Manual Deployment

```bash
# Build
npm run build

# Run migrations
npm run prisma:migrate:deploy

# Start server
npm start
```

## Troubleshooting

### Database Connection Issues

- Verify PostgreSQL is running: `docker ps` or `pg_isready`
- Check DATABASE_URL in .env file
- Ensure database exists: `createdb ticket_booking`

### Redis Connection Issues

- Verify Redis is running: `docker ps` or `redis-cli ping`
- Check REDIS_HOST and REDIS_PORT in .env
- Booking expiry worker requires Redis

### Port Already in Use

- Change PORT in .env file
- Or stop the service using the port

### Migration Errors

- Ensure database is empty or use `prisma migrate reset` (WARNING: deletes all data)
- Check Prisma schema matches database state

