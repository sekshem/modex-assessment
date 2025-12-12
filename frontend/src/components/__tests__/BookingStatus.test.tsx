import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BookingStatus } from '../BookingStatus';
import { BookingResult } from '../../types';

describe('BookingStatus', () => {
  it('displays confirmed status correctly', () => {
    const booking: BookingResult = {
      bookingId: '123',
      status: 'CONFIRMED',
      message: 'Booking confirmed',
    };

    render(<BookingStatus booking={booking} />);
    
    expect(screen.getByText('Booking Confirmed!')).toBeInTheDocument();
    expect(screen.getByText(/123/)).toBeInTheDocument();
  });

  it('displays failed status with reason', () => {
    const booking: BookingResult = {
      bookingId: '456',
      status: 'FAILED',
      message: 'Booking failed',
      failureReason: 'Seats already booked',
    };

    render(<BookingStatus booking={booking} />);
    
    expect(screen.getByText('Booking Failed')).toBeInTheDocument();
    expect(screen.getByText('Seats already booked')).toBeInTheDocument();
  });
});

