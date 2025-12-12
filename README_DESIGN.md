# Ticket Booking System - System Design Document

**Version:** 1.0  
**Date:** December 2024  
**Author:** Modex Assessment Submission

---

## 1. Product Objective Summary

The Ticket Booking System is a high-performance, scalable platform designed to handle concurrent seat reservations for shows, trips, and appointment slots. The system's primary objective is to prevent overbooking under high concurrency while providing a seamless user experience. It supports real-time seat availability, automatic booking expiry, and provides both user-facing booking interfaces and administrative tools for slot management. The architecture is built to scale horizontally, handle thousands of concurrent booking requests, and maintain data consistency through sophisticated concurrency control mechanisms including pessimistic and optimistic locking strategies.

---

## 2. High-Level Architecture

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Web App    │  │  Mobile App   │  │  Admin UI    │         │
│  │  (React/Vite)│  │   (Future)    │  │  (React)     │         │
│  └──────┬───────┘  └──────┬────────┘  └──────┬───────┘         │
└─────────┼─────────────────┼──────────────────┼────────────────┘
          │                 │                  │
          │  HTTPS/REST API │                  │
          │                 │                  │
┌─────────▼─────────────────▼──────────────────▼────────────────┐
│                    LOAD BALANCER                               │
│              (Nginx / Cloud Load Balancer)                     │
└─────────┬─────────────────┬──────────────────┬────────────────┘
          │                 │                  │
          │                 │                  │
┌─────────▼─────────────────▼──────────────────▼────────────────┐
│                    API LAYER (Node.js/Express)                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   API Server │  │   API Server │  │   API Server │        │
│  │  Instance 1  │  │  Instance 2  │  │  Instance N  │        │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘        │
└─────────┼─────────────────┼──────────────────┼───────────────┘
          │                 │                  │
          │                 │                  │
┌─────────▼─────────────────▼──────────────────▼────────────────┐
│                    DATA LAYER                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  PostgreSQL  │  │   Redis     │  │  Background  │         │
│  │   Primary    │  │   Cache     │  │   Workers    │         │
│  │   Database   │  │   + Queue   │  │  (BullMQ)    │         │
│  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘         │
│         │                  │               │                  │
│  ┌──────▼───────┐          │               │                  │
│  │  PostgreSQL  │          │               │                  │
│  │ Read Replica │          │               │                  │
│  │   (Slave)    │          │               │                  │
│  └──────────────┘          │               │                  │
└─────────────────────────────┴───────────────┴──────────────────┘
```

### Mermaid Diagram

```mermaid
graph TB
    Client[Web/Mobile Clients]
    LB[Load Balancer]
    API1[API Server 1]
    API2[API Server 2]
    APIN[API Server N]
    PG[(PostgreSQL Primary)]
    PG_REPLICA[(PostgreSQL Replica)]
    Redis[(Redis Cache/Queue)]
    Worker[Background Workers]
    
    Client --> LB
    LB --> API1
    LB --> API2
    LB --> APIN
    
    API1 --> PG
    API2 --> PG
    APIN --> PG
    
    API1 --> PG_REPLICA
    API2 --> PG_REPLICA
    APIN --> PG_REPLICA
    
    API1 --> Redis
    API2 --> Redis
    APIN --> Redis
    
    Worker --> PG
    Worker --> Redis
```

### Component Description

- **Frontend (Vercel)**: React SPA with Vite, served via CDN
- **Load Balancer**: Distributes traffic across API instances
- **API Servers (Render/Railway)**: Stateless Node.js/Express instances
- **PostgreSQL Primary**: Write operations, transaction processing
- **PostgreSQL Replica**: Read operations (slot listings, availability checks)
- **Redis**: Caching layer and message queue (BullMQ)
- **Background Workers**: Process booking expiry, send notifications

---

## 3. Database Design

### Entity Relationship Diagram

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│    User     │         │    Slot    │         │    Seat     │
├─────────────┤         ├─────────────┤         ├─────────────┤
│ id (PK)     │         │ id (PK)     │◄────────┤ slot_id (FK)│
│ name        │         │ name       │         │ seat_number │
│ email (UK)  │         │ start_time │         │ status      │
│ created_at  │         │ total_seats│         │ created_at  │
└──────┬──────┘         │ seat_layout│         └─────────────┘
       │                └──────┬──────┘
       │                       │
       │                ┌──────▼──────┐
       │                │  Booking   │
       └───────────────►├────────────┤
                        │ id (PK)    │
                        │ user_id(FK)│
                        │ slot_id(FK)│
                        │ seats      │
                        │ status     │
                        │ version    │
                        │ expires_at │
                        └────────────┘
```

