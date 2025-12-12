# Video Submission Checklist

Complete step-by-step checklist for recording your assessment video.

---

## Pre-Recording Setup

### Technical Setup

- [ ] Screen recording software installed and tested
  - Options: OBS Studio, Loom, QuickTime (Mac), Windows Game Bar
- [ ] Microphone tested and working
- [ ] Screen resolution set to 1920x1080 or higher
- [ ] Browser DevTools ready (Chrome/Edge recommended)
- [ ] Terminal/command line ready
- [ ] Code editor open (VS Code recommended)
- [ ] All services deployed and accessible

### Content Preparation

- [ ] Backend deployed on Render/Railway
- [ ] Frontend deployed on Vercel
- [ ] Database seeded with sample data
- [ ] Test slot IDs and user IDs noted
- [ ] API endpoints tested and working
- [ ] Concurrency test script ready
- [ ] Key code files bookmarked

---

## Recording Checklist

### [0:00-0:30] Introduction

- [ ] Show project folder structure
- [ ] Explain what the system does
- [ ] Mention tech stack briefly
- [ ] State this is for Modex Assessment

**Screenshot**: File explorer with project structure

---

### [0:30-1:30] Dependencies & Architecture

- [ ] Open backend `package.json`
- [ ] Highlight key dependencies (Express, Prisma, BullMQ)
- [ ] Open frontend `package.json`
- [ ] Highlight key dependencies (React, Vite)
- [ ] Explain architecture briefly

**Screenshot**: package.json files

---

### [1:30-2:30] Backend Deployment

- [ ] Open Render/Railway dashboard
- [ ] Show service configuration
- [ ] Show build command: `npm install && npm run build`
- [ ] Show start command: `npm start`
- [ ] Show environment variables (blur sensitive data)
- [ ] Show deployment logs
- [ ] Show live backend URL
- [ ] Test health endpoint: `curl https://backend.onrender.com/health`

**Screenshots**:
- Render/Railway dashboard
- Environment variables
- Deployment logs
- Health check response

---

### [2:30-3:30] Frontend Deployment

- [ ] Open Vercel dashboard
- [ ] Show project settings
- [ ] Show environment variables:
  - `VITE_API_BASE_URL`
- [ ] Show deployment logs
- [ ] Open deployed frontend URL
- [ ] Verify frontend loads

**Screenshots**:
- Vercel dashboard
- Environment variables
- Deployed frontend

---

### [3:30-5:00] Feature Demonstration

#### 3.1 Admin - Create Slot

- [ ] Navigate to `/admin`
- [ ] Click "Create New Slot"
- [ ] Fill form:
  - Name: "Demo Concert"
  - Start Time: Future date/time
  - Total Seats: 50
- [ ] Open DevTools → Network tab
- [ ] Submit form
- [ ] Show POST request to `/api/admin/slots` in Network tab
- [ ] Show request payload
- [ ] Show response (201 Created)
- [ ] Verify slot appears in list

**Screenshots**:
- Admin form
- Network tab with POST request
- Success response
- Slot in list

#### 3.2 User - List Slots

- [ ] Navigate to home page `/`
- [ ] Open DevTools → Network tab
- [ ] Show GET request to `/api/slots`
- [ ] Show response with slot data
- [ ] Show slots displayed on page
- [ ] Click on a slot to navigate to booking page

**Screenshots**:
- Home page
- Network tab with GET request
- Slots displayed

#### 3.3 Seat Selection

- [ ] On booking page, show seat grid
- [ ] Explain seat states:
  - Green = Available
  - Blue = Selected
  - Orange = Reserved
  - Red = Booked
- [ ] Click multiple seats (at least 3)
- [ ] Show selection animation
- [ ] Show selected seats highlighted
- [ ] Open Network tab
- [ ] Show GET request to `/api/slots/:id` with seat data

**Screenshots**:
- Seat grid
- Selecting seats
- Selected seats highlighted
- Network tab with seat data

#### 3.4 Create Booking

- [ ] Ensure user is logged in (mock login)
- [ ] Show selected seats in booking form
- [ ] Open DevTools → Network tab
- [ ] Click "Confirm Booking"
- [ ] Show POST request to `/api/bookings`
- [ ] Show request payload:
  ```json
  {
    "userId": "...",
    "slotId": "...",
    "seats": ["1", "2", "3"]
  }
  ```
- [ ] Show response:
  ```json
  {
    "success": true,
    "data": {
      "bookingId": "...",
      "status": "CONFIRMED",
      "message": "Booking confirmed successfully"
    }
  }
  ```
- [ ] Show booking status page
- [ ] Navigate back to booking page
- [ ] Show seats are now RESERVED

**Screenshots**:
- Booking form
- Network tab with POST request
- Request payload
- Response with booking ID
- Booking status page
- Updated seat grid

---

### [5:00-6:00] Concurrency Demonstration

- [ ] Open terminal
- [ ] Navigate to project directory
- [ ] Show concurrency test script: `scripts/concurrency-test.ts`
- [ ] Set environment variables:
  ```bash
  export TEST_SLOT_ID=<slot-id>
  export TEST_USER_ID=<user-id>
  export CONCURRENT_REQUESTS=100
  ```
- [ ] Run test:
  ```bash
  npm run concurrency-test
  ```
- [ ] Show test output:
  - Total requests: 100
  - Successful bookings: X
  - Failed bookings: Y
  - Duration: X ms
- [ ] Verify no overbooking:
  - Check final seat availability
  - Verify booked seats ≤ available seats
