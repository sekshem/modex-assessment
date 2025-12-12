import { Router } from 'express';
import slotController from '../controllers/slotController';
import { createSlotValidation, validate } from '../middleware/validator';

const router = Router();

// Admin routes
router.post('/admin/slots', createSlotValidation, validate(createSlotValidation), slotController.createSlot);

// Public routes
router.get('/slots', slotController.listSlots);
router.get('/slots/:id', slotController.getSlotById);

export default router;