### Table Schema

#### Users
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

#### Slots
```sql
CREATE TABLE slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    start_time TIMESTAMP NOT NULL,
    total_seats INTEGER NOT NULL CHECK (total_seats > 0),
    seat_layout JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_slots_start_time ON slots(start_time);
CREATE INDEX idx_slots_created_at ON slots(created_at);
```

#### Seats
```sql
CREATE TABLE seats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slot_id UUID NOT NULL REFERENCES slots(id) ON DELETE CASCADE,
    seat_number VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'AVAILABLE' CHECK (status IN ('AVAILABLE', 'RESERVED', 'BOOKED')),
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(slot_id, seat_number)
);

CREATE INDEX idx_seats_slot_id ON seats(slot_id);
CREATE INDEX idx_seats_status ON seats(status);
CREATE INDEX idx_seats_slot_status ON seats(slot_id, status) WHERE status = 'AVAILABLE';
```

#### Bookings
```sql
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    slot_id UUID NOT NULL REFERENCES slots(id) ON DELETE CASCADE,
    seats JSONB NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED')),
    version INTEGER DEFAULT 1,
    created_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    failure_reason TEXT
);

CREATE INDEX idx_bookings_slot_id ON bookings(slot_id);
CREATE INDEX idx_bookings_user_id ON bookings(user_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_expires_at ON bookings(expires_at) WHERE status = 'PENDING';
```

### Sharding and Replication Strategy

#### Read Replicas

**Purpose**: Offload read-heavy operations (slot listings, availability checks)

**Implementation**:
```sql
-- Primary database handles writes
-- Read replica handles:
--   - GET /api/slots (listing)
--   - GET /api/slots/:id (details)
--   - GET /api/bookings/:id (status checks)
```

**Connection Pooling**:
- Primary: Write pool (10-20 connections)
- Replica: Read pool (20-50 connections)
- Use PgBouncer or Prisma connection pooling

**Code Example**:
```typescript
// Prisma schema
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")        // Primary
  directUrl = env("DATABASE_REPLICA_URL") // Replica
}

// Service layer
async listSlots() {
  // Use replica for reads
  return prisma.$queryRaw`SELECT * FROM slots`;
}
```

#### Partitioning/Sharding

**Strategy 1: Partition by Date (Time-based)**
```sql
-- Partition bookings table by month
CREATE TABLE bookings (
    ...
) PARTITION BY RANGE (created_at);

CREATE TABLE bookings_2024_01 PARTITION OF bookings
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
```

**Strategy 2: Shard by Slot ID (Hash-based)**
```sql
-- Shard seats and bookings by slot_id hash
-- Shard 0: slot_id % 4 = 0
-- Shard 1: slot_id % 4 = 1
-- Shard 2: slot_id % 4 = 2
-- Shard 3: slot_id % 4 = 3
```

**Implementation**:
- Use application-level sharding key
- Route queries based on slot_id
- Maintain shard metadata table

**Connection Pooling Configuration**:
```typescript
// Prisma connection pool
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Connection pool settings
  // Max connections: 20 per instance
  // Idle timeout: 10s
});
```

---

## 4. Concurrency Control Mechanisms

### Pessimistic Locking (SELECT FOR UPDATE)

**Approach**: Lock rows during transaction to prevent concurrent modifications.

**Implementation**:
```sql
BEGIN TRANSACTION ISOLATION LEVEL SERIALIZABLE;

-- Create booking record
INSERT INTO bookings (user_id, slot_id, seats, status, expires_at)
VALUES ($1, $2, $3, 'PENDING', NOW() + INTERVAL '2 minutes')
RETURNING id;

-- Lock and verify seats (SELECT FOR UPDATE)
SELECT id, seat_number, status
FROM seats
WHERE slot_id = $2 AND seat_number = ANY($4::text[])
FOR UPDATE;

-- Check availability
-- If all available, update seats
UPDATE seats
SET status = 'RESERVED'
WHERE slot_id = $2 AND seat_number = ANY($4::text[])
  AND status = 'AVAILABLE';

-- Update booking status
UPDATE bookings
SET status = 'CONFIRMED', seats = $4
WHERE id = $5;

COMMIT;
```

**Tradeoffs**:
- ✅ **Pros**: Guarantees no overbooking, simple to reason about, database-enforced
- ❌ **Cons**: Lock contention under high load, potential deadlocks, lower throughput

**When to Use**:
- Critical booking operations where consistency is paramount
- Low to medium contention scenarios
- When you can tolerate some lock waiting

