import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Layout.css';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, login, logout, isAuthenticated } = useAuth();
  const location = useLocation();

  const handleLogin = () => {
    // Mock login - in production, this would show a login form
    const email = prompt('Enter your email:') || 'user@example.com';
    const name = prompt('Enter your name:') || 'John Doe';
    login(email, name);
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar-container">
          <Link to="/" className="navbar-brand">
            🎫 Ticket Booking
          </Link>
          <div className="navbar-links">
            <Link
              to="/"
              className={location.pathname === '/' ? 'active' : ''}
            >
              Shows
            </Link>
            <Link
              to="/admin"
              className={location.pathname === '/admin' ? 'active' : ''}
            >
              Admin
            </Link>
            {isAuthenticated ? (
              <div className="navbar-user">
                <span>{user?.name}</span>
                <button className="btn btn-secondary btn-small" onClick={logout}>
                  Logout
                </button>
              </div>
            ) : (
              <button className="btn btn-primary btn-small" onClick={handleLogin}>
                Login
              </button>
            )}
          </div>
        </div>
      </nav>
      <main className="main-content">{children}</main>
      <footer className="footer">
        <p>&copy; 2024 Ticket Booking System. All rights reserved.</p>
      </footer>
    </div>
  );
};

