# Ticket Booking System - Frontend

A modern React + TypeScript frontend for the Ticket Booking System, built with Vite, featuring a responsive design, real-time seat availability updates, and intuitive user experience.

## Features

- ✅ **Responsive Design**: Works seamlessly on desktop and mobile devices
- ✅ **Real-time Updates**: Optional live seat availability polling
- ✅ **Seat Selection**: Visual grid with clickable seats and animations
- ✅ **Booking Management**: Create, view, and track bookings
- ✅ **Admin Dashboard**: Create and manage slots/shows
- ✅ **Context API**: Efficient state management with React Context
- ✅ **Type Safety**: Full TypeScript support
- ✅ **Testing**: Unit tests with Vitest and React Testing Library

## Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **date-fns** - Date formatting
- **Vitest** - Testing framework

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable UI components
│   ├── contexts/         # React Context providers
│   ├── pages/           # Page components
│   ├── config/          # Configuration (API client)
│   ├── types/           # TypeScript type definitions
│   └── test/            # Test setup
├── public/              # Static assets
└── package.json
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- Backend API running (see backend README)

### Installation

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` file**:
   ```env
   VITE_API_BASE_URL=http://localhost:3000/api
   VITE_ENABLE_LIVE_UPDATES=false
   VITE_POLLING_INTERVAL=5000
   ```

   **Important**: Update `VITE_API_BASE_URL` to point to your backend API:
   - Local: `http://localhost:3000/api`
   - Deployed: `https://your-backend-url.com/api`

### Running Locally

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:5173` (or the port Vite assigns).

## Connecting to Backend

### Local Development

1. Ensure the backend is running on `http://localhost:3000`
2. Set `VITE_API_BASE_URL=http://localhost:3000/api` in `.env`
3. Start the frontend: `npm run dev`

### Production/Deployed Backend

1. Update `VITE_API_BASE_URL` in `.env` to your backend URL
2. Rebuild: `npm run build`

## Deployment to Vercel

### Option 1: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard:
# VITE_API_BASE_URL=https://your-backend-url.com/api
```

### Option 2: Vercel Dashboard

1. Push code to GitHub/GitLab
2. Import project in Vercel
3. Add environment variable:
   - `VITE_API_BASE_URL` = `https://your-backend-url.com/api`
4. Deploy

### Build Configuration

Vercel will automatically detect Vite and use the correct build settings. The build command is:
```bash
npm run build
```

Output directory: `dist`

## Pages and Routes

- `/` - Home page with list of available slots/shows
- `/booking/:id` - Booking page with seat selection
- `/admin` - Admin dashboard for creating slots

## Components

### SlotCard
Displays slot information with availability indicator.

### SeatGrid
Visual grid of seats with states:
- **Available** (green) - Can be selected
- **Selected** (blue) - Currently selected
- **Reserved** (orange) - Reserved by another user
- **Booked** (red) - Already booked

### BookingForm
Form to create bookings with two modes:
- Select specific seats
- Book by seat count

### BookingStatus
Displays booking result with user-friendly messages.

### AdminCreateSlotForm
Form for admins to create new slots/shows.

## Features Explained

### Live Updates

The booking page supports optional live seat availability updates via polling:

1. Set `VITE_ENABLE_LIVE_UPDATES=true` in `.env`
2. Configure polling interval: `VITE_POLLING_INTERVAL=5000` (5 seconds)
3. Toggle live updates on/off in the booking page

**Note**: This is a demo feature. In production, consider WebSockets for real-time updates.

### State Management

The app uses React Context API for:
- **AuthContext**: User authentication state
- **SlotContext**: Slots list with caching
- **BookingContext**: Booking operations

### API Integration

All API calls go through a centralized client (`src/config/api.ts`) with:
- Base URL configuration
- Error handling
- Request/response interceptors

## Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with UI
npm run test:ui
```

## UX Assumptions

1. **Mock Authentication**: The app uses a simple mock login (prompt-based). In production, implement proper authentication.

2. **Seat Selection**: 
   - Users can select multiple seats by clicking
   - Selected seats are highlighted with animation
   - Unavailable seats are disabled

3. **Booking Flow**:
   - Users must be logged in to book
   - Booking can be done by selecting specific seats or by count
   - After booking, users see a status page

4. **Responsive Design**:
   - Mobile-first approach
   - Grid layouts adapt to screen size
   - Touch-friendly buttons and interactions

5. **Error Handling**:
   - User-friendly error messages
   - Retry options for failed requests
   - Loading states during API calls

## Sample Credentials

For mock authentication, you can use any email and name:
- Email: `user@example.com`
- Name: `John Doe`

The app stores this in localStorage for the session.

## Troubleshooting

### API Connection Issues

- Verify backend is running
- Check `VITE_API_BASE_URL` in `.env`
- Check browser console for CORS errors
- Ensure backend CORS is configured to allow frontend origin

### Build Issues

- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

### Port Already in Use

Vite will automatically use the next available port, or you can specify:
```bash
npm run dev -- --port 3001
```

## Development

### Code Structure

- **Components**: Reusable UI components with TypeScript props
- **Pages**: Route-level components
- **Contexts**: Global state management
- **Types**: Shared TypeScript interfaces
- **Config**: API and environment configuration

### Adding New Features

1. Create components in `src/components/`
2. Add types in `src/types/index.ts`
3. Update contexts if global state is needed
4. Add routes in `src/App.tsx`

## License

ISC

## Author

Modex Assessment - Ticket Booking System Frontend

