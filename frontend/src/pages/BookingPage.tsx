import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSlots } from '../contexts/SlotContext';
import { useBookings } from '../contexts/BookingContext';
import { SlotDetail, BookingResult } from '../types';
import { SeatGrid } from '../components/SeatGrid';
import { BookingForm } from '../components/BookingForm';
import { BookingStatus } from '../components/BookingStatus';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import { useLiveUpdates } from '../hooks/useLiveUpdates';
import { format } from 'date-fns';
import './BookingPage.css';

const POLLING_INTERVAL = parseInt(import.meta.env.VITE_POLLING_INTERVAL || '5000');
const ENABLE_LIVE_UPDATES = import.meta.env.VITE_ENABLE_LIVE_UPDATES === 'true';

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getSlotDetail, refreshSlot, loading: slotsLoading, error: slotsError } = useSlots();
  const { createBooking } = useBookings();

  const [slot, setSlot] = useState<SlotDetail | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liveUpdatesEnabled, setLiveUpdatesEnabled] = useState(ENABLE_LIVE_UPDATES);

  const loadSlot = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);
    try {
      const slotData = await getSlotDetail(id);
      if (slotData) {
        setSlot(slotData);
      } else {
        setError('Slot not found');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load slot details');
    } finally {
      setLoading(false);
    }
  }, [id, getSlotDetail]);

  // Load slot on mount
  useEffect(() => {
    loadSlot();
  }, [loadSlot]);

  // Live updates using custom hook
  const { isUpdating } = useLiveUpdates({
    enabled: liveUpdatesEnabled && !!id && !bookingResult,
    interval: POLLING_INTERVAL,
    onUpdate: async () => {
      if (!id) return;
      await refreshSlot(id);
      const updatedSlot = await getSlotDetail(id);
      if (updatedSlot) {
        setSlot(updatedSlot);
      }
    },
  });

  // Clean up selected seats when navigating away
  useEffect(() => {
    return () => {
      setSelectedSeats([]);
    };
  }, []);

  const handleSeatClick = (seatNumber: string) => {
    setSelectedSeats((prev) => {
      if (prev.includes(seatNumber)) {
        return prev.filter((s) => s !== seatNumber);
      } else {
        return [...prev, seatNumber];
      }
    });
  };

  const handleBookingSuccess = (bookingId: string) => {
    // Reload slot to get updated seat availability
    loadSlot();
    setSelectedSeats([]);

    // Fetch booking result
    // In a real app, we'd fetch the full booking details
    setBookingResult({
      bookingId,
      status: 'CONFIRMED',
      message: 'Booking confirmed successfully',
    });
  };

  if (loading && !slot) {
    return <Loading fullScreen message="Loading slot details..." />;
  }

  if (error && !slot) {
    return <Error message={error} onRetry={loadSlot} />;
  }

  if (!slot) {
    return <Error message="Slot not found" onRetry={() => navigate('/')} />;
  }

  const startTime = new Date(slot.startTime);

  return (
    <div className="booking-page">
      <button className="btn btn-secondary back-button" onClick={() => navigate('/')}>
        ← Back to Shows
      </button>

      <div className="booking-page-header">
        <h1>{slot.name}</h1>
        <p className="booking-page-time">{format(startTime, 'EEEE, MMMM dd, yyyy • HH:mm')}</p>
      </div>

      {bookingResult ? (
        <div className="booking-page-result">
          <BookingStatus booking={bookingResult} />
          <div className="booking-page-actions">
            <button className="btn btn-primary" onClick={() => navigate('/')}>
              View More Shows
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setBookingResult(null);
                loadSlot();
              }}
            >
              Book More Seats
            </button>
          </div>
        </div>
      ) : (
        <div className="booking-page-content">
          <div className="booking-page-info">
            <div className="slot-info-card">
              <h3>Slot Information</h3>
              <div className="slot-info-item">
                <strong>Total Seats:</strong> {slot.totalSeats}
              </div>
              <div className="slot-info-item">
                <strong>Available Seats:</strong> {slot.availableSeats}
              </div>
              <div className="slot-info-item">
                <strong>Start Time:</strong> {format(startTime, 'PPpp')}
              </div>
            </div>

            <div className="live-updates-toggle">
              <label>
                <input
                  type="checkbox"
                  checked={liveUpdatesEnabled}
                  onChange={(e) => setLiveUpdatesEnabled(e.target.checked)}
                  aria-label="Enable live seat availability updates"
                />
                <span>Enable live seat availability updates</span>
                {isUpdating && <span className="live-updates-indicator" aria-label="Updating">⟳</span>}
              </label>
              <p className="live-updates-hint">
                {liveUpdatesEnabled 
                  ? `Updates every ${POLLING_INTERVAL / 1000} seconds (${isUpdating ? 'updating...' : 'idle'})`
                  : 'Live updates disabled'}
              </p>
            </div>
          </div>

          <div className="booking-page-main">
            <div className="seat-selection-section">
              <h2>Select Seats</h2>
              {slot.seats && slot.seats.length > 0 ? (
                <SeatGrid
                  seats={slot.seats}
                  selectedSeats={selectedSeats}
                  onSeatClick={handleSeatClick}
                  seatLayout={slot.seatLayout}
                />
              ) : (
                <p>No seat information available</p>
              )}
            </div>

            <div className="booking-form-section">
              <BookingForm
                slot={slot}
                selectedSeats={selectedSeats}
                onBookingSuccess={handleBookingSuccess}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

