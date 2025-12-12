import React from 'react';
import './Error.css';

interface ErrorProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export const Error: React.FC<ErrorProps> = ({ message, onRetry, onDismiss }) => {
  return (
    <div className="error-container">
      <div className="error-content">
        <span className="error-icon">⚠️</span>
        <p className="error-message">{message}</p>
        <div className="error-actions">
          {onRetry && (
            <button onClick={onRetry} className="btn btn-primary">
              Retry
            </button>
          )}
          {onDismiss && (
            <button onClick={onDismiss} className="btn btn-secondary">
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