### Optimistic Locking (Version Column)

**Approach**: Use version field to detect concurrent modifications, retry on conflict.

**Implementation**:
```sql
BEGIN TRANSACTION ISOLATION LEVEL READ COMMITTED;

-- Read current state
SELECT id, version FROM bookings WHERE id = $1;

-- Verify seats without locking
SELECT id, seat_number, status
FROM seats
WHERE slot_id = $2 AND seat_number = ANY($3::text[]);

-- Update seats atomically (compare-and-swap)
UPDATE seats
SET status = 'RESERVED'
WHERE slot_id = $2 
  AND seat_number = ANY($3::text[])
  AND status = 'AVAILABLE';

-- Check if update succeeded (rows affected = expected)
-- If not, rollback and retry

-- Update booking with version increment
UPDATE bookings
SET status = 'CONFIRMED',
    version = version + 1,
    seats = $3
WHERE id = $1 AND version = $4;  -- Version check

-- If rows affected = 0, version mismatch (concurrent modification)
-- Rollback and retry

COMMIT;
```

**Code Example**:
```typescript
async createBookingOptimistic(data: CreateBookingDto, maxRetries = 3) {
  let attempts = 0;
  while (attempts < maxRetries) {
    try {
      return await prisma.$transaction(async (tx) => {
        // ... booking logic ...
        
        // Atomic seat update
        const updated = await tx.$executeRaw`
          UPDATE seats 
          SET status = 'RESERVED'
          WHERE slot_id = ${data.slotId}
            AND seat_number = ANY(${seatsToBook}::text[])
            AND status = 'AVAILABLE'
        `;
        
        if (updated !== seatsToBook.length) {
          throw new ConflictError('Concurrent modification');
        }
        
        // Version check
        const booking = await tx.booking.update({
          where: { id: bookingId, version: currentVersion },
          data: { status: 'CONFIRMED', version: { increment: 1 } }
        });
        
        return booking;
      });
    } catch (error) {
      if (error instanceof ConflictError && attempts < maxRetries) {
        attempts++;
        await sleep(50 * attempts); // Exponential backoff
        continue;
      }
      throw error;
    }
  }
}
```

**Tradeoffs**:
- ✅ **Pros**: Better performance under low contention, no lock waiting, higher throughput
- ❌ **Cons**: Requires retry logic, more complex error handling, may need multiple attempts

**When to Use**:
- High-throughput scenarios with low contention
- When you can tolerate occasional retries
- Read-heavy workloads

### Comparison Matrix

| Aspect | Pessimistic | Optimistic |
|--------|------------|------------|
| **Consistency** | Strong | Eventual |
| **Throughput** | Lower | Higher |
| **Latency** | Higher (lock wait) | Lower |
| **Complexity** | Simple | Complex |
| **Deadlocks** | Possible | None |
| **Retries** | Not needed | Required |
| **Best For** | Critical bookings | High volume |

**Recommendation**: Use pessimistic locking for booking creation (default), optimistic for read-heavy operations and when scaling horizontally.

---

## 5. Caching Strategy

### Redis Cache Architecture

```
┌─────────────┐
│   API Server│
└──────┬──────┘
       │
       │ 1. Check Cache
       ▼
┌─────────────┐     Cache Hit?     ┌─────────────┐
│    Redis     │◄──────────────────┤  Return     │
│   Cache      │                    │  Cached Data│
└──────┬───────┘                    └─────────────┘
       │
       │ Cache Miss
       ▼
┌─────────────┐
│  PostgreSQL │
│   (Read)    │
└──────┬───────┘
       │
       │ 2. Fetch from DB
       │ 3. Store in Cache
       ▼
┌─────────────┐
│    Redis    │
└─────────────┘
```

### Cache Keys and TTL

```typescript
// Slot listing cache
KEY: "slots:list"
TTL: 30 seconds
INVALIDATE: On slot creation/update

// Slot details cache
KEY: "slot:{id}"
TTL: 10 seconds
INVALIDATE: On booking confirmation/failure

// Seat availability cache
KEY: "slot:{id}:seats"
TTL: 5 seconds
INVALIDATE: On booking confirmation/failure/cancellation
```

### Cache Implementation

```typescript
// Service layer with caching
async getSlotById(id: string): Promise<SlotDetail> {
  const cacheKey = `slot:${id}`;
  
  // Try cache first
  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }
  
  // Cache miss - fetch from database
  const slot = await prisma.slot.findUnique({
    where: { id },
    include: { seats: true }
  });
  
  // Store in cache
  await redis.setex(cacheKey, 10, JSON.stringify(slot));
  
  return slot;
}
```

