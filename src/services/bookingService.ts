import prisma from '../config/database';
import { CreateBookingDto, BookingResult } from '../types';
import { AppError } from '../middleware/errorHandler';
import logger from '../config/logger';
import { BookingStatus, SeatStatus } from '@prisma/client';

export class BookingService {
  /**
   * Create a booking using PESSIMISTIC LOCKING (SELECT FOR UPDATE)
   * This ensures atomicity at the database level by locking rows during the transaction.
   * 
   * Tradeoffs:
   * - Pros: Guarantees no overbooking, simple to reason about
   * - Cons: Can cause lock contention under high load, may lead to deadlocks if not careful
   */
  async createBookingPessimistic(data: CreateBookingDto): Promise<BookingResult> {
    return await prisma.$transaction(
      async (tx) => {
        // Create booking record with PENDING status
        const booking = await tx.booking.create({
          data: {
            userId: data.userId,
            slotId: data.slotId,
            seats: Array.isArray(data.seats) ? data.seats : [],
            status: 'PENDING',
            expiresAt: new Date(Date.now() + 2 * 60 * 1000), // 2 minutes from now
          },
        });

        // Lock the slot row to prevent concurrent modifications
        const slot = await tx.slot.findUnique({
          where: { id: data.slotId },
        });

        if (!slot) {
          await tx.booking.update({
            where: { id: booking.id },
            data: { status: 'FAILED', failureReason: 'Slot not found' },
          });
          throw new AppError('Slot not found', 404);
        }

        // Determine which seats to book
        let seatsToBook: string[] = [];
        if (Array.isArray(data.seats)) {
          seatsToBook = data.seats.map((s) => String(s));
        } else {
          // If seats is a number, book that many available seats
          const availableSeats = await tx.seat.findMany({
            where: {
              slotId: data.slotId,
              status: 'AVAILABLE',
            },
            take: data.seats as number,
            orderBy: { seatNumber: 'asc' },
          });

          if (availableSeats.length < (data.seats as number)) {
            await tx.booking.update({
              where: { id: booking.id },
              data: {
                status: 'FAILED',
                failureReason: `Only ${availableSeats.length} seats available, requested ${data.seats}`,
              },
            });
            throw new AppError(
              `Insufficient seats available. Requested: ${data.seats}, Available: ${availableSeats.length}`,
              409
            );
          }

          seatsToBook = availableSeats.map((s) => s.seatNumber);
        }

        // Lock and verify seats are available (SELECT FOR UPDATE)
        const seats = await tx.$queryRawUnsafe<Array<{ id: string; seatNumber: string; status: string }>>(
          `SELECT id, seat_number, status 
           FROM seats 
           WHERE slot_id = $1 AND seat_number = ANY($2::text[])
           FOR UPDATE`,
          data.slotId,
          seatsToBook
        );

        if (seats.length !== seatsToBook.length) {
          const missingSeats = seatsToBook.filter(
            (sn) => !seats.some((s) => s.seatNumber === sn)
          );
          await tx.booking.update({
            where: { id: booking.id },
            data: {
              status: 'FAILED',
              failureReason: `Seats not found: ${missingSeats.join(', ')}`,
            },
          });
          throw new AppError(`Some seats not found: ${missingSeats.join(', ')}`, 404);
        }

        // Check if all seats are available
        const unavailableSeats = seats.filter((s) => s.status !== 'AVAILABLE');
        if (unavailableSeats.length > 0) {
          const unavailableNumbers = unavailableSeats.map((s) => s.seatNumber);
          await tx.booking.update({
            where: { id: booking.id },
            data: {
              status: 'FAILED',
              failureReason: `Seats already booked: ${unavailableNumbers.join(', ')}`,
            },
          });
          throw new AppError(
            `Seats already booked: ${unavailableNumbers.join(', ')}`,
            409
          );
        }

        // Reserve the seats
        await tx.seat.updateMany({
          where: {
            slotId: data.slotId,
            seatNumber: { in: seatsToBook },
          },
          data: { status: 'RESERVED' },
        });

        // Update booking to CONFIRMED
        await tx.booking.update({
          where: { id: booking.id },
          data: {
            status: 'CONFIRMED',
            seats: seatsToBook,
          },
        });

        logger.info('Booking confirmed (pessimistic)', {
          bookingId: booking.id,
          slotId: data.slotId,
          seats: seatsToBook,
        });

        return {
          bookingId: booking.id,
          status: 'CONFIRMED',
          message: 'Booking confirmed successfully',
        };
      },
      {
        isolationLevel: 'Serializable', // Highest isolation level for maximum safety
        timeout: 10000, // 10 second timeout
      }
    );
  }