- [ ] Show database query (optional):
  ```sql
  SELECT COUNT(*) FROM bookings WHERE slot_id = '...' AND status = 'CONFIRMED';
  ```

**Screenshots**:
- Terminal with test script
- Running test
- Test output
- Verification of no overbooking

---

### [6:00-7:00] Architecture & Design

- [ ] Open `src/services/bookingService.ts`
- [ ] Show pessimistic locking implementation:
  ```typescript
  // SELECT FOR UPDATE
  const seats = await tx.$queryRawUnsafe(
    `SELECT ... FROM seats ... FOR UPDATE`
  );
  ```
- [ ] Explain transaction isolation level
- [ ] Show optimistic locking alternative
- [ ] Explain tradeoffs
- [ ] Open `prisma/schema.prisma`
- [ ] Show database schema
- [ ] Open Redis caching code (if shown)
- [ ] Explain caching strategy

**Screenshots**:
- bookingService.ts (pessimistic locking)
- bookingService.ts (optimistic locking)
- Prisma schema
- Caching implementation

---

### [7:00-7:30] Testing

- [ ] Open terminal
- [ ] Run tests:
  ```bash
  npm test
  ```
- [ ] Show test output:
  - Unit tests passing
  - Integration tests passing
  - Coverage report
- [ ] Show test file structure:
  ```
  tests/
  ├── unit/
  └── integration/
  ```

**Screenshots**:
- Running tests
- Test results
- Coverage report

---

### [7:30-8:00] Conclusion

- [ ] Show frontend URL
- [ ] Show backend URL
- [ ] Show API documentation URL (if available)
- [ ] Summarize key features:
  - Concurrency control
  - Comprehensive testing
  - Production deployment
  - Scalable architecture
- [ ] Thank viewers

**Screenshots**:
- Deployed URLs
- Summary slide (optional)

---

## Post-Recording Checklist

### Video Quality

- [ ] Video is 6-8 minutes long
- [ ] Audio is clear and audible
- [ ] Screen is readable (1080p minimum)
- [ ] No background noise
- [ ] Smooth transitions between sections
- [ ] Key moments highlighted

### Content Verification

- [ ] All features demonstrated
- [ ] Network tab visible during API calls
- [ ] Concurrency test shown and explained
- [ ] Code walkthrough included
- [ ] Architecture explained
- [ ] Testing shown
- [ ] Conclusion summarizes key points

### Technical Details

- [ ] URLs are visible and accessible
- [ ] API calls show correct endpoints
- [ ] Request/response payloads visible
- [ ] Error handling demonstrated (optional)
- [ ] Database queries shown (optional)

### Submission

- [ ] Video uploaded to YouTube/Vimeo
- [ ] Video is unlisted or public
- [ ] Video link added to README
- [ ] Video link included in submission
- [ ] Video description includes:
  - Project name
  - Tech stack
  - Key features
  - Deployment URLs

---

## Sample Narration Script

### Introduction (30 seconds)

> "Hello, I'm [Your Name], and this is my submission for the Modex Assessment. I've built a complete Ticket Booking System with a Node.js/Express backend and a React/TypeScript frontend. The system handles concurrent bookings, prevents overbooking, and is fully deployed to production."

### Backend Deployment (1 minute)

> "The backend is deployed on Render. Here you can see the service configuration with the build and start commands. I've configured all necessary environment variables including the database URL and Redis connection. The service is running and accessible at this URL."

### Frontend Deployment (1 minute)

> "The frontend is deployed on Vercel. I've set the API base URL to point to the deployed backend. Vercel automatically builds and deploys the application on every push to the main branch."

### Feature Demo (2 minutes)

> "Let me demonstrate the key features. First, as an admin, I can create new slots. When I submit the form, you can see in the Network tab that a POST request is sent to the backend API. The slot is created and appears in the list.
> 
> Users can view all available slots on the home page. The frontend fetches the list from the backend API.
> 
> When booking, users can select seats from the visual grid. The grid shows real-time availability with different colors for available, selected, reserved, and booked seats.
> 
> When confirming a booking, the system uses pessimistic locking to prevent overbooking. You can see the POST request in the Network tab with the selected seats, and the response confirms the booking."

### Concurrency Test (1.5 minutes)

> "One of the key requirements was preventing overbooking under high concurrency. Let me run the concurrency test that simulates 100 concurrent booking requests. As you can see, the test completes successfully, and importantly, no overbooking occurred. The final seat availability matches the number of confirmed bookings."

### Architecture (1 minute)

> "The system uses pessimistic locking with SELECT FOR UPDATE to ensure atomicity. Transactions run at the Serializable isolation level, guaranteeing no overbooking. We also implemented optimistic locking as an alternative for high-throughput scenarios."

### Conclusion (30 seconds)

> "In conclusion, I've built a production-ready ticket booking system with robust concurrency control, comprehensive testing, and full deployment automation. The system is scalable, handles high concurrency correctly, and provides a great user experience. Thank you for watching."

---

## Tips for Success

1. **Practice First**: Do a dry run before recording
2. **Speak Clearly**: Enunciate and moderate pace
3. **Show, Don't Tell**: Let the screen demonstrate
4. **Highlight Key Parts**: Use cursor or annotations
5. **Pause for Reading**: Give viewers time to read code/URLs
6. **Test Everything**: Ensure all features work before recording
7. **Keep It Concise**: Stay within 6-8 minutes
8. **Be Confident**: You built this, show it off!

---

**Good luck with your submission!**

