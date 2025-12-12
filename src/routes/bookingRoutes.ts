import { Router } from 'express';
import bookingController from '../controllers/bookingController';
import { createBookingValidation, validate } from '../middleware/validator';

const router = Router();

// Public routes
router.post('/bookings', createBookingValidation, validate(createBookingValidation), bookingController.createBooking);
router.get('/bookings/:id', bookingController.getBookingById);
router.post('/bookings/:id/cancel', bookingController.cancelBooking);

// Admin routes
router.get('/admin/bookings', bookingController.listBookings);

export default router;

