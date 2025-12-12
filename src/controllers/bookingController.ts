import { Request, Response, NextFunction } from 'express';
import bookingService from '../services/bookingService';
import { CreateBookingDto } from '../types';

export class BookingController {
  /**
   * Create a booking using pessimistic locking (default)
   * To use optimistic locking, set query param ?strategy=optimistic
   */
  async createBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const data: CreateBookingDto = req.body;
      const strategy = req.query.strategy as string;

      let result;
      if (strategy === 'optimistic') {
        result = await bookingService.createBookingOptimistic(data);
      } else {
        result = await bookingService.createBookingPessimistic(data);
      }

      const statusCode = result.status === 'CONFIRMED' ? 201 : 200;
      res.status(statusCode).json({
        success: result.status === 'CONFIRMED',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getBookingById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const booking = await bookingService.getBookingById(id);
      res.json({
        success: true,
        data: booking,
      });
    } catch (error) {
      next(error);
    }
  }

  async listBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;
      const result = await bookingService.listBookings(limit, offset);
      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelBooking(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const booking = await bookingService.cancelBooking(id);
      res.json({
        success: true,
        data: booking,
        message: 'Booking cancelled successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new BookingController();

