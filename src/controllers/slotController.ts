import { Request, Response, NextFunction } from 'express';
import slotService from '../services/slotService';
import { CreateSlotDto } from '../types';

export class SlotController {
  async createSlot(req: Request, res: Response, next: NextFunction) {
    try {
      const data: CreateSlotDto = req.body;
      const slot = await slotService.createSlot(data);
      res.status(201).json({
        success: true,
        data: slot,
      });
    } catch (error) {
      next(error);
    }
  }

  async listSlots(req: Request, res: Response, next: NextFunction) {
    try {
      const slots = await slotService.listSlots();
      res.json({
        success: true,
        data: slots,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSlotById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const slot = await slotService.getSlotById(id);
      res.json({
        success: true,
        data: slot,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new SlotController();

