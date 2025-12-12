# Video Submission Script - Ticket Booking System

**Duration**: 6-8 minutes  
**Format**: Screen recording with narration  
**Target**: Modex Assessment Submission

---

## Pre-Recording Setup

### Before You Start

1. ✅ Backend deployed and accessible
2. ✅ Frontend deployed and accessible
3. ✅ Database seeded with sample data
4. ✅ Browser DevTools Network tab ready
5. ✅ Screen recording software ready (OBS, Loom, or QuickTime)
6. ✅ Microphone tested and working
7. ✅ Clean browser (no extensions interfering)
8. ✅ Terminal/command line ready

### Screen Layout

- **Left Side**: Code editor or terminal
- **Right Side**: Browser with DevTools
- **Bottom**: Terminal (optional)

---

## Script Outline

### [0:00-0:30] Introduction & Overview

**Visual**: Show repository structure in file explorer

**Narration**:
> "Hello, I'm [Your Name], and this is my submission for the Modex Assessment - a complete Ticket Booking System. The system consists of a Node.js/Express backend with PostgreSQL, a React/TypeScript frontend, and includes comprehensive concurrency control, testing, and deployment configurations."

**Action**:
- Open project folder
- Show folder structure:
  ```
  Modex/
  ├── src/          (Backend code)
  ├── frontend/     (Frontend code)
  ├── prisma/       (Database schema)
  ├── tests/        (Test files)
  └── .github/      (CI/CD workflows)
  ```

**Key Points**:
- Full-stack application
- Production-ready deployment
- Comprehensive testing

---

### [0:30-1:30] Architecture & Dependencies

**Visual**: Show package.json files and explain dependencies

**Narration**:
> "The backend uses Node.js with Express, TypeScript, Prisma ORM for database access, BullMQ with Redis for background jobs, and includes comprehensive error handling and logging. The frontend is built with React, TypeScript, Vite, and uses React Context for state management."

**Action**:
- Open `package.json` (backend)
- Highlight key dependencies:
  - Express, Prisma, BullMQ, Redis
- Open `frontend/package.json`
- Highlight key dependencies:
  - React, Vite, React Router

**Key Points**:
- Modern tech stack
- Type-safe with TypeScript
- Production-ready libraries

---

### [1:30-2:30] Backend Deployment

**Visual**: Show Render/Railway dashboard

**Narration**:
> "The backend is deployed on Render. Let me show you the deployment configuration and environment variables."

**Action**:
1. Open Render dashboard
2. Show service configuration:
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
3. Show environment variables:
   - `DATABASE_URL`
   - `REDIS_HOST`, `REDIS_PORT`
   - `NODE_ENV=production`
4. Show deployment logs
5. Show live backend URL

**Key Points**:
- Environment variables configured
- Database connection established
- Migrations run successfully

---

### [2:30-3:30] Frontend Deployment

**Visual**: Show Vercel dashboard

**Narration**:
> "The frontend is deployed on Vercel. I've configured the API base URL to point to the deployed backend."

**Action**:
1. Open Vercel dashboard
2. Show project settings
3. Show environment variables:
   - `VITE_API_BASE_URL=https://backend.onrender.com/api`
4. Show deployment logs
5. Open deployed frontend URL

**Key Points**:
- Vercel automatic deployments
- Environment variables set
- Connected to backend API

---

### [3:30-5:00] Feature Demonstration

**Visual**: Browser with DevTools Network tab open

**Narration**:
> "Now let me demonstrate the key features of the system."

#### 3.1 Admin - Create Slot

**Action**:
1. Navigate to `/admin`
2. Click "Create New Slot"
3. Fill form:
   - Name: "Demo Concert"
   - Start Time: Tomorrow 8 PM
   - Total Seats: 50
4. Submit form
5. **Show Network Tab**: POST request to `/api/admin/slots`
6. Show slot appears in list

**Narration**:
> "As an admin, I can create new slots. The request is sent to the backend API, and the slot is created in the database."

#### 3.2 User - List Slots

**Action**:
1. Navigate to home page `/`
2. **Show Network Tab**: GET request to `/api/slots`
3. Show slots displayed with availability
4. Click on a slot

