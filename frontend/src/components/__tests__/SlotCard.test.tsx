import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SlotCard } from '../SlotCard';
import { Slot } from '../../types';

const mockSlot: Slot = {
  id: '1',
  name: 'Test Show',
  startTime: '2024-12-25T20:00:00Z',
  totalSeats: 100,
  availableSeats: 50,
};

describe('SlotCard', () => {
  it('renders slot information correctly', () => {
    render(<SlotCard slot={mockSlot} />);
    
    expect(screen.getByText('Test Show')).toBeInTheDocument();
    expect(screen.getByText(/50/)).toBeInTheDocument();
    expect(screen.getByText(/100/)).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const handleClick = vi.fn();
    render(<SlotCard slot={mockSlot} onClick={handleClick} />);
    
    const card = screen.getByRole('button');
    card.click();
    
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});

