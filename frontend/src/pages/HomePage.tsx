import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSlots } from '../contexts/SlotContext';
import { SlotCard } from '../components/SlotCard';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import './HomePage.css';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { slots, loading, error, fetchSlots } = useSlots();

  const handleSlotClick = (slotId: string) => {
    navigate(`/booking/${slotId}`);
  };

  if (loading && slots.length === 0) {
    return <Loading fullScreen message="Loading available slots..." />;
  }

  if (error && slots.length === 0) {
    return <Error message={error} onRetry={fetchSlots} />;
  }

  return (
    <div className="home-page">
      <div className="home-page-header">
        <h1>Available Shows & Slots</h1>
        <p>Select a show to view details and book seats</p>
      </div>

      {error && (
        <div className="home-page-error">
          <Error message={error} onRetry={fetchSlots} onDismiss={() => {}} />
        </div>
      )}

      {slots.length === 0 && !loading ? (
        <div className="home-page-empty">
          <p>No slots available at the moment.</p>
        </div>
      ) : (
        <div className="slots-grid">
          {slots.map((slot) => (
            <SlotCard
              key={slot.id}
              slot={slot}
              onClick={() => handleSlotClick(slot.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

