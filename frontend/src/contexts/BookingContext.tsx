import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Booking, CreateBookingRequest, BookingResult, ApiError } from '../types';
import apiClient from '../config/api';

interface BookingContextType {
  bookings: Booking[];
  loading: boolean;
  error: string | null;
  createBooking: (request: CreateBookingRequest) => Promise<BookingResult | null>;
  getBooking: (id: string) => Promise<Booking | null>;
  cancelBooking: (id: string) => Promise<boolean>;
  clearError: () => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within BookingProvider');
  }
  return context;
};

interface BookingProviderProps {
  children: ReactNode;
}

export const BookingProvider: React.FC<BookingProviderProps> = ({ children }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createBooking = useCallback(async (request: CreateBookingRequest): Promise<BookingResult | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post('/bookings', request);
      if (response.data.success) {
        return response.data.data;
      } else {
        setError('Failed to create booking');
        return null;
      }
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to create booking');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getBooking = useCallback(async (id: string): Promise<Booking | null> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get(`/bookings/${id}`);
      if (response.data.success) {
        const booking = response.data.data;
        setBookings((prev) => {
          const index = prev.findIndex((b) => b.id === id);
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = booking;
            return updated;
          }
          return [...prev, booking];
        });
        return booking;
      }
      return null;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to fetch booking');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const cancelBooking = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.post(`/bookings/${id}/cancel`);
      if (response.data.success) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        return true;
      }
      return false;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to cancel booking');
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return (
    <BookingContext.Provider
      value={{
        bookings,
        loading,
        error,
        createBooking,
        getBooking,
        cancelBooking,
        clearError,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

