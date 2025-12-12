import React, { useMemo, useRef, useEffect } from 'react';
import { Seat } from '../types';
import './SeatGrid.css';

interface SeatGridProps {
  seats: Seat[];
  selectedSeats: string[];
  onSeatClick: (seatNumber: string) => void;
  seatLayout?: {
    rows?: number;
    cols?: number;
  };
}

export const SeatGrid: React.FC<SeatGridProps> = ({
  seats,
  selectedSeats,
  onSeatClick,
  seatLayout,
}) => {
  // Organize seats into a grid structure
  const gridData = useMemo(() => {
    if (!seats || seats.length === 0) return [];

    // If seatLayout is provided, use it
    if (seatLayout?.rows && seatLayout?.cols) {
      const grid: (Seat | null)[][] = [];
      for (let row = 0; row < seatLayout.rows; row++) {
        grid[row] = [];
        for (let col = 0; col < seatLayout.cols; col++) {
          grid[row][col] = null;
        }
      }

      seats.forEach((seat) => {
        // Try to infer row/col from seat number or use sequential
        const seatNum = parseInt(seat.seatNumber);
        if (!isNaN(seatNum)) {
          const row = Math.floor((seatNum - 1) / seatLayout.cols!);
          const col = (seatNum - 1) % seatLayout.cols!;
          if (row < seatLayout.rows! && col < seatLayout.cols!) {
            grid[row][col] = seat;
          }
        }
      });

      return grid;
    }

    // Default: organize into rows of 10
    const cols = 10;
    const rows = Math.ceil(seats.length / cols);
    const grid: (Seat | null)[][] = [];

    for (let row = 0; row < rows; row++) {
      grid[row] = [];
      for (let col = 0; col < cols; col++) {
        const index = row * cols + col;
        grid[row][col] = index < seats.length ? seats[index] : null;
      }
    }

    return grid;
  }, [seats, seatLayout]);

  const getSeatStatus = (seat: Seat | null): string => {
    if (!seat) return 'empty';
    if (selectedSeats.includes(seat.seatNumber)) return 'selected';
    return seat.status.toLowerCase();
  };

  const canSelectSeat = (seat: Seat | null): boolean => {
    if (!seat) return false;
    return seat.status === 'AVAILABLE';
  };

  const handleSeatClick = (seat: Seat | null) => {
    if (seat && canSelectSeat(seat)) {
      onSeatClick(seat.seatNumber);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, seat: Seat | null) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSeatClick(seat);
    }
  };

  return (
    <div className="seat-grid-container">
      <div className="seat-grid-legend">
        <div className="legend-item">
          <div className="legend-seat available"></div>
          <span>Available</span>
        </div>
        <div className="legend-item">
          <div className="legend-seat selected"></div>
          <span>Selected</span>
        </div>
        <div className="legend-item">
          <div className="legend-seat reserved"></div>
          <span>Reserved</span>
        </div>
        <div className="legend-item">
          <div className="legend-seat booked"></div>
          <span>Booked</span>
        </div>
      </div>
      <div className="seat-grid">
        {gridData.map((row, rowIndex) => (
          <div key={rowIndex} className="seat-row">
            {row.map((seat, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`seat ${getSeatStatus(seat)} ${
                  seat && canSelectSeat(seat) ? 'clickable' : ''
                }`}
                onClick={() => handleSeatClick(seat)}
                onKeyDown={(e) => handleKeyDown(e, seat)}
                role={seat ? 'button' : 'presentation'}
                tabIndex={seat && canSelectSeat(seat) ? 0 : -1}
                aria-label={seat ? `Seat ${seat.seatNumber}, ${seat.status.toLowerCase()}` : ''}
                aria-pressed={seat && selectedSeats.includes(seat.seatNumber)}
                aria-disabled={seat && !canSelectSeat(seat)}
                title={seat ? `Seat ${seat.seatNumber} - ${seat.status}` : ''}
              >
                {seat ? seat.seatNumber : ''}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

