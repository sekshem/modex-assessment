import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import slotRoutes from './routes/slotRoutes';
import bookingRoutes from './routes/bookingRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import logger from './config/logger';
import { scheduleExpiryCheck } from './workers/bookingExpiryWorker';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info('Incoming request', {
    method: req.method,
    path: req.path,
    ip: req.ip,
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use('/api', slotRoutes);
app.use('/api', bookingRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, async () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`API Documentation available at http://localhost:${PORT}/api-docs`);

  // Schedule booking expiry worker
  try {
    await scheduleExpiryCheck();
    logger.info('Booking expiry worker scheduled');
  } catch (error) {
    logger.error('Failed to schedule booking expiry worker', error);
  }
});

export default app;

