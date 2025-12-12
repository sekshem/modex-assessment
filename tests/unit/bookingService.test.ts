import bookingService from '../../src/services/bookingService';
import prisma from '../../src/config/database';
import { AppError } from '../../src/middleware/errorHandler';

jest.mock('../../src/config/database', () => ({
  __esModule: true,
  default: {
    $transaction: jest.fn(),
    booking: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
    },
    slot: {
      findUnique: jest.fn(),
    },
    seat: {
      findMany: jest.fn(),
      updateMany: jest.fn(),
    },
    $queryRawUnsafe: jest.fn(),
    $executeRawUnsafe: jest.fn(),
  },
}));

describe('BookingService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createBookingPessimistic', () => {
    it('should create a confirmed booking when seats are available', async () => {
      const mockData = {
        userId: 'user-1',
        slotId: 'slot-1',
        seats: ['1', '2'],
      };

      const mockSlot = { id: 'slot-1', name: 'Test Slot', totalSeats: 10 };
      const mockSeats = [
        { id: 'seat-1', seatNumber: '1', status: 'AVAILABLE' },
        { id: 'seat-2', seatNumber: '2', status: 'AVAILABLE' },
      ];

      (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
        const tx = {
          booking: {
            create: jest.fn().resolves({ id: 'booking-1', ...mockData, status: 'PENDING' }),
            update: jest.fn().resolves({ id: 'booking-1', status: 'CONFIRMED' }),
          },
          slot: {
            findUnique: jest.fn().resolves(mockSlot),
          },
          $queryRawUnsafe: jest.fn().resolves(mockSeats),
          seat: {
            updateMany: jest.fn().resolves({ count: 2 }),
          },
        };
        return callback(tx);
      });

      const result = await bookingService.createBookingPessimistic(mockData);

      expect(result.status).toBe('CONFIRMED');
      expect(result.bookingId).toBe('booking-1');
    });

    it('should fail booking when seats are not available', async () => {
      const mockData = {
        userId: 'user-1',
        slotId: 'slot-1',
        seats: ['1', '2'],
      };

      const mockSlot = { id: 'slot-1', name: 'Test Slot', totalSeats: 10 };
      const mockSeats = [
        { id: 'seat-1', seatNumber: '1', status: 'BOOKED' },
        { id: 'seat-2', seatNumber: '2', status: 'AVAILABLE' },
      ];

      (prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
        const tx = {
          booking: {
            create: jest.fn().resolves({ id: 'booking-1', ...mockData, status: 'PENDING' }),
            update: jest.fn().resolves({ id: 'booking-1', status: 'FAILED' }),
          },
          slot: {
            findUnique: jest.fn().resolves(mockSlot),
          },
          $queryRawUnsafe: jest.fn().resolves(mockSeats),
        };
        return callback(tx);
      });

      await expect(bookingService.createBookingPessimistic(mockData)).rejects.toThrow(AppError);
    });
  });

  describe('getBookingById', () => {
    it('should return booking when found', async () => {
      const mockBooking = {
        id: 'booking-1',
        userId: 'user-1',
        slotId: 'slot-1',
        status: 'CONFIRMED',
      };

      (prisma.booking.findUnique as jest.Mock).resolves(mockBooking);

      const result = await bookingService.getBookingById('booking-1');
      expect(result).toEqual(mockBooking);
    });

    it('should throw error when booking not found', async () => {
      (prisma.booking.findUnique as jest.Mock).resolves(null);

      await expect(bookingService.getBookingById('non-existent')).rejects.toThrow(AppError);
    });
  });
});