**Narration**:
> "Users can view all available slots. The frontend fetches the list from the backend API and displays them with availability information."

#### 3.3 Seat Selection

**Action**:
1. On booking page, show seat grid
2. Explain seat states:
   - Green = Available
   - Blue = Selected
   - Orange = Reserved
   - Red = Booked
3. Click multiple seats
4. Show selection animation
5. **Show Network Tab**: GET request to `/api/slots/:id` with seat data

**Narration**:
> "The seat grid shows real-time availability. Users can select multiple seats, and the selection is visually highlighted with animations."

#### 3.4 Create Booking

**Action**:
1. Ensure user is logged in (mock login)
2. Click "Confirm Booking"
3. **Show Network Tab**: POST request to `/api/bookings`
4. Show request payload with selected seats
5. Show response with booking ID and status
6. Show booking status page

**Narration**:
> "When a user confirms a booking, the system uses pessimistic locking to prevent overbooking. The booking is created with a PENDING status, seats are locked, and then confirmed."

---

### [5:00-6:00] Concurrency Demonstration

**Visual**: Terminal running concurrency test

**Narration**:
> "One of the key requirements was preventing overbooking under high concurrency. Let me demonstrate the concurrency test."

**Action**:
1. Open terminal
2. Show concurrency test script
3. Set environment variables:
   ```bash
   export TEST_SLOT_ID=<slot-id>
   export TEST_USER_ID=<user-id>
   ```
4. Run test:
   ```bash
   npm run concurrency-test
   ```
5. Show output:
   - Number of concurrent requests
   - Successful bookings
   - Failed bookings
   - Final seat availability
6. Verify no overbooking occurred

**Narration**:
> "The test simulates 100 concurrent booking requests. As you can see, only the available seats were booked, and no overbooking occurred. This demonstrates the effectiveness of our pessimistic locking mechanism."

**Key Points**:
- Concurrent requests handled correctly
- No overbooking
- Database constraints enforced

---

### [6:00-7:00] Architecture & Design Decisions

**Visual**: Show code files and diagrams

**Narration**:
> "Let me explain some key architectural decisions."

**Action**:
1. Open `src/services/bookingService.ts`
2. Show pessimistic locking implementation:
   ```typescript
   // SELECT FOR UPDATE
   SELECT ... FOR UPDATE
   ```
3. Show optimistic locking alternative
4. Explain tradeoffs
5. Show database schema (Prisma)
6. Show Redis caching implementation

**Narration**:
> "We implemented both pessimistic and optimistic locking strategies. Pessimistic locking uses SELECT FOR UPDATE to lock rows during transactions, guaranteeing no overbooking but potentially causing lock contention. Optimistic locking uses version columns and retry logic, providing better performance under low contention."

**Key Points**:
- Dual locking strategies
- Database-level atomicity
- Caching for performance
- Scalable architecture

---

### [7:00-7:30] Testing & Quality

**Visual**: Show test results

**Action**:
1. Run tests:
   ```bash
   npm test
   ```
2. Show test output:
   - Unit tests
   - Integration tests
   - Coverage report
3. Show test files structure

**Narration**:
> "The codebase includes comprehensive testing - unit tests for business logic, integration tests for API endpoints, and a concurrency test harness. We maintain high test coverage to ensure reliability."

---

### [7:30-8:00] Conclusion

**Visual**: Show deployed URLs and summary

**Action**:
1. Show frontend URL
2. Show backend URL
3. Show API documentation URL
4. Summarize key features

**Narration**:
> "In conclusion, I've built a production-ready ticket booking system with robust concurrency control, comprehensive testing, and full deployment automation. The system is scalable, handles high concurrency correctly, and provides a great user experience. Thank you for watching."

**Key Points**:
- Production-ready
- Scalable architecture
- Comprehensive testing
- Full deployment

---

## Detailed Demo Steps

### Step 1: Show Project Structure (30 seconds)

**Screenshot 1**: File explorer showing project structure

**What to say**:
> "This is the project structure. We have the backend in the root directory, frontend in the frontend folder, database schema in Prisma, and comprehensive tests."

**What to show**:
- Folder tree
- Key files (package.json, README)

