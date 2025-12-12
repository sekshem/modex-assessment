# Deployment Verification Guide

Quick reference for verifying your deployed Ticket Booking System.

---

## Prerequisites

- Backend deployed and accessible
- Frontend deployed and accessible
- Database seeded with sample data
- `curl` or Postman installed

---

## Step 1: Verify Backend Health

```bash
# Replace with your backend URL
curl https://your-backend.onrender.com/health

# Expected response:
# {"status":"ok","timestamp":"2024-12-25T10:00:00.000Z"}
```

**Success Criteria**: Returns 200 OK with status "ok"

---

## Step 2: Verify API Endpoints

### List Slots

```bash
curl https://your-backend.onrender.com/api/slots

# Expected: Array of slots with availability
```

### Get Slot Details

```bash
# First, get a slot ID from the list above
curl https://your-backend.onrender.com/api/slots/{slot-id}

# Expected: Slot details with seat information
```

### Create Booking

```bash
# Replace with actual IDs from your database
curl -X POST https://your-backend.onrender.com/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id-here",
    "slotId": "slot-id-here",
    "seats": ["1", "2"]
  }'

# Expected: Booking result with CONFIRMED status
```

---

## Step 3: Verify Frontend

1. Open frontend URL: `https://your-project.vercel.app`
2. Open browser DevTools (F12)
3. Go to **Network** tab
4. Navigate through the app:
   - Home page → Should see GET `/api/slots`
   - Click slot → Should see GET `/api/slots/:id`
   - Select seats → Should see seat data
   - Create booking → Should see POST `/api/bookings`

**Success Criteria**: 
- Frontend loads without errors
- API calls appear in Network tab
- No CORS errors
- Data displays correctly

---

## Step 4: Test Concurrency

```bash
# Set environment variables
export TEST_SLOT_ID="your-slot-id"
export TEST_USER_ID="your-user-id"
export API_URL="https://your-backend.onrender.com/api"

# Run concurrency test
npm run concurrency-test

# Expected output:
# - Total Requests: 100
# - Successful Bookings: X (≤ available seats)
# - Failed Bookings: Y
# - No overbooking detected
```

**Success Criteria**: 
- Test completes successfully
- No overbooking (booked seats ≤ available seats)
- Failed bookings show appropriate errors

---

## Step 5: Verify Database

### Using Prisma Studio (Local)

```bash
# Connect to production database
DATABASE_URL="your-production-db-url" npx prisma studio

# Verify:
# - Bookings table has records
# - Seats table shows correct statuses
# - No duplicate bookings for same seats
```

### Using psql

```bash
psql "postgresql://user:pass@host:5432/db"

# Check bookings
SELECT id, user_id, slot_id, status, seats FROM bookings LIMIT 10;

# Check seat availability
SELECT slot_id, status, COUNT(*) 
FROM seats 
GROUP BY slot_id, status;
```

---

## Step 6: Network Tab Verification

### Expected API Calls

1. **GET /api/slots**
   - Status: 200
   - Response: Array of slots
   - Timing: < 500ms

2. **GET /api/slots/:id**
   - Status: 200
   - Response: Slot with seats array
   - Timing: < 500ms

3. **POST /api/bookings**
   - Status: 201 (Created)
   - Request: `{ userId, slotId, seats }`
   - Response: `{ bookingId, status: "CONFIRMED" }`
   - Timing: < 1000ms

### Error Cases

1. **Booking unavailable seats**
   - Status: 409 (Conflict)
   - Response: `{ error: { message: "Seats already booked" } }`

2. **Invalid slot ID**
   - Status: 404 (Not Found)
   - Response: `{ error: { message: "Slot not found" } }`

---

## Step 7: Sample Postman Collection

### Import to Postman

```json
{
  "info": {
    "name": "Ticket Booking API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/health",
          "host": ["{{baseUrl}}"],
          "path": ["health"]
        }
      }
    },
    {
      "name": "List Slots",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/api/slots",
          "host": ["{{baseUrl}}"],
          "path": ["api", "slots"]
        }
      }
    },
    {
      "name": "Get Slot Details",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{baseUrl}}/api/slots/:id",
          "host": ["{{baseUrl}}"],
          "path": ["api", "slots", ":id"],
          "variable": [
            {
              "key": "id",
              "value": "slot-id-here"
            }
          ]
        }
      }
    },
    {
      "name": "Create Booking",
      "request": {
        "method": "POST",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"userId\": \"user-id-here\",\n  \"slotId\": \"slot-id-here\",\n  \"seats\": [\"1\", \"2\"]\n}"
        },
        "url": {
          "raw": "{{baseUrl}}/api/bookings",
          "host": ["{{baseUrl}}"],
          "path": ["api", "bookings"]
        }
      }
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "https://your-backend.onrender.com"
    }
  ]
}
```

---

## Common Issues & Solutions

### CORS Error

**Symptom**: Browser console shows CORS error

**Solution**:
1. Add frontend URL to backend CORS whitelist
2. Redeploy backend
3. Clear browser cache

### 404 Not Found

**Symptom**: API returns 404

**Solution**:
1. Verify API base URL is correct
2. Check route paths match
3. Verify backend is running

### Database Connection Error

**Symptom**: Backend logs show database connection error

**Solution**:
1. Verify DATABASE_URL is correct
2. Check database is accessible
3. Verify network connectivity
4. Check firewall rules

### Booking Always Fails

**Symptom**: All bookings return 409 Conflict

**Solution**:
1. Check seats are actually available
2. Verify database constraints
3. Check transaction isolation
4. Review booking service logs

---

## Performance Benchmarks

### Expected Response Times

- Health check: < 50ms
- List slots: < 200ms
- Get slot details: < 300ms
- Create booking: < 1000ms
- Concurrency test (100 requests): < 30s

### Success Rates

- API availability: > 99.9%
- Booking success rate: > 95% (under normal load)
- Error rate: < 1%

---

## Final Checklist

- [ ] Backend health check passes
- [ ] All API endpoints respond correctly
- [ ] Frontend loads and displays data
- [ ] Network tab shows API calls
- [ ] Bookings can be created successfully
- [ ] Concurrency test passes
- [ ] No overbooking occurs
- [ ] Database records are correct
- [ ] No CORS errors
- [ ] Response times are acceptable

---

**Last Updated**: December 2024