### Cache Invalidation Rules

**On Booking Confirmation**:
```typescript
async confirmBooking(bookingId: string) {
  // 1. Update database
  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'CONFIRMED' }
  });
  
  // 2. Invalidate related caches
  await redis.del(`slot:${booking.slotId}`);
  await redis.del(`slot:${booking.slotId}:seats`);
  await redis.del('slots:list');
  
  // 3. Publish cache invalidation event (optional)
  await redis.publish('cache:invalidate', JSON.stringify({
    type: 'slot',
    id: booking.slotId
  }));
}
```

**On Booking Failure/Cancellation**:
```typescript
// Same invalidation pattern
await redis.del(`slot:${slotId}`);
await redis.del(`slot:${slotId}:seats`);
```

**Cache Warming**:
```typescript
// Pre-populate cache for popular slots
async warmCache() {
  const popularSlots = await prisma.slot.findMany({
    where: { startTime: { gte: new Date() } },
    orderBy: { createdAt: 'desc' },
    take: 100
  });
  
  for (const slot of popularSlots) {
    await redis.setex(`slot:${slot.id}`, 60, JSON.stringify(slot));
  }
}
```

---

## 6. Message Queue Usage

### Use Cases for Decoupling

#### 1. Booking Confirmation Flow

```
┌─────────────┐
│ API Server  │
└──────┬──────┘
       │
       │ 1. Create Booking (DB)
       │ 2. Publish Event
       ▼
┌─────────────┐
│   RabbitMQ  │
│  / Redis    │
│   Streams   │
└──────┬──────┘
       │
       ├──► Email Worker ──► Send confirmation email
       ├──► SMS Worker ────► Send SMS notification
       ├──► Analytics ──────► Track booking metrics
       └──► Webhook ────────► Notify external systems
```

#### 2. Booking Expiry Processing

```typescript
// Publisher (API Server)
await queue.add('booking-expiry', {
  bookingId: booking.id,
  expiresAt: booking.expiresAt
}, {
  delay: booking.expiresAt - Date.now()
});

// Consumer (Background Worker)
worker.process('booking-expiry', async (job) => {
  await releaseExpiredBooking(job.data.bookingId);
});
```

### Message Queue Options

#### Option 1: RabbitMQ

**Pros**:
- Mature, feature-rich
- Guaranteed delivery
- Dead letter queues
- Complex routing

**Cons**:
- Additional infrastructure
- More complex setup

**Implementation**:
```typescript
import amqp from 'amqplib';

const connection = await amqp.connect('amqp://localhost');
const channel = await connection.createChannel();

// Publisher
await channel.assertQueue('booking-confirmed', { durable: true });
channel.sendToQueue('booking-confirmed', Buffer.from(JSON.stringify({
  bookingId: '123',
  userId: '456',
  slotId: '789'
})));

// Consumer
channel.consume('booking-confirmed', async (msg) => {
  const data = JSON.parse(msg.content.toString());
  await sendConfirmationEmail(data);
  channel.ack(msg);
});
```

#### Option 2: Redis Streams

**Pros**:
- Already in stack (Redis)
- Simple setup
- Good performance

**Cons**:
- Less feature-rich than RabbitMQ
- Requires manual consumer group management

**Implementation**:
```typescript
// Publisher
await redis.xadd('booking-events', '*', 
  'type', 'confirmed',
  'bookingId', bookingId,
  'data', JSON.stringify(bookingData)
);

// Consumer
const stream = redis.xreadgroup('GROUP', 'workers', 'worker-1', 
  'STREAMS', 'booking-events', '>'
);
```

**Recommendation**: Start with Redis Streams (already in stack), migrate to RabbitMQ if advanced features needed.

---

## 7. Scaling Recommendations

### Horizontal Scaling (Backend)

```
┌─────────────┐
│ Load Balancer│
└──────┬───────┘
       │
   ┌───┴───┬────────┬────────┐
   │       │        │        │
┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐
│ API │ │ API │ │ API │ │ API │
│  1  │ │  2  │ │  3  │ │  N  │
└─────┘ └─────┘ └─────┘ └─────┘
```

**Implementation**:
- **Auto-scaling Groups**: Scale based on CPU (70%), memory (80%), request rate
- **Load Balancer**: Round-robin or least-connections
- **Health Checks**: `/health` endpoint, remove unhealthy instances
- **Stateless Design**: No session storage, use JWT tokens

