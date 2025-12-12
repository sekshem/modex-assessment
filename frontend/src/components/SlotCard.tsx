import React from 'react';
import { format } from 'date-fns';
import { Slot } from '../types';
import './SlotCard.css';

interface SlotCardProps {
  slot: Slot;
  onClick?: () => void;
}

export const SlotCard: React.FC<SlotCardProps> = ({ slot, onClick }) => {
  const startTime = new Date(slot.startTime);
  const availabilityPercentage = (slot.availableSeats / slot.totalSeats) * 100;

  return (
    <div className="slot-card" onClick={onClick} role="button" tabIndex={0}>
      <div className="slot-card-header">
        <h3 className="slot-card-title">{slot.name}</h3>
        <span className="slot-card-time">{format(startTime, 'MMM dd, yyyy HH:mm')}</span>
      </div>
      <div className="slot-card-body">
        <div className="slot-card-seats">
          <span className="seats-available">{slot.availableSeats}</span>
          <span className="seats-separator">/</span>
          <span className="seats-total">{slot.totalSeats}</span>
          <span className="seats-label">seats available</span>
        </div>
        <div className="slot-card-availability">
          <div className="availability-bar">
            <div
              className="availability-fill"
              style={{ width: `${availabilityPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>
      {onClick && (
        <div className="slot-card-footer">
          <button className="btn btn-primary">View Details</button>
        </div>
      )}
    </div>
  );
};

