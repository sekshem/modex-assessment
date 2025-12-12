# Ticket Booking System

A production-ready, full-stack ticket booking system built for the Modex Assessment. The system handles concurrent seat reservations for shows, trips, and appointment slots with robust concurrency control to prevent overbooking.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen.svg)
![TypeScript](https://img.shields.io/badge/typescript-5.3.3-blue.svg)
![React](https://img.shields.io/badge/react-18.2.0-blue.svg)

## 🎯 Project Summary

The Ticket Booking System is a high-performance platform designed to handle concurrent seat reservations while preventing overbooking. It features:

- **Dual Concurrency Control**: Both pessimistic (SELECT FOR UPDATE) and optimistic (version-based) locking strategies
- **Automatic Booking Expiry**: Background workers release expired PENDING bookings after 2 minutes
- **Real-time Seat Availability**: Frontend polling for live seat updates
- **Comprehensive Testing**: Unit, integration, and concurrency test harness
- **Production Deployment**: Fully deployed on Render (backend) and Vercel (frontend)
- **CI/CD Pipeline**: Automated testing and deployment via GitHub Actions

### Objective

Build a scalable ticket booking system that:
1. Prevents overbooking under high concurrency
2. Provides a seamless user experience
3. Demonstrates production-ready code quality
4. Includes comprehensive testing and documentation

---

## 🛠 Technologies Used

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js 4.18
- **Language**: TypeScript 5.3
- **Database**: PostgreSQL 15
- **ORM**: Prisma 5.7
- **Queue**: BullMQ with Redis 7
- **Testing**: Jest + Supertest
- **Validation**: Express-validator
- **Logging**: Winston

### Frontend
- **Framework**: React 18
- **Language**: TypeScript 5.3
- **Build Tool**: Vite 5
- **Routing**: React Router 6
- **State Management**: React Context API
- **HTTP Client**: Axios
- **Testing**: Vitest + React Testing Library

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **CI/CD**: GitHub Actions
- **Backend Hosting**: Render / Railway
- **Frontend Hosting**: Vercel
- **Database**: Managed PostgreSQL
- **Cache/Queue**: Managed Redis

---

## 🚀 Quick Start (Docker)

The fastest way to run the entire system locally:

### Prerequisites
- Docker and Docker Compose installed
- Git installed

### Single Command Demo

```bash
# Clone and run everything in one command
git clone https://github.com/your-username/ticket-booking-system.git
cd ticket-booking-system
chmod +x scripts/demo.sh
./scripts/demo.sh

# Or using docker-compose directly
docker-compose -f docker-compose.demo.yml up
```

This will:
- Start PostgreSQL, Redis, Backend, and Frontend
- Run migrations automatically
- Seed the database
- Start all services

Access at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3000
- **API Docs**: http://localhost:3000/api-docs

### Manual Setup (Alternative)

```bash
# 1. Clone the repository
git clone https://github.com/your-username/ticket-booking-system.git
cd ticket-booking-system

# 2. Start all services (Postgres, Redis, Backend)
docker-compose -f docker-compose.dev.yml up -d

# 3. Wait for services to be healthy (~10 seconds)
docker-compose -f docker-compose.dev.yml ps

# 4. Run database migrations
docker-compose -f docker-compose.dev.yml exec backend npx prisma migrate deploy

# 5. Seed the database with sample data
docker-compose -f docker-compose.dev.yml exec backend npm run seed

# 6. Access the application
# Backend API: http://localhost:3000
# API Docs: http://localhost:3000/api-docs
# Health Check: http://localhost:3000/health
```

### Stop Services

```bash
# Stop all services
docker-compose -f docker-compose.dev.yml down

# Stop and remove volumes (WARNING: deletes data)
docker-compose -f docker-compose.dev.yml down -v
```

---

## 💻 Local Development

### Backend Setup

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

The backend will be available at `http://localhost:3000`

### Frontend Setup

```bash
# 1. Navigate to frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Setup environment
cp .env.example .env
# Edit .env: VITE_API_BASE_URL=http://localhost:3000/api

# 4. Start development server
npm run dev
```

The frontend will be available at `http://localhost:5173`

### Database Management

```bash
# Open Prisma Studio (Database GUI)
npm run prisma:studio

# Create a new migration
npm run prisma:migrate

# Apply migrations in production
npm run prisma:migrate:deploy
```

---

## 🧪 Testing

### Run All Tests

```bash
# Backend tests
npm test

# Frontend tests
cd frontend && npm test

# E2E tests (Playwright)
npm run test:e2e
```

### Run with Coverage

```bash
# Backend coverage
npm run test:coverage

# Frontend coverage
cd frontend && npm run test:coverage
```

### E2E Testing

```bash
# Run E2E tests
npm run test:e2e

# Run with UI
npm run test:e2e:ui

# Run in headed mode
npm run test:e2e:headed
```

### Concurrency Test

The concurrency test simulates multiple simultaneous booking requests to verify no overbooking occurs.

```bash
# 1. Ensure backend is running and database is seeded
# 2. Get a slot ID and user ID from the seeded data
#    Option A: Check seed output
#    Option B: GET http://localhost:3000/api/slots

# 3. Set environment variables
export TEST_SLOT_ID="your-slot-id-here"
export TEST_USER_ID="your-user-id-here"
export CONCURRENT_REQUESTS=100  # Optional, default is 100

# 4. Run the test
npm run concurrency-test
```

**Expected Output**:
```
Concurrency Test - Ticket Booking System
============================================================
Total Requests: 100
Successful Bookings: X (≤ available seats)
Failed Bookings: Y
Duration: Xms
✅ PASS: No overbooking detected
```

### Simulating Concurrent Bookings

#### Method 1: Using the Concurrency Test Script

```bash
# Run with custom parameters
CONCURRENT_REQUESTS=200 npm run concurrency-test
```

#### Method 2: Using curl in Parallel

```bash
# Create a script to send concurrent requests
for i in {1..100}; do
  curl -X POST http://localhost:3000/api/bookings \
    -H "Content-Type: application/json" \
    -d "{\"userId\":\"user-id\",\"slotId\":\"slot-id\",\"seats\":[\"$i\"]}" &
done
wait
```

#### Method 3: Using Apache Bench (ab)

```bash
# Install Apache Bench
# macOS: brew install httpd
# Linux: apt-get install apache2-utils

# Create a test file
echo '{"userId":"user-id","slotId":"slot-id","seats":["1"]}' > booking.json

# Run concurrent requests
ab -n 100 -c 10 -p booking.json -T application/json \
  http://localhost:3000/api/bookings
```

#### Method 4: Using Postman Collection Runner

1. Import the Postman collection (see below)
2. Open Collection Runner
3. Set iterations to 100
4. Set delay to 0ms
5. Run the "Create Booking" request

**Verification**: After running any method, verify:
- No more seats were booked than available
- Database constraints were enforced
- Booking statuses are correct (CONFIRMED or FAILED)

---

## 🚢 Deployment

### Production URLs

- **Frontend**: `https://your-project.vercel.app`
- **Backend**: `https://your-backend.onrender.com`
- **API Documentation**: `https://your-backend.onrender.com/api-docs`
- **Health Check**: `https://your-backend.onrender.com/health`

### Environment Variables

#### Backend (Render/Railway)

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@host:5432/db` |
| `REDIS_HOST` | Redis hostname | `redis-12345.redislabs.com` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password | `your-password` |
| `NODE_ENV` | Environment | `production` |
| `PORT` | Server port | `3000` |
| `LOG_LEVEL` | Logging level | `info` |

#### Frontend (Vercel)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API URL | `https://backend.onrender.com/api` |
| `VITE_ENABLE_LIVE_UPDATES` | Enable polling | `false` |
| `VITE_POLLING_INTERVAL` | Polling interval (ms) | `5000` |

### Deployment Steps

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

**Quick Summary**:
1. Deploy backend to Render/Railway
2. Create PostgreSQL and Redis instances
3. Configure environment variables
4. Run migrations
5. Deploy frontend to Vercel
6. Configure API base URL
7. Update backend CORS settings

---

## 📹 Video Submission

A video demonstration is required as part of the assessment. Follow the detailed guide in [VIDEO_CHECKLIST.md](./VIDEO_CHECKLIST.md).

### Quick Checklist

- [ ] **Duration**: 6-8 minutes
- [ ] **Show Project Structure**: File explorer with key files
- [ ] **Backend Deployment**: Render/Railway dashboard, environment variables, logs
- [ ] **Frontend Deployment**: Vercel dashboard, environment variables
- [ ] **Feature Demo**:
  - [ ] Create slot (admin)
  - [ ] List slots (user)
  - [ ] Seat selection with visual grid
  - [ ] Create booking with Network tab visible
- [ ] **Concurrency Test**: Run test script, show results, verify no overbooking
- [ ] **Architecture**: Show code (locking implementation), explain design decisions
- [ ] **Testing**: Run tests, show coverage
- [ ] **Conclusion**: Summarize key features

### What to Include

1. **Live Deployment**: Show both frontend and backend URLs working
2. **Network Tab**: Demonstrate API calls with request/response visible
3. **Concurrency Test**: Run the test and show no overbooking occurred
4. **Code Walkthrough**: Explain concurrency control implementation
5. **Architecture**: Discuss design decisions and tradeoffs

### Recording Tips

- Use 1920x1080 or higher resolution
- Keep DevTools Network tab visible during API calls
- Speak clearly and at a moderate pace
- Highlight important parts with cursor or annotations
- Test everything before recording

See [VIDEO_SCRIPT.md](./VIDEO_SCRIPT.md) for a complete script with timing.

---

## 🎬 Demo Recordings

See [README_DEMOS.md](./README_DEMOS.md) for instructions on recording GIFs and screenshots.

### Quick Recording

```bash
# Record a demo GIF
chmod +x scripts/record-demo.sh
./scripts/record-demo.sh booking-flow

# Capture screenshots
chmod +x scripts/capture-screenshots.sh
./scripts/capture-screenshots.sh
```

---

## 📋 Known Limitations & Assumptions

### Limitations

1. **Authentication**: Mock authentication implemented. Production would use JWT/OAuth.
2. **Payment Processing**: Not implemented. Assumes external payment gateway integration.
3. **Email/SMS Notifications**: Placeholder implementation. Production would integrate with SendGrid/Twilio.
4. **Multi-tenancy**: Designed for single organization. Multi-tenant support would require additional isolation.
5. **Rate Limiting**: Basic rate limiting implemented. Production would use more sophisticated solutions.
6. **Monitoring**: Basic logging implemented. Production would use APM tools (New Relic, Datadog).

### Assumptions

1. **Booking Expiry**: 2-minute timeout is configurable. Production might vary by slot type.
2. **Seat Layout**: Flexible JSON structure allows custom layouts, but defaults to simple numbered seats.
3. **Time Zones**: All times stored in UTC. Frontend handles timezone conversion.
4. **Scalability**: Architecture designed for 10,000+ req/s, but initial deployment targets 100-1000 req/s.
5. **Database**: Assumes managed PostgreSQL with connection pooling.
6. **Redis**: Assumes managed Redis instance with persistence enabled.

---

## 📚 Documentation

- **[DEPLOYMENT.md](./DEPLOYMENT.md)**: Complete deployment guide
- **[README_DESIGN.md](./README_DESIGN.md)**: System design document
- **[VIDEO_SCRIPT.md](./VIDEO_SCRIPT.md)**: Video submission script
- **[VIDEO_CHECKLIST.md](./VIDEO_CHECKLIST.md)**: Step-by-step video checklist
- **[VERIFICATION.md](./VERIFICATION.md)**: Deployment verification guide

---

## 🗂 Project Structure

```
.
├── src/                    # Backend source code
│   ├── config/            # Configuration (database, logger, redis)
│   ├── controllers/       # Request handlers
│   ├── middleware/        # Express middleware
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   ├── types/             # TypeScript types
│   ├── workers/           # Background workers
│   └── index.ts           # Application entry point
├── frontend/               # Frontend source code
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── contexts/      # React Context providers
│   │   ├── pages/         # Page components
│   │   └── config/        # API client
│   └── package.json
├── tests/                  # Backend tests
│   ├── unit/              # Unit tests
│   └── integration/       # Integration tests
├── prisma/                 # Database schema and migrations
├── scripts/                # Utility scripts
├── .github/workflows/      # CI/CD workflows
├── docker-compose.dev.yml  # Development Docker setup
├── Dockerfile              # Production Docker image
└── README.md               # This file
```

---

## 🔧 API Endpoints

### Public Endpoints

- `GET /health` - Health check
- `GET /api/slots` - List all slots
- `GET /api/slots/:id` - Get slot details
- `POST /api/bookings` - Create booking
- `GET /api/bookings/:id` - Get booking status
- `POST /api/bookings/:id/cancel` - Cancel booking

### Admin Endpoints

- `POST /api/admin/slots` - Create slot
- `GET /api/admin/bookings` - List all bookings

See [Postman Collection](./postman_collection.json) or [OpenAPI Spec](./openapi.json) for detailed documentation.

---

## 🤝 Contributing

This is an assessment project. For questions or issues, please refer to the documentation or create an issue in the repository.

---

## 📄 License

MIT License - see [LICENSE](./LICENSE) file for details.

## 👥 Contributors

See [CONTRIBUTORS.md](./CONTRIBUTORS.md) for contributor guidelines.

---

## 🎁 Bonus Features

### Live Updates
- Polling-based live seat availability
- Toggle to enable/disable
- Visual update indicator

### Accessibility
- Keyboard navigation (Enter/Space)
- ARIA attributes for screen readers
- Focus indicators

### Animations
- Smooth seat selection animations
- Hover effects
- Confirmation animations

### E2E Testing
- Playwright tests for happy path
- Concurrency conflict scenarios
- Accessibility verification

See [FINAL_POLISH.md](./FINAL_POLISH.md) for details on all bonus features.

---

## 👤 Author

Modex Assessment Submission - Ticket Booking System

---

## 🙏 Acknowledgments

- Modex for the assessment opportunity
- All open-source contributors whose libraries made this possible

---

**Last Updated**: December 2024  
**Version**: 1.0.0
