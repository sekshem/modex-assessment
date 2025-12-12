import { Worker, Queue } from 'bullmq';
import redis from '../config/redis';
import bookingService from '../services/bookingService';
import logger from '../config/logger';

// Queue for booking expiry processing
export const bookingExpiryQueue = new Queue('booking-expiry', {
  connection: redis,
});

/**
 * Worker that processes expired bookings
 * This runs periodically to check for and release expired PENDING bookings
 */
export const bookingExpiryWorker = new Worker(
  'booking-expiry',
  async (job) => {
    logger.info('Processing expired bookings job', { jobId: job.id });
    const count = await bookingService.releaseExpiredBookings();
    return { processed: count };
  },
  {
    connection: redis,
    limiter: {
      max: 1,
      duration: 1000, // Process at most 1 job per second
    },
  }
);

bookingExpiryWorker.on('completed', (job) => {
  logger.info('Booking expiry job completed', {
    jobId: job.id,
    result: job.returnvalue,
  });
});

bookingExpiryWorker.on('failed', (job, err) => {
  logger.error('Booking expiry job failed', {
    jobId: job?.id,
    error: err.message,
  });
});

/**
 * Schedule periodic job to check for expired bookings
 * Runs every 30 seconds
 */
export async function scheduleExpiryCheck() {
  // Add recurring job
  await bookingExpiryQueue.add(
    'check-expired',
    {},
    {
      repeat: {
        every: 30000, // Every 30 seconds
      },
      jobId: 'expiry-check-recurring',
    }
  );

  logger.info('Scheduled recurring booking expiry check');
}

/**
 * Alternative implementation using Postgres advisory locks + cron
 * This would be used if Redis is not available.
 * 
 * To use this approach:
 * 1. Set up a cron job (e.g., using node-cron) that runs every 30 seconds
 * 2. Use Postgres advisory locks to ensure only one worker processes at a time
 * 
 * Example:
 * ```typescript
 * import cron from 'node-cron';
 * import prisma from '../config/database';
 * 
 * cron.schedule('*/30 * * * * *', async () => {
 *   // Try to acquire advisory lock (lock ID: 12345)
 *   const lockResult = await prisma.$queryRawUnsafe<Array<{ pg_try_advisory_lock: boolean }>>(
 *     'SELECT pg_try_advisory_lock(12345) as pg_try_advisory_lock'
 *   );
 * 
 *   if (lockResult[0]?.pg_try_advisory_lock) {
 *     try {
 *       await bookingService.releaseExpiredBookings();
 *     } finally {
 *       await prisma.$queryRawUnsafe('SELECT pg_advisory_unlock(12345)');
 *     }
 *   }
 * });
 * ```
 * 
 * Tradeoffs:
 * - Pros: No Redis dependency, simpler infrastructure
 * - Cons: Less flexible, harder to scale horizontally, cron dependency
 */