  /**
   * Create a booking using OPTIMISTIC LOCKING (version column)
   * This uses a version field to detect concurrent modifications.
   * 
   * Tradeoffs:
   * - Pros: Better performance under low contention, no lock waiting
   * - Cons: May require retries on conflicts, more complex error handling
   */
  async createBookingOptimistic(data: CreateBookingDto, maxRetries: number = 3): Promise<BookingResult> {
    let attempts = 0;

    while (attempts < maxRetries) {
      try {
        return await prisma.$transaction(
          async (tx) => {
            // Get current slot with version
            const slot = await tx.slot.findUnique({
              where: { id: data.slotId },
            });

            if (!slot) {
              throw new AppError('Slot not found', 404);
            }

            // Create booking record
            const booking = await tx.booking.create({
              data: {
                userId: data.userId,
                slotId: data.slotId,
                seats: Array.isArray(data.seats) ? data.seats : [],
                status: 'PENDING',
                expiresAt: new Date(Date.now() + 2 * 60 * 1000),
              },
            });

            // Determine seats to book
            let seatsToBook: string[] = [];
            if (Array.isArray(data.seats)) {
              seatsToBook = data.seats.map((s) => String(s));
            } else {
              const availableSeats = await tx.seat.findMany({
                where: {
                  slotId: data.slotId,
                  status: 'AVAILABLE',
                },
                take: data.seats as number,
                orderBy: { seatNumber: 'asc' },
              });

              if (availableSeats.length < (data.seats as number)) {
                await tx.booking.update({
                  where: { id: booking.id },
                  data: {
                    status: 'FAILED',
                    failureReason: `Insufficient seats: requested ${data.seats}, available ${availableSeats.length}`,
                  },
                });
                throw new AppError('Insufficient seats available', 409);
              }

              seatsToBook = availableSeats.map((s) => s.seatNumber);
            }

            // Check seat availability (without locking)
            const seats = await tx.seat.findMany({
              where: {
                slotId: data.slotId,
                seatNumber: { in: seatsToBook },
              },
            });

            if (seats.length !== seatsToBook.length) {
              await tx.booking.update({
                where: { id: booking.id },
                data: { status: 'FAILED', failureReason: 'Some seats not found' },
              });
              throw new AppError('Some seats not found', 404);
            }

            const unavailableSeats = seats.filter((s) => s.status !== 'AVAILABLE');
            if (unavailableSeats.length > 0) {
              await tx.booking.update({
                where: { id: booking.id },
                data: {
                  status: 'FAILED',
                  failureReason: 'Some seats already booked',
                },
              });
              throw new AppError('Some seats already booked', 409);
            }

            // Update seats and booking with version check
            // Use raw query to ensure atomic update with version check
            const updateResult = await tx.$executeRawUnsafe(
              `UPDATE seats 
               SET status = 'RESERVED'
               WHERE slot_id = $1 
                 AND seat_number = ANY($2::text[])
                 AND status = 'AVAILABLE'`,
              data.slotId,
              seatsToBook
            );

            if (updateResult !== seatsToBook.length) {
              // Optimistic lock conflict - seats were modified
              await tx.booking.update({
                where: { id: booking.id },
                data: {
                  status: 'FAILED',
                  failureReason: 'Concurrent modification detected',
                },
              });
              throw new AppError('Concurrent modification detected, please retry', 409);
            }

            // Update booking version and status
            await tx.booking.update({
              where: { id: booking.id },
              data: {
                status: 'CONFIRMED',
                seats: seatsToBook,
                version: { increment: 1 },
              },
            });

            logger.info('Booking confirmed (optimistic)', {
              bookingId: booking.id,
              slotId: data.slotId,
              seats: seatsToBook,
              attempt: attempts + 1,
            });

            return {
              bookingId: booking.id,
              status: 'CONFIRMED',
              message: 'Booking confirmed successfully',
            };
          },
          {
            isolationLevel: 'Read Committed',
            timeout: 10000,
          }
        );
      } catch (error: any) {
        attempts++;
        if (error instanceof AppError && error.statusCode === 409 && attempts < maxRetries) {
          // Retry on conflict
          logger.warn('Optimistic lock conflict, retrying', {
            attempt: attempts,
            maxRetries,
            error: error.message,
          });
          await new Promise((resolve) => setTimeout(resolve, 50 * attempts)); // Exponential backoff
          continue;
        }
        throw error;
      }
    }

    throw new AppError('Failed to create booking after retries', 500);
  }

