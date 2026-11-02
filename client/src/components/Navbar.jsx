import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CheckSquare, LogOut, User, Wifi, WifiOff } from 'lucide-react';
import api from '../services/api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const [serverOnline, setServerOnline] = useState(true);

  // Periodic health check
  useEffect(() => {
    let isMounted = true;
    const check = async () => {
      try {
        await api.checkHealth();
        if (isMounted) setServerOnline(true);
      } catch {
        if (isMounted) setServerOnline(false);
      }
    };

    check();
    const interval = setInterval(check, 30000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    logout();
    addToast('You have been logged out safely.', 'info');
  };

  return (
    <header className="navbar-container">
      <div className="navbar-content">
        <div className="brand-logo">
          <div className="logo-icon-box">
            <CheckSquare size={22} className="logo-icon" />
          </div>
          <div>
            <span className="brand-title">TaskFlow</span>
            <span className="brand-badge">Full-Stack</span>
          </div>
        </div>

        <div className="navbar-actions">
          <div
            className={`health-pill ${serverOnline ? 'health-online' : 'health-offline'}`}
            title={serverOnline ? 'Backend API connected' : 'Backend API unreachable'}
          >
            {serverOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
            <span>{serverOnline ? 'API Online' : 'API Offline'}</span>
          </div>

          {user && (
            <div className="user-profile-badge">
              <div className="user-avatar">
                <User size={15} />
              </div>
              <span className="user-name">{user.name}</span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="btn-logout"
            title="Log out of account"
          >
            <LogOut size={16} />
            <span className="btn-logout-text">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
