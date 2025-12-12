import { BookingStatus, SeatStatus } from '@prisma/client';

export interface CreateSlotDto {
  name: string;
  startTime: string; // ISO string
  totalSeats: number;
  seatLayout?: any;
}

export interface CreateBookingDto {
  userId: string;
  slotId: string;
  seats: string[] | number; // Array of seat numbers or count
}

export interface BookingResult {
  bookingId: string;
  status: BookingStatus;
  message: string;
  failureReason?: string;
}

export interface SeatAvailability {
  seatNumber: string;
  status: SeatStatus;
}

export interface SlotDetail {
  id: string;
  name: string;
  startTime: Date;
  totalSeats: number;
  availableSeats: number;
  seatLayout?: any;
  seats?: SeatAvailability[];
}

