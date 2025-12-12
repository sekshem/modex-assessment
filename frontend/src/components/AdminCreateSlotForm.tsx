import React, { useState } from 'react';
import apiClient from '../config/api';
import { CreateSlotRequest } from '../types';
import './AdminCreateSlotForm.css';

interface AdminCreateSlotFormProps {
  onSuccess: () => void;
}

export const AdminCreateSlotForm: React.FC<AdminCreateSlotFormProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState<CreateSlotRequest>({
    name: '',
    startTime: '',
    totalSeats: 10,
    seatLayout: undefined,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await apiClient.post('/admin/slots', formData);
      if (response.data.success) {
        onSuccess();
        // Reset form
        setFormData({
          name: '',
          startTime: '',
          totalSeats: 10,
          seatLayout: undefined,
        });
      } else {
        setError('Failed to create slot');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to create slot');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'totalSeats' ? parseInt(value) || 0 : value,
    }));
  };

  // Set default start time to 1 hour from now
  React.useEffect(() => {
    const defaultTime = new Date();
    defaultTime.setHours(defaultTime.getHours() + 1);
    const isoString = defaultTime.toISOString().slice(0, 16);
    if (!formData.startTime) {
      setFormData((prev) => ({ ...prev, startTime: isoString }));
    }
  }, []);

  return (
    <form className="admin-create-slot-form" onSubmit={handleSubmit}>
      <h2>Create New Slot</h2>

      <div className="form-group">
        <label htmlFor="name">
          Name <span className="required">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
          placeholder="e.g., Concert: Rock Night"
        />
      </div>

      <div className="form-group">
        <label htmlFor="startTime">
          Start Time <span className="required">*</span>
        </label>
        <input
          type="datetime-local"
          id="startTime"
          name="startTime"
          value={formData.startTime}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="totalSeats">
          Total Seats <span className="required">*</span>
        </label>
        <input
          type="number"
          id="totalSeats"
          name="totalSeats"
          value={formData.totalSeats}
          onChange={handleChange}
          required
          min="1"
        />
      </div>

      {error && (
        <div className="form-error">
          <p>{error}</p>
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creating...' : 'Create Slot'}
        </button>
      </div>
    </form>
  );
};