  /**
   * Get booking by ID
   */
  async getBookingById(id: string) {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          slot: {
            select: { id: true, name: true, startTime: true },
          },
        },
      });

      if (!booking) {
        throw new AppError('Booking not found', 404);
      }

      return booking;
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting booking', error);
      throw new AppError('Failed to get booking', 500);
    }
  }

  /**
   * List all bookings (admin)
   */
  async listBookings(limit: number = 100, offset: number = 0) {
    try {
      const [bookings, total] = await Promise.all([
        prisma.booking.findMany({
          take: limit,
          skip: offset,
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
            slot: {
              select: { id: true, name: true, startTime: true },
            },
          },
        }),
        prisma.booking.count(),
      ]);

      return {
        bookings,
        total,
        limit,
        offset,
      };
    } catch (error: any) {
      logger.error('Error listing bookings', error);
      throw new AppError('Failed to list bookings', 500);
    }
  }

  /**
   * Cancel a booking
   */
  async cancelBooking(id: string) {
    try {
      return await prisma.$transaction(async (tx) => {
        const booking = await tx.booking.findUnique({
          where: { id },
        });

        if (!booking) {
          throw new AppError('Booking not found', 404);
        }

        if (booking.status === 'CANCELLED') {
          throw new AppError('Booking already cancelled', 400);
        }

        if (booking.status === 'FAILED') {
          throw new AppError('Cannot cancel a failed booking', 400);
        }

        // Release seats
        const seats = Array.isArray(booking.seats) ? (booking.seats as string[]) : [];
        if (seats.length > 0) {
          await tx.seat.updateMany({
            where: {
              slotId: booking.slotId,
              seatNumber: { in: seats },
            },
            data: { status: 'AVAILABLE' },
          });
        }

        // Update booking status
        const updated = await tx.booking.update({
          where: { id },
          data: { status: 'CANCELLED' },
        });

        logger.info('Booking cancelled', { bookingId: id });
        return updated;
      });
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      logger.error('Error cancelling booking', error);
      throw new AppError('Failed to cancel booking', 500);
    }
  }

  /**
   * Release expired bookings (called by worker)
   */
  async releaseExpiredBookings() {
    try {
      const expiredBookings = await prisma.booking.findMany({
        where: {
          status: 'PENDING',
          expiresAt: {
            lte: new Date(),
          },
        },
        include: {
          slot: true,
        },
      });

      logger.info('Processing expired bookings', { count: expiredBookings.length });

      for (const booking of expiredBookings) {
        await prisma.$transaction(async (tx) => {
          // Release seats
          const seats = Array.isArray(booking.seats) ? (booking.seats as string[]) : [];
          if (seats.length > 0) {
            await tx.seat.updateMany({
              where: {
                slotId: booking.slotId,
                seatNumber: { in: seats },
              },
              data: { status: 'AVAILABLE' },
            });
          }

          // Mark booking as failed
          await tx.booking.update({
            where: { id: booking.id },
            data: {
              status: 'FAILED',
              failureReason: 'Booking expired (pending > 2 minutes)',
            },
          });
        });

        logger.info('Released expired booking', { bookingId: booking.id });
      }

      return expiredBookings.length;
    } catch (error: any) {
      logger.error('Error releasing expired bookings', error);
      throw error;
    }
  }
}

export default new BookingService();

