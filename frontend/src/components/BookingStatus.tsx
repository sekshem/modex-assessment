import React from 'react';
import { BookingResult } from '../types';
import './BookingStatus.css';

interface BookingStatusProps {
  booking: BookingResult;
}

export const BookingStatus: React.FC<BookingStatusProps> = ({ booking }) => {
  const getStatusConfig = () => {
    switch (booking.status) {
      case 'CONFIRMED':
        return {
          icon: '✅',
          title: 'Booking Confirmed!',
          message: 'Your booking has been confirmed successfully.',
          className: 'status-confirmed',
        };
      case 'PENDING':
        return {
          icon: '⏳',
          title: 'Booking Pending',
          message: 'Your booking is being processed. Please wait...',
          className: 'status-pending',
        };
      case 'FAILED':
        return {
          icon: '❌',
          title: 'Booking Failed',
          message: booking.failureReason || 'Your booking could not be completed.',
          className: 'status-failed',
        };
      default:
        return {
          icon: 'ℹ️',
          title: 'Unknown Status',
          message: 'Please check your booking status.',
          className: 'status-unknown',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`booking-status ${config.className}`}>
      <div className="booking-status-icon">{config.icon}</div>
      <h3 className="booking-status-title">{config.title}</h3>
      <p className="booking-status-message">{config.message}</p>
      {booking.bookingId && (
        <div className="booking-status-id">
          <strong>Booking ID:</strong> {booking.bookingId}
        </div>
      )}
      {booking.status === 'CONFIRMED' && (
        <div className="booking-status-success">
          <p>You will receive a confirmation email shortly.</p>
        </div>
      )}
      {booking.status === 'FAILED' && (
        <div className="booking-status-help">
          <p>Please try again or contact support if the problem persists.</p>
        </div>
      )}
    </div>
  );
};

