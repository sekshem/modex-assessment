import prisma from '../config/database';
import { CreateSlotDto, SlotDetail } from '../types';
import { AppError } from '../middleware/errorHandler';
import logger from '../config/logger';

export class SlotService {
  /**
   * Create a new slot/show
   */
  async createSlot(data: CreateSlotDto) {
    try {
      const slot = await prisma.slot.create({
        data: {
          name: data.name,
          startTime: new Date(data.startTime),
          totalSeats: data.totalSeats,
          seatLayout: data.seatLayout || null,
        },
      });

      // Create seat records if seatLayout is provided
      if (data.seatLayout && Array.isArray(data.seatLayout.seats)) {
        await this.createSeatsForSlot(slot.id, data.seatLayout);
      } else {
        // Create simple numbered seats
        await this.createSimpleSeats(slot.id, data.totalSeats);
      }

      logger.info('Slot created', { slotId: slot.id, name: slot.name });
      return slot;
    } catch (error: any) {
      logger.error('Error creating slot', error);
      throw new AppError('Failed to create slot', 500);
    }
  }

  /**
   * Create seats from seatLayout configuration
   */
  private async createSeatsForSlot(slotId: string, seatLayout: any) {
    const seats = seatLayout.seats || [];
    const seatData = seats.map((seat: any) => ({
      slotId,
      seatNumber: seat.number || seat.seatNumber || String(seat),
      status: 'AVAILABLE' as const,
    }));

    await prisma.seat.createMany({
      data: seatData,
      skipDuplicates: true,
    });
  }

  /**
   * Create simple numbered seats (1, 2, 3, ...)
   */
  private async createSimpleSeats(slotId: string, totalSeats: number) {
    const seatData = Array.from({ length: totalSeats }, (_, i) => ({
      slotId,
      seatNumber: String(i + 1),
      status: 'AVAILABLE' as const,
    }));

    await prisma.seat.createMany({
      data: seatData,
      skipDuplicates: true,
    });
  }

  /**
   * List all slots
   */
  async listSlots() {
    try {
      const slots = await prisma.slot.findMany({
        orderBy: { startTime: 'asc' },
        include: {
          _count: {
            select: {
              seats: {
                where: { status: 'AVAILABLE' },
              },
            },
          },
        },
      });

      return slots.map((slot) => ({
        id: slot.id,
        name: slot.name,
        startTime: slot.startTime,
        totalSeats: slot.totalSeats,
        availableSeats: slot._count.seats,
        seatLayout: slot.seatLayout,
      }));
    } catch (error: any) {
      logger.error('Error listing slots', error);
      throw new AppError('Failed to list slots', 500);
    }
  }

  /**
   * Get slot details with seat availability
   */
  async getSlotById(id: string): Promise<SlotDetail> {
    try {
      const slot = await prisma.slot.findUnique({
        where: { id },
        include: {
          seats: {
            orderBy: { seatNumber: 'asc' },
          },
        },
      });

      if (!slot) {
        throw new AppError('Slot not found', 404);
      }

      const availableSeats = slot.seats.filter((s) => s.status === 'AVAILABLE').length;

      return {
        id: slot.id,
        name: slot.name,
        startTime: slot.startTime,
        totalSeats: slot.totalSeats,
        availableSeats,
        seatLayout: slot.seatLayout,
        seats: slot.seats.map((s) => ({
          seatNumber: s.seatNumber,
          status: s.status,
        })),
      };
    } catch (error: any) {
      if (error instanceof AppError) throw error;
      logger.error('Error getting slot', error);
      throw new AppError('Failed to get slot', 500);
    }
  }
}

export default new SlotService();

