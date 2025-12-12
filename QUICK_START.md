# Quick Start - Exact Commands

## Complete Setup and Run Instructions

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env if needed (defaults should work for Docker setup)
```

### Step 3: Start Services with Docker Compose
```bash
# Start PostgreSQL, Redis, and App
docker-compose up -d

# Wait ~10 seconds for services to be ready
```

### Step 4: Run Database Migrations
```bash
# Option A: Using Docker
docker-compose exec app npx prisma migrate deploy

# Option B: Local (if running locally)
npm run prisma:generate
npm run prisma:migrate
```

### Step 5: Seed Sample Data
```bash
# Option A: Using Docker
docker-compose exec app npm run seed

# Option B: Local
npm run seed
```

### Step 6: Verify Setup
```bash
# Check health endpoint
curl http://localhost:3000/health

# List slots
curl http://localhost:3000/api/slots

# View API docs
# Open browser: http://localhost:3000/api-docs
```

### Step 7: Run Concurrency Test
```bash
# Get slot and user IDs from seed output or API
# Example: GET http://localhost:3000/api/slots

# Set environment variables
export TEST_SLOT_ID=<slot-id-from-seed>
export TEST_USER_ID=<user-id-from-seed>

# Run test
npm run concurrency-test
```

## Example API Calls

### Create a Slot (Admin)
```bash
curl -X POST http://localhost:3000/api/admin/slots \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Concert: Rock Night",
    "startTime": "2024-12-25T20:00:00Z",
    "totalSeats": 50
  }'
```

### List Slots
```bash
curl http://localhost:3000/api/slots
```

### Create a Booking
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "<user-id>",
    "slotId": "<slot-id>",
    "seats": ["1", "2", "3"]
  }'
```

### Get Booking Status
```bash
curl http://localhost:3000/api/bookings/<booking-id>
```

## Running Tests

```bash
# All tests
npm test

# With coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

## Development Mode

```bash
# Start with hot reload
npm run dev
```

## Production Build

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## Stop Services

```bash
# Stop Docker containers
docker-compose down

# Stop and remove volumes (WARNING: deletes data)
docker-compose down -v
```

