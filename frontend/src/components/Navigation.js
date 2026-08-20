import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationCenter from './NotificationCenter';
import './Navigation.css';

const Navigation = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return null;
  }

  const isNGO = user.role === 'ngo';
  const isVolunteer = user.role === 'volunteer';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          🌐 NGO Connect
        </Link>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

        <div className={`navbar-menu ${menuOpen ? 'active' : ''}`}>
          <div className="navbar-links">
            {isNGO && (
              <>
                <Link to="/ngo/dashboard" className="nav-link">
                  Dashboard
                </Link>
                <Link to="/ngo/needs" className="nav-link">
                  Manage Needs
                </Link>
                <Link to="/ngo/assignments" className="nav-link">
                  Assignments
                </Link>
                <Link to="/ngo/analytics" className="nav-link">
                  Analytics
                </Link>
              </>
            )}

            {isVolunteer && (
              <>
                <Link to="/volunteer/needs" className="nav-link">
                  Browse Needs
                </Link>
                <Link to="/volunteer/tasks" className="nav-link">
                  My Tasks
                </Link>
                <Link to="/volunteer/profile" className="nav-link">
                  Profile
                </Link>
              </>
            )}
          </div>

          <div className="navbar-user">
            <NotificationCenter />
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role">{user.role}</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
