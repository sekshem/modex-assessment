# Quick Demo - Single Command

Run the entire Ticket Booking System with a single command!

---

## 🚀 One Command Demo

```bash
# Clone repository
git clone https://github.com/your-username/ticket-booking-system.git
cd ticket-booking-system

# Run demo (Linux/Mac)
chmod +x scripts/demo.sh
./scripts/demo.sh

# Or using Docker Compose directly
docker-compose -f docker-compose.demo.yml up
```

**That's it!** The script will:
1. ✅ Start PostgreSQL database
2. ✅ Start Redis cache
3. ✅ Start backend API server
4. ✅ Run database migrations
5. ✅ Seed sample data
6. ✅ Start frontend application

---

## 📍 Access Points

After running the demo:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api-docs
- **Health Check**: http://localhost:3000/health

---

## 🛑 Stop Demo

```bash
# Stop all services
docker-compose -f docker-compose.demo.yml down

# Stop and remove data
docker-compose -f docker-compose.demo.yml down -v
```

---

## 📊 View Logs

```bash
# All services
docker-compose -f docker-compose.demo.yml logs -f

# Specific service
docker-compose -f docker-compose.demo.yml logs -f backend
docker-compose -f docker-compose.demo.yml logs -f frontend
```

---

## 🧪 Test the System

### 1. Health Check
```bash
curl http://localhost:3000/health
```

### 2. List Slots
```bash
curl http://localhost:3000/api/slots
```

### 3. Create Booking
```bash
# Get slot and user IDs from the response above
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user-id-here",
    "slotId": "slot-id-here",
    "seats": ["1", "2"]
  }'
```

### 4. Run Concurrency Test
```bash
export TEST_SLOT_ID="slot-id"
export TEST_USER_ID="user-id"
npm run concurrency-test
```

---

## 🎬 Record Demo

After running the system, record a demo:

```bash
# Record GIF
./scripts/record-demo.sh booking-flow

# Capture screenshots
./scripts/capture-screenshots.sh
```

See [README_DEMOS.md](./README_DEMOS.md) for detailed instructions.

---

## ⚠️ Troubleshooting

### Port Already in Use

```bash
# Check what's using the port
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Stop conflicting services or change ports in docker-compose.demo.yml
```

### Docker Not Running

```bash
# Start Docker Desktop
# Or on Linux:
sudo systemctl start docker
```

### Services Not Starting

```bash
# Check service status
docker-compose -f docker-compose.demo.yml ps

# View logs
docker-compose -f docker-compose.demo.yml logs
```

---

## 📦 Create Submission Zip

```bash
# Using script (Linux/Mac)
chmod +x scripts/create-zip.sh
./scripts/create-zip.sh

# Manual (any OS)
# Exclude node_modules, dist, .git, etc.
```

---

**Enjoy the demo!** 🎉

