export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Slot {
  id: string;
  name: string;
  startTime: string;
  totalSeats: number;
  availableSeats: number;
  seatLayout?: SeatLayout;
}

export interface SeatLayout {
  rows?: number;
  cols?: number;
  seats?: Array<{
    number: string;
    row?: number;
    col?: number;
  }>;
}

export interface Seat {
  seatNumber: string;
  status: 'AVAILABLE' | 'RESERVED' | 'BOOKED';
}

export interface SlotDetail extends Slot {
  seats?: Seat[];
}

export interface Booking {
  id: string;
  userId: string;
  slotId: string;
  seats: string[];
  status: 'PENDING' | 'CONFIRMED' | 'FAILED' | 'CANCELLED';
  createdAt: string;
  expiresAt?: string;
  failureReason?: string;
  user?: User;
  slot?: Slot;
}

export interface CreateSlotRequest {
  name: string;
  startTime: string;
  totalSeats: number;
  seatLayout?: SeatLayout;
}

export interface CreateBookingRequest {
  userId: string;
  slotId: string;
  seats: string[] | number;
}

export interface BookingResult {
  bookingId: string;
  status: 'PENDING' | 'CONFIRMED' | 'FAILED';
  message: string;
  failureReason?: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  data?: any;
}

