import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useBookings } from '../contexts/BookingContext';
import { SlotDetail } from '../types';
import './BookingForm.css';

interface BookingFormProps {
  slot: SlotDetail;
  selectedSeats: string[];
  onBookingSuccess: (bookingId: string) => void;
}

export const BookingForm: React.FC<BookingFormProps> = ({
  slot,
  selectedSeats,
  onBookingSuccess,
}) => {
  const { user } = useAuth();
  const { createBooking, loading, error } = useBookings();
  const [bookingMode, setBookingMode] = useState<'seats' | 'count'>('seats');
  const [seatCount, setSeatCount] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      alert('Please log in to make a booking');
      return;
    }

    let bookingRequest;
    if (bookingMode === 'seats' && selectedSeats.length > 0) {
      bookingRequest = {
        userId: user.id,
        slotId: slot.id,
        seats: selectedSeats,
      };
    } else if (bookingMode === 'count' && seatCount > 0) {
      bookingRequest = {
        userId: user.id,
        slotId: slot.id,
        seats: seatCount,
      };
    } else {
      alert('Please select seats or enter a seat count');
      return;
    }

    const result = await createBooking(bookingRequest);
    if (result && result.status === 'CONFIRMED') {
      onBookingSuccess(result.bookingId);
    }
  };

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <div className="booking-form-header">
        <h3>Book Seats</h3>
        {!user && (
          <p className="booking-form-warning">
            Please log in to make a booking
          </p>
        )}
      </div>

      <div className="booking-form-mode">
        <label>
          <input
            type="radio"
            value="seats"
            checked={bookingMode === 'seats'}
            onChange={(e) => setBookingMode(e.target.value as 'seats')}
          />
          Select specific seats
        </label>
        <label>
          <input
            type="radio"
            value="count"
            checked={bookingMode === 'count'}
            onChange={(e) => setBookingMode(e.target.value as 'count')}
          />
          Book by count
        </label>
      </div>

      {bookingMode === 'seats' && (
        <div className="booking-form-selection">
          <p>
            Selected: <strong>{selectedSeats.length}</strong> seat(s)
          </p>
          {selectedSeats.length > 0 && (
            <div className="selected-seats-list">
              {selectedSeats.map((seat) => (
                <span key={seat} className="selected-seat-tag">
                  {seat}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {bookingMode === 'count' && (
        <div className="booking-form-count">
          <label>
            Number of seats:
            <input
              type="number"
              min="1"
              max={slot.availableSeats}
              value={seatCount}
              onChange={(e) => setSeatCount(parseInt(e.target.value) || 1)}
              required
            />
          </label>
          <p className="booking-form-hint">
            Maximum {slot.availableSeats} seats available
          </p>
        </div>
      )}

      {error && (
        <div className="booking-form-error">
          <p>{error}</p>
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-large"
        disabled={loading || !user || (bookingMode === 'seats' && selectedSeats.length === 0)}
      >
        {loading ? 'Processing...' : 'Confirm Booking'}
      </button>
    </form>
  );
};

