import React from 'react';
import './Loading.css';

interface LoadingProps {
  message?: string;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({ message = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="loading-fullscreen">
        <div className="loading-spinner"></div>
        <p>{message}</p>
      </div>
    );
  }

  return (
    <div className="loading-inline">
      <div className="loading-spinner-small"></div>
      <span>{message}</span>
    </div>
  );
};

