import React, { useState } from 'react';
import { useSlots } from '../contexts/SlotContext';
import { AdminCreateSlotForm } from '../components/AdminCreateSlotForm';
import { SlotCard } from '../components/SlotCard';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import './AdminPage.css';

export const AdminPage: React.FC = () => {
  const { slots, loading, error, fetchSlots } = useSlots();
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleCreateSuccess = () => {
    setShowCreateForm(false);
    fetchSlots();
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Admin Dashboard</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancel' : '+ Create New Slot'}
        </button>
      </div>

      {showCreateForm && (
        <div className="admin-create-section">
          <AdminCreateSlotForm onSuccess={handleCreateSuccess} />
        </div>
      )}

      <div className="admin-slots-section">
        <h2>All Slots</h2>
        {loading && slots.length === 0 ? (
          <Loading fullScreen message="Loading slots..." />
        ) : error && slots.length === 0 ? (
          <Error message={error} onRetry={fetchSlots} />
        ) : (
          <div className="admin-slots-grid">
            {slots.map((slot) => (
              <SlotCard key={slot.id} slot={slot} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