**Scaling Triggers**:
```
CPU > 70% for 5 minutes → +1 instance
Request rate > 1000/min → +1 instance
Memory > 80% → +1 instance
CPU < 30% for 10 minutes → -1 instance
```

### Database Scaling

#### Phase 1: Vertical Scaling
- Upgrade instance size (CPU, RAM, IOPS)
- Optimize queries, add indexes
- Connection pooling (PgBouncer)

#### Phase 2: Read Replicas
- 1 Primary (writes)
- 2-4 Replicas (reads)
- Route reads to replicas
- Replication lag monitoring (< 100ms)

#### Phase 3: Sharding
- Partition by slot_id hash
- 4-8 shards initially
- Application-level routing
- Cross-shard queries minimized

### Caching Layer Scaling

```
┌─────────────┐
│ Redis Cluster│
│  (3-6 nodes) │
└─────────────┘
```

- **Redis Cluster**: 3-6 nodes, automatic sharding
- **Replication**: Each shard has 1 replica
- **Failover**: Automatic master promotion

### Expected Capacity

| Component | Initial | Scaled |
|-----------|---------|--------|
| API Instances | 2 | 10-20 |
| Database (Primary) | 4 vCPU, 16GB | 16 vCPU, 64GB |
| Read Replicas | 0 | 4-8 |
| Redis Nodes | 1 | 3-6 (cluster) |
| **Throughput** | 100 req/s | 10,000+ req/s |
| **Concurrent Users** | 1,000 | 100,000+ |

---

## 8. Monitoring & Observability

### Key Metrics

#### Application Metrics
- **Error Rate**: 4xx/5xx responses per minute
- **Booking Success Rate**: Confirmed / Total bookings
- **Booking Failure Rate**: Failed bookings with reasons
- **Latency**: P50, P95, P99 response times
- **Throughput**: Requests per second
- **Active Connections**: Database, Redis connections

#### Business Metrics
- **Bookings Created**: Per hour/day
- **Revenue**: If pricing implemented
- **Seat Utilization**: Booked seats / Total seats
- **Popular Slots**: Most booked slots

### Logging Strategy

```typescript
// Structured logging with Winston
logger.info('Booking created', {
  bookingId: '123',
  userId: '456',
  slotId: '789',
  seats: ['1', '2'],
  status: 'CONFIRMED',
  duration: 45, // ms
  timestamp: new Date().toISOString()
});

logger.error('Booking failed', {
  bookingId: '123',
  error: 'Seats already booked',
  statusCode: 409,
  stack: error.stack
});
```

**Log Levels**:
- **ERROR**: Failed bookings, API errors
- **WARN**: Retries, degraded performance
- **INFO**: Successful bookings, cache hits/misses
- **DEBUG**: Query details, cache operations

### Distributed Tracing (OpenTelemetry)

```typescript
import { trace } from '@opentelemetry/api';

const tracer = trace.getTracer('booking-service');

async function createBooking(data: CreateBookingDto) {
  const span = tracer.startSpan('createBooking');
  
  try {
    span.setAttribute('user.id', data.userId);
    span.setAttribute('slot.id', data.slotId);
    
    // ... booking logic ...
    
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (error) {
    span.setStatus({ 
      code: SpanStatusCode.ERROR,
      message: error.message 
    });
    throw error;
  } finally {
    span.end();
  }
}
```

**Trace Visualization**:
```
createBooking (200ms)
├── validateRequest (5ms)
├── checkAvailability (50ms)
│   └── querySeats (45ms)
├── createBookingRecord (30ms)
│   └── insertBooking (25ms)
└── confirmSeats (115ms)
    ├── lockSeats (80ms)
    └── updateSeats (35ms)
```

### Monitoring Tools

- **APM**: New Relic, Datadog, or Grafana Cloud
- **Logs**: ELK Stack, CloudWatch, or Papertrail
- **Metrics**: Prometheus + Grafana
- **Alerts**: PagerDuty, Opsgenie

**Alert Thresholds**:
- Error rate > 5% for 5 minutes
- P95 latency > 1 second
- Booking failure rate > 10%
- Database connection pool > 80%

---

## 9. Security Considerations

### Input Validation

```typescript
// Express-validator middleware
import { body, validationResult } from 'express-validator';

const createBookingValidation = [
  body('userId').isUUID().withMessage('Invalid user ID'),
  body('slotId').isUUID().withMessage('Invalid slot ID'),
  body('seats')
    .custom((value) => {
      if (Array.isArray(value)) {
        return value.length > 0 && value.every(s => typeof s === 'string');
      }
      return typeof value === 'number' && value > 0;
    })
    .withMessage('Invalid seats format')
];
```

