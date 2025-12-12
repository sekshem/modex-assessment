# Quick Start Guide

## Exact Commands to Run Frontend Locally

### Step 1: Navigate to Frontend Directory
```bash
cd frontend
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Setup Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env file (or use default for local backend)
# VITE_API_BASE_URL=http://localhost:3000/api
```

### Step 4: Start Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:5173` (or the port shown in terminal).

### Step 5: Point to Backend

**For Local Backend:**
- Ensure backend is running on `http://localhost:3000`
- Set in `.env`: `VITE_API_BASE_URL=http://localhost:3000/api`

**For Deployed Backend:**
- Set in `.env`: `VITE_API_BASE_URL=https://your-backend-url.com/api`
- Restart dev server: `npm run dev`

## Testing the Connection

1. Open browser to `http://localhost:5173`
2. You should see the home page with available slots
3. If you see an error, check:
   - Backend is running
   - `VITE_API_BASE_URL` is correct
   - Backend CORS allows frontend origin

## Building for Production

```bash
# Build
npm run build

# Preview production build
npm run preview
```

## Running Tests

```bash
npm test
```

## Common Issues

### CORS Error
- Backend must allow frontend origin
- Check backend CORS configuration

### API Not Found
- Verify `VITE_API_BASE_URL` in `.env`
- Ensure backend is running
- Check network tab in browser DevTools

### Port Already in Use
- Vite will auto-select next available port
- Or specify: `npm run dev -- --port 3001`

