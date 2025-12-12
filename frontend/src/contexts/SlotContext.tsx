import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Slot, SlotDetail, ApiError } from '../types';
import apiClient from '../config/api';

interface SlotContextType {
  slots: Slot[];
  loading: boolean;
  error: string | null;
  fetchSlots: () => Promise<void>;
  getSlotDetail: (id: string) => Promise<SlotDetail | null>;
  refreshSlot: (id: string) => Promise<void>;
  clearError: () => void;
}

const SlotContext = createContext<SlotContextType | undefined>(undefined);

export const useSlots = () => {
  const context = useContext(SlotContext);
  if (!context) {
    throw new Error('useSlots must be used within SlotProvider');
  }
  return context;
};

interface SlotProviderProps {
  children: ReactNode;
}

export const SlotProvider: React.FC<SlotProviderProps> = ({ children }) => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/slots');
      if (response.data.success) {
        setSlots(response.data.data);
      } else {
        setError('Failed to fetch slots');
      }
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to fetch slots');
    } finally {
      setLoading(false);
    }
  }, []);

  const getSlotDetail = useCallback(async (id: string): Promise<SlotDetail | null> => {
    try {
      const response = await apiClient.get(`/slots/${id}`);
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to fetch slot details');
      return null;
    }
  }, []);

  const refreshSlot = useCallback(async (id: string) => {
    try {
      const response = await apiClient.get(`/slots/${id}`);
      if (response.data.success) {
        setSlots((prev) => {
          const index = prev.findIndex((s) => s.id === id);
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = response.data.data;
            return updated;
          }
          return prev;
        });
      }
    } catch (err) {
      console.error('Failed to refresh slot', err);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Fetch slots on mount
  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  return (
    <SlotContext.Provider
      value={{
        slots,
        loading,
        error,
        fetchSlots,
        getSlotDetail,
        refreshSlot,
        clearError,
      }}
    >
      {children}
    </SlotContext.Provider>
  );
};