### Rate Limiting

```typescript
import rateLimit from 'express-rate-limit';

// General API rate limit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later'
});

// Booking-specific rate limit (stricter)
const bookingLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10, // 10 booking attempts per minute
  skipSuccessfulRequests: true
});

app.use('/api/bookings', bookingLimiter);
```

### Secrets Management

**Environment Variables**:
```bash
# .env (never commit)
DATABASE_URL=postgresql://...
REDIS_PASSWORD=...
JWT_SECRET=...
```

**Secret Manager Integration**:
```typescript
// AWS Secrets Manager
import { SecretsManager } from '@aws-sdk/client-secrets-manager';

const client = new SecretsManager({ region: 'us-east-1' });
const secret = await client.getSecretValue({ SecretId: 'ticket-booking/db' });
const dbUrl = JSON.parse(secret.SecretString).DATABASE_URL;
```

**Best Practices**:
- Never commit secrets to Git
- Use secret rotation (90 days)
- Least privilege access
- Encrypt secrets at rest

### Database Security

**Least-Privilege Roles**:
```sql
-- Application user (read-write for app tables only)
CREATE ROLE app_user WITH LOGIN PASSWORD 'secure_password';
GRANT SELECT, INSERT, UPDATE, DELETE ON users, slots, seats, bookings TO app_user;

-- Read-only user (for reporting)
CREATE ROLE read_only_user WITH LOGIN PASSWORD 'secure_password';
GRANT SELECT ON users, slots, seats, bookings TO read_only_user;

-- Admin user (full access)
CREATE ROLE admin_user WITH LOGIN PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO admin_user;
```

**Connection Security**:
- SSL/TLS for database connections
- IP whitelisting (if possible)
- Strong passwords (16+ characters)
- Regular security updates

### Additional Security Measures

- **CORS**: Restrict to known frontend origins
- **HTTPS**: Enforce TLS 1.2+
- **SQL Injection**: Use parameterized queries (Prisma handles this)
- **XSS**: Sanitize user inputs
- **CSRF**: Use CSRF tokens for state-changing operations

---

## 10. Deployment Diagram

### Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        INTERNET                              │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTPS
                        │
        ┌───────────────▼───────────────┐
        │      VERCEL (Frontend)         │
        │  ┌──────────────────────────┐  │
        │  │  React SPA (CDN)         │  │
        │  │  - Automatic SSL         │  │
        │  │  - Global CDN            │  │
        │  └──────────────────────────┘  │
        └────────────────────────────────┘
                        │
                        │ API Calls
                        │
        ┌───────────────▼───────────────┐
        │   RENDER/RAILWAY (Backend)    │
        │  ┌──────────────────────────┐  │
        │  │  Node.js API Servers     │  │
        │  │  - Auto-scaling          │  │
        │  │  - Health checks         │  │
        │  └──────────────────────────┘  │
        └───────┬───────────────┬────────┘
                │               │
        ┌───────▼──────┐  ┌─────▼──────┐
        │  POSTGRESQL  │  │   REDIS    │
        │  (Managed)   │  │  (Managed) │
        │  - Backups   │  │  - Cluster │
        │  - Replicas  │  │  - Persist │
        └───────────────┘  └────────────┘
