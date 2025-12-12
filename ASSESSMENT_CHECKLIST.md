# Modex Assessment Evaluation Checklist

This checklist aligns with the Modex Assessment evaluation criteria and can be used by assessors to validate the submission.

---

## 📋 Functional Requirements

### Admin Features

- [ ] **Create Slots**: Admin can create shows/trips/slots
  - [ ] Slot includes: id (uuid)
  - [ ] Slot includes: name (show/bus/doctor name)
  - [ ] Slot includes: start_time (timestamp)
  - [ ] Slot includes: total_seats (integer)
  - [ ] Slot includes: seat_layout (optional JSON)
  - [ ] Endpoint: `POST /api/admin/slots`
  - [ ] Validation works correctly
  - [ ] Slot appears in list after creation

- [ ] **List Bookings**: Admin can view all bookings
  - [ ] Endpoint: `GET /api/admin/bookings`
  - [ ] Pagination works (limit/offset)
  - [ ] Returns booking details with user and slot info

### User Features

- [ ] **List Slots**: Users can list shows/trips/slots
  - [ ] Endpoint: `GET /api/slots`
  - [ ] Returns available slots
  - [ ] Shows availability information

- [ ] **View Slot Details**: Users can view slot details
  - [ ] Endpoint: `GET /api/slots/:id`
  - [ ] Returns seat map and availability
  - [ ] Shows seat statuses (AVAILABLE, RESERVED, BOOKED)

- [ ] **Create Booking**: Users can book seats
  - [ ] Endpoint: `POST /api/bookings`
  - [ ] Accepts: `{slot_id, seats: [seatIds] or seats_count}`
  - [ ] Creates booking with status = PENDING
  - [ ] Verifies seats available
  - [ ] Reserves seats atomically
  - [ ] Updates status to CONFIRMED on success
  - [ ] Updates status to FAILED on failure
  - [ ] Returns booking ID

- [ ] **Check Booking Status**: Users can check booking status
  - [ ] Endpoint: `GET /api/bookings/:id`
  - [ ] Returns: PENDING, CONFIRMED, or FAILED
  - [ ] Includes failure reason if failed

---

## 🔒 Concurrency Control

### Pessimistic Locking

- [ ] **Implementation**: SELECT FOR UPDATE used
  - [ ] Code shows `SELECT ... FOR UPDATE` query
  - [ ] Transaction isolation level set (Serializable)
  - [ ] Locks rows during transaction
  - [ ] Prevents concurrent modifications

- [ ] **Example SQL Provided**: Documentation includes example
- [ ] **Tradeoffs Explained**: Pros and cons documented

### Optimistic Locking

- [ ] **Implementation**: Version column used
  - [ ] Booking table has version column
  - [ ] Version incremented on update
  - [ ] Compare-and-swap logic implemented
  - [ ] Retry mechanism for conflicts

- [ ] **Example Code Provided**: Documentation includes example
- [ ] **Tradeoffs Explained**: Pros and cons documented

### Concurrency Testing

- [ ] **Test Script**: Concurrency test script provided
  - [ ] Script simulates N concurrent requests (e.g., 100)
  - [ ] Script is runnable (`npm run concurrency-test`)
  - [ ] Instructions provided

- [ ] **Correctness Demonstrated**: 
  - [ ] No overbooking occurs
  - [ ] Final seat count matches bookings
  - [ ] Test results show success
  - [ ] Video demonstrates test running

### Database Constraints

- [ ] **Unique Constraints**: Prevent duplicate seat bookings
- [ ] **Check Constraints**: Validate seat status
- [ ] **Foreign Keys**: Maintain referential integrity
- [ ] **Indexes**: On frequently queried fields

---

## ⏰ Booking Expiry (Bonus)

- [ ] **Implementation**: PENDING bookings expire after 2 minutes
  - [ ] Booking has expires_at field
  - [ ] Background worker processes expiry
  - [ ] Expired bookings marked as FAILED
  - [ ] Seats released on expiry

- [ ] **Worker Implementation**: 
  - [ ] BullMQ with Redis OR Postgres advisory locks
  - [ ] Worker runs periodically
  - [ ] Documentation explains approach

- [ ] **Docker Compose**: Redis included if using BullMQ

---

## 🧪 Testing

### Unit Tests

- [ ] **Coverage**: Unit tests for booking logic
- [ ] **Framework**: Jest used
- [ ] **Quality**: Tests are meaningful and pass

### Integration Tests

- [ ] **Coverage**: Integration tests for endpoints
- [ ] **Framework**: Supertest used
- [ ] **Scenarios**: Include concurrency scenario
- [ ] **Quality**: Tests simulate parallel requests

### Concurrency Test

- [ ] **Script Provided**: Node.js script for concurrent requests
- [ ] **Runnable**: Can be executed with npm script
- [ ] **Instructions**: Clear instructions provided
- [ ] **Demonstration**: Video shows test running

---

## 🗄️ Database Schema

- [ ] **Users Table**: id (uuid), name, email, created_at
- [ ] **Slots Table**: id (uuid), name, start_time, total_seats, created_at
- [ ] **Seats Table**: id (uuid), slot_id (fk), seat_number, status
- [ ] **Bookings Table**: id (uuid), user_id (fk), slot_id (fk), seats (jsonb), status, created_at, expires_at
- [ ] **Relationships**: Foreign keys properly defined
- [ ] **Constraints**: Unique, check, and foreign key constraints

