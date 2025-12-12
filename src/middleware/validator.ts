import { body, validationResult, ValidationChain } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';

export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    throw new AppError(
      `Validation failed: ${errors.array().map((e) => e.msg).join(', ')}`,
      400
    );
  };
};

export const createSlotValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('startTime').isISO8601().withMessage('startTime must be a valid ISO 8601 date'),
  body('totalSeats')
    .isInt({ min: 1 })
    .withMessage('totalSeats must be a positive integer'),
  body('seatLayout').optional().isObject().withMessage('seatLayout must be an object'),
];

export const createBookingValidation = [
  body('userId').isUUID().withMessage('userId must be a valid UUID'),
  body('slotId').isUUID().withMessage('slotId must be a valid UUID'),
  body('seats')
    .custom((value) => {
      if (Array.isArray(value)) {
        return value.length > 0 && value.every((s) => typeof s === 'string' || typeof s === 'number');
      }
      if (typeof value === 'number') {
        return value > 0;
      }
      return false;
    })
    .withMessage('seats must be a non-empty array of seat numbers or a positive number'),
];