```

### Deployment Steps

#### Frontend (Vercel)

1. **Connect Repository**:
   ```bash
   # Push to GitHub
   git push origin main
   ```

2. **Import to Vercel**:
   - Go to vercel.com
   - Import GitHub repository
   - Select `frontend` directory as root

3. **Configure Environment Variables**:
   ```
   VITE_API_BASE_URL=https://your-backend.render.com/api
   ```

4. **Deploy**:
   - Vercel auto-deploys on push
   - Preview deployments for PRs

#### Backend (Render)

1. **Create Service**:
   - New → Web Service
   - Connect GitHub repository
   - Root directory: `/` (project root)

2. **Build Settings**:
   ```bash
   Build Command: npm install && npm run build
   Start Command: npm start
   ```

3. **Environment Variables**:
   ```bash
   DATABASE_URL=postgresql://...
   REDIS_HOST=...
   REDIS_PORT=6379
   NODE_ENV=production
   PORT=3000
   ```

4. **Database**:
   - Create PostgreSQL database
   - Copy connection string to `DATABASE_URL`
   - Run migrations: `npm run prisma:migrate:deploy`

5. **Deploy**:
   - Render auto-deploys on push
   - Manual deploy available

#### Database (Managed PostgreSQL)

**Render PostgreSQL**:
- Automatic backups (daily)
- Point-in-time recovery
- Read replicas available
- Connection pooling (PgBouncer)

**Alternative: Railway PostgreSQL**:
- Similar features
- Easy scaling
- Built-in monitoring

### Deployment Checklist

- [ ] Frontend deployed to Vercel
- [ ] Backend deployed to Render/Railway
- [ ] Database created and migrations run
- [ ] Redis instance created
- [ ] Environment variables configured
- [ ] CORS configured for frontend domain
- [ ] Health checks passing
- [ ] SSL certificates active
- [ ] Monitoring configured
- [ ] Alerts set up

---

## 11. Testing Strategy

### Unit Tests

**Coverage**: Business logic, utilities, services

```typescript
// Example: bookingService.test.ts
describe('BookingService', () => {
  it('should create booking with pessimistic locking', async () => {
    const result = await bookingService.createBookingPessimistic(mockData);
    expect(result.status).toBe('CONFIRMED');
  });
  
  it('should fail when seats unavailable', async () => {
    await expect(
      bookingService.createBookingPessimistic(unavailableSeatsData)
    ).rejects.toThrow('Seats already booked');
  });
});
```

**Tools**: Jest, Vitest  
**Target**: 80%+ code coverage

### Integration Tests

**Coverage**: API endpoints, database interactions

```typescript
// Example: booking.test.ts
describe('POST /api/bookings', () => {
  it('should create booking successfully', async () => {
    const response = await request(app)
      .post('/api/bookings')
      .send(validBookingData)
      .expect(201);
    
    expect(response.body.data.status).toBe('CONFIRMED');
  });
});
```

**Tools**: Supertest, Test database  
**Target**: All API endpoints tested

### End-to-End Tests

**Coverage**: Complete user flows

```typescript
// Example: booking-flow.e2e.ts
test('User can book seats', async () => {
  // 1. Navigate to home page
  await page.goto('http://localhost:5173');
  
  // 2. Click on a slot
  await page.click('[data-testid="slot-card"]');
  
  // 3. Select seats
  await page.click('[data-seat-number="1"]');
  await page.click('[data-seat-number="2"]');
  
  // 4. Submit booking
  await page.click('button[type="submit"]');
  
  // 5. Verify success
  await expect(page.locator('.booking-status')).toContainText('Confirmed');
});
```

**Tools**: Playwright, Cypress  
**Target**: Critical user journeys

### Load Tests

**Coverage**: Concurrency, performance under load

```typescript
// Example: concurrency-test.ts
describe('Concurrency Test', () => {
  it('should prevent overbooking under 100 concurrent requests', async () => {
    const requests = Array.from({ length: 100 }, () =>
      apiClient.post('/bookings', bookingData)
    );
    
    const results = await Promise.allSettled(requests);
    const successful = results.filter(r => r.status === 'fulfilled');
    
    // Verify no more than available seats were booked
    expect(successful.length).toBeLessThanOrEqual(availableSeats);
  });
});
```

**Tools**: k6, Artillery, custom scripts  
**Target**: 1000+ concurrent users, < 1s P95 latency

### Test Pyramid

```
        /\
       /  \      E2E Tests (10%)
      /    \
     /      \    Integration Tests (30%)
    /        \
   /          \  Unit Tests (60%)
  /____________\