---

## 🚀 Deployment

### Docker

- [ ] **Dockerfile**: Backend Dockerfile provided
- [ ] **Docker Compose**: docker-compose.yml for dev stack
- [ ] **Instructions**: Clear instructions to run locally

### Production Deployment

- [ ] **Backend Deployed**: Render/Railway/Other
- [ ] **Frontend Deployed**: Vercel/Other
- [ ] **Database**: Managed Postgres configured
- [ ] **Redis**: Managed Redis configured (if needed)
- [ ] **Environment Variables**: All configured
- [ ] **Migrations**: Run successfully
- [ ] **Health Checks**: Passing

### URLs Provided

- [ ] Frontend URL: Accessible and working
- [ ] Backend URL: Accessible and working
- [ ] API Documentation: Accessible (Swagger/OpenAPI)

---

## 📚 Documentation

### README

- [ ] **Project Summary**: Clear description
- [ ] **Technologies**: Listed
- [ ] **Quickstart**: Docker commands provided
- [ ] **Local Development**: Instructions provided
- [ ] **Testing**: How to run tests
- [ ] **Deployment**: URLs and environment variables
- [ ] **Video**: Instructions for recording

### System Design

- [ ] **Architecture Diagram**: Provided (textual/ASCII/Mermaid)
- [ ] **Database Design**: ER diagram or table list
- [ ] **Concurrency Strategy**: Explained
- [ ] **Scaling**: Recommendations provided
- [ ] **Security**: Considerations documented

### API Documentation

- [ ] **Postman Collection**: Complete collection provided
- [ ] **OpenAPI Spec**: openapi.json provided
- [ ] **Examples**: Request/response examples included

---

## 🎥 Video Submission

- [ ] **Duration**: 6-8 minutes
- [ ] **Project Structure**: Shown and explained
- [ ] **Dependencies**: Explained
- [ ] **Backend Deployment**: Shown with platform, commands, logs
- [ ] **Frontend Deployment**: Shown with platform, API URL, build
- [ ] **Features Demonstrated**:
  - [ ] Create slot
  - [ ] List slots
  - [ ] Seat selection
  - [ ] Create booking
  - [ ] Booking status
- [ ] **Concurrency Test**: Demonstrated live
- [ ] **Network Tab**: API calls shown
- [ ] **Architecture**: Explained on camera
- [ ] **Code Walkthrough**: Key code shown

---

## 💻 Code Quality

### TypeScript

- [ ] **Strict Typing**: TypeScript with strict mode
- [ ] **Type Safety**: Proper types throughout
- [ ] **No Any Types**: Minimal use of `any`

### Code Organization

- [ ] **Modular Structure**: Clear separation of concerns
- [ ] **Naming Conventions**: Consistent and clear
- [ ] **Comments**: Complex logic explained
- [ ] **Error Handling**: Proper try-catch and error responses

### Best Practices

- [ ] **Environment Variables**: Used for configuration
- [ ] **No Secrets**: No hardcoded passwords/keys
- [ ] **Input Validation**: All inputs validated
- [ ] **Prepared Statements**: ORM used (Prisma)
- [ ] **Logging**: Proper logging implemented

---

## 🔧 Additional Features

### Error Handling

- [ ] **Status Codes**: Proper HTTP status codes (400, 404, 409, 500)
- [ ] **Error Messages**: User-friendly error messages
- [ ] **Validation Errors**: Clear validation feedback

### UX

- [ ] **Responsive Design**: Works on desktop and mobile
- [ ] **Loading States**: Loading indicators shown
- [ ] **Error States**: Error messages displayed
- [ ] **Animations**: Smooth transitions (if implemented)

### Security

- [ ] **Input Validation**: All inputs validated
- [ ] **SQL Injection**: Prevented (ORM used)
- [ ] **CORS**: Configured correctly
- [ ] **Rate Limiting**: Implemented (if applicable)

---

## 📊 Scoring Guide

### Excellent (90-100%)
- All requirements met
- Code quality exceptional
- Comprehensive testing
- Excellent documentation
- Video demonstrates all features clearly

### Good (75-89%)
- Most requirements met
- Good code quality
- Adequate testing
- Good documentation
- Video covers main features

### Satisfactory (60-74%)
- Basic requirements met
- Acceptable code quality
- Some testing
- Basic documentation
- Video covers some features

### Needs Improvement (<60%)
- Requirements incomplete
- Code quality issues
- Limited testing
- Incomplete documentation
- Video missing or incomplete

---

## ✅ Final Validation

Before marking as complete, verify:

- [ ] All functional requirements implemented
- [ ] Concurrency control working correctly
- [ ] Tests pass and demonstrate correctness
- [ ] Code is production-ready
- [ ] Documentation is complete
- [ ] Deployment is successful
- [ ] Video submission provided
- [ ] Repository is accessible
- [ ] All URLs are working

---

**Assessment Date**: _______________  
**Assessor Name**: _______________  
**Overall Score**: _______________

---

**Notes**:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