---

### Step 2: Backend Deployment (1 minute)

**Screenshot 2**: Render dashboard showing service

**What to say**:
> "The backend is deployed on Render. Here are the environment variables, build settings, and deployment logs."

**What to show**:
- Service configuration
- Environment variables (blur sensitive data)
- Deployment status
- Live URL

---

### Step 3: Frontend Deployment (1 minute)

**Screenshot 3**: Vercel dashboard

**What to say**:
> "The frontend is deployed on Vercel with the API base URL configured to point to the backend."

**What to show**:
- Project settings
- Environment variables
- Deployment URL

---

### Step 4: Create Slot (1 minute)

**Screenshot 4**: Admin page creating slot

**What to say**:
> "Let me create a new slot as an admin."

**What to show**:
- Admin form
- Form submission
- Network tab showing POST request
- Success response
- Slot appears in list

---

### Step 5: List Slots (30 seconds)

**Screenshot 5**: Home page with slots

**What to say**:
> "Users can view all available slots with real-time availability."

**What to show**:
- Home page
- Network tab showing GET /api/slots
- Slots displayed

---

### Step 6: Seat Selection (1 minute)

**Screenshot 6**: Booking page with seat grid

**What to say**:
> "The seat grid shows real-time availability. Users can select multiple seats."

**What to show**:
- Seat grid with different states
- Clicking seats
- Selection animation
- Selected seats highlighted

---

### Step 7: Create Booking (1 minute)

**Screenshot 7**: Booking form and network tab

**What to say**:
> "When confirming a booking, the system uses pessimistic locking to prevent overbooking."

**What to show**:
- Booking form
- Submit button click
- Network tab showing POST /api/bookings
- Request payload
- Response with booking ID
- Booking status page

---

### Step 8: Concurrency Test (1.5 minutes)

**Screenshot 8**: Terminal running concurrency test

**What to say**:
> "Let me run the concurrency test to demonstrate that no overbooking occurs."

**What to show**:
- Terminal with test script
- Running test
- Output showing:
  - Concurrent requests
  - Successful bookings
  - Failed bookings
  - Final availability
- Verification of no overbooking

---

### Step 9: Architecture Explanation (1 minute)

**Screenshot 9**: Code showing locking implementation

**What to say**:
> "Here's how we implement concurrency control using pessimistic locking."

**What to show**:
- bookingService.ts
- SELECT FOR UPDATE query
- Transaction isolation
- Error handling

---

### Step 10: Testing (30 seconds)

**Screenshot 10**: Test results

**What to say**:
> "The codebase includes comprehensive tests."

**What to show**:
- Running npm test
- Test output
- Coverage report

---

## Key Screenshots to Capture

1. **Project Structure**: File explorer
2. **Backend Deployment**: Render dashboard
3. **Frontend Deployment**: Vercel dashboard
4. **Create Slot**: Admin form + Network tab
5. **List Slots**: Home page + Network tab
6. **Seat Grid**: Booking page with seat selection
7. **Booking Creation**: Network tab with POST request
8. **Concurrency Test**: Terminal output
9. **Code Walkthrough**: Locking implementation
10. **Test Results**: Test output

---

## Tips for Recording

1. **Speak Clearly**: Enunciate and speak at a moderate pace
2. **Show, Don't Tell**: Let the screen do the talking
3. **Highlight Important Parts**: Use cursor or annotations
4. **Pause for Key Moments**: Give viewers time to read
5. **Test Audio**: Ensure microphone is clear
6. **Clean Screen**: Close unnecessary applications
7. **Practice First**: Do a dry run before recording
8. **Edit if Needed**: Remove dead time, add captions

---

## Post-Production Checklist

- [ ] Video is 6-8 minutes
- [ ] Audio is clear and audible
- [ ] Screen is readable (1080p or higher)
- [ ] All key features demonstrated
- [ ] Network tab visible during API calls
- [ ] Concurrency test shown
- [ ] Code walkthrough included
- [ ] Conclusion summarizes key points
- [ ] Video uploaded to YouTube/Vimeo
- [ ] Link added to README or submission

---

**Good luck with your submission!**