```

---

## 12. Innovation & Unique Features

### What We Built

1. **Dual Locking Strategy**: Implemented both pessimistic and optimistic locking with clear tradeoff documentation, allowing selection based on use case.

2. **Automatic Booking Expiry**: Background worker (BullMQ) automatically releases expired PENDING bookings after 2 minutes, preventing seat hoarding.

3. **Live Seat Availability**: Frontend polling mechanism with toggle for real-time seat updates, demonstrating real-world UX considerations.

4. **Comprehensive Concurrency Testing**: Custom test harness that simulates 100+ concurrent booking requests to verify no overbooking occurs.

5. **Flexible Seat Selection**: Support for both specific seat selection and count-based booking, accommodating different use cases (shows vs. appointments).

6. **Cache-Aware Architecture**: Redis caching with intelligent invalidation on booking state changes, reducing database load.

7. **Production-Ready Deployment**: Complete Docker setup, environment configuration, and deployment guides for multiple platforms.

### Assumptions Made

1. **Authentication**: Implemented mock authentication for demo purposes. Production would use JWT/OAuth.

2. **Payment Processing**: Not implemented. Assumes external payment gateway integration.

3. **Email/SMS Notifications**: Placeholder implementation. Production would integrate with SendGrid/Twilio.

4. **Seat Layout**: Flexible JSON structure allows custom layouts, but defaults to simple numbered seats.

5. **Booking Expiry**: 2-minute timeout is configurable. Production might vary by slot type.

6. **Single Tenant**: Designed for single organization. Multi-tenancy would require additional isolation.

7. **Time Zones**: All times stored in UTC. Frontend handles timezone conversion.

8. **Scalability**: Architecture designed for 10,000+ req/s, but initial deployment targets 100-1000 req/s.

---

## 13. Video Submission Checklist

### Pre-Recording Setup

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Database seeded with sample data
- [ ] Browser DevTools Network tab ready
- [ ] Screen recording software ready

### Demonstration Items

#### 1. System Overview (2 minutes)
- [ ] Show deployed frontend URL
- [ ] Show deployed backend URL
- [ ] Demonstrate health check endpoint
- [ ] Show API documentation (Swagger)

#### 2. Feature Walkthrough (5 minutes)

**Admin Features**:
- [ ] Navigate to `/admin`
- [ ] Create a new slot/show
- [ ] Show slot appears in list
- [ ] Demonstrate form validation

**User Features**:
- [ ] Navigate to home page (`/`)
- [ ] Show list of available slots
- [ ] Click on a slot to view details
- [ ] Navigate to booking page (`/booking/:id`)

**Seat Selection**:
- [ ] Show seat grid with different states (available/reserved/booked)
- [ ] Click to select multiple seats
- [ ] Demonstrate seat selection animation
- [ ] Show selected seats highlighted

**Booking Flow**:
- [ ] Demonstrate login (mock)
- [ ] Submit booking with selected seats
- [ ] Show booking status (CONFIRMED)
- [ ] Verify seats are now RESERVED in grid
- [ ] Show booking ID

#### 3. Technical Demonstration (5 minutes)

**API Calls (Network Tab)**:
- [ ] Show GET `/api/slots` request/response
- [ ] Show GET `/api/slots/:id` with seat data
- [ ] Show POST `/api/bookings` request
- [ ] Show booking response with status
- [ ] Demonstrate error handling (try booking same seat twice)

**Concurrency Test**:
- [ ] Run concurrency test script
- [ ] Show multiple concurrent requests
- [ ] Verify no overbooking occurred
- [ ] Show final seat availability matches bookings

**Database Verification**:
- [ ] Show Prisma Studio or database query
- [ ] Verify booking record created
- [ ] Verify seats updated to RESERVED
- [ ] Show transaction isolation

#### 4. Architecture & Design (3 minutes)

**Deployment**:
- [ ] Show Vercel deployment dashboard
- [ ] Show Render/Railway backend deployment
- [ ] Show environment variables configuration
- [ ] Show database connection

**Code Walkthrough** (optional):
- [ ] Show pessimistic locking implementation
- [ ] Show optimistic locking implementation
- [ ] Show cache invalidation logic
- [ ] Show background worker setup

#### 5. Testing (2 minutes)

- [ ] Run unit tests (`npm test`)
- [ ] Show test coverage
- [ ] Run integration tests
- [ ] Demonstrate concurrency test results

### Recording Tips

1. **Screen Resolution**: Use 1920x1080 or higher
2. **Browser**: Use Chrome/Edge with DevTools visible
3. **Audio**: Clear narration explaining each step
4. **Pacing**: Not too fast, allow viewer to follow
5. **Highlights**: Use cursor highlights or annotations
6. **Duration**: Target 15-20 minutes total

### Post-Recording

- [ ] Edit video (remove dead time, add captions if needed)
- [ ] Upload to YouTube/Vimeo (unlisted or public)
- [ ] Add video link to README or submission

---

## Appendix: Quick Reference

### Key Commands

```bash
# Backend
npm install
npm run dev
npm run build
npm test
npm run concurrency-test

# Frontend
cd frontend
npm install
npm run dev
npm run build
npm test

# Database
npm run prisma:migrate
npm run prisma:studio
npm run seed
```

### Environment Variables

**Backend**:
- `DATABASE_URL`
- `REDIS_HOST`, `REDIS_PORT`
- `NODE_ENV`
- `PORT`

**Frontend**:
- `VITE_API_BASE_URL`
- `VITE_ENABLE_LIVE_UPDATES`
- `VITE_POLLING_INTERVAL`

### Important URLs

- Frontend: `https://your-app.vercel.app`
- Backend: `https://your-backend.render.com`
- API Docs: `https://your-backend.render.com/api-docs`
- Health: `https://your-backend.render.com/health`

---

**Document Version**: 1.0  
**Last Updated**: December 2024  
**Status**: Complete

