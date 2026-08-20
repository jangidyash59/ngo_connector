import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const Home = () => {
  const { user, isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return (
      <div className="container">
        <h1>Welcome to NGO Connect! 🌐</h1>
        <p>AI-Powered Volunteer Matching Platform</p>
        
        {user.role === 'ngo' && (
          <div style={{ marginTop: '2rem' }}>
            <h2>NGO Portal</h2>
            <p>Manage your volunteer needs and track assignments.</p>
            <Link to="/ngo/dashboard" className="btn btn-primary">
              Go to Dashboard
            </Link>
          </div>
        )}

        {user.role === 'volunteer' && (
          <div style={{ marginTop: '2rem' }}>
            <h2>Volunteer Portal</h2>
            <p>Browse available opportunities and track your tasks.</p>
            <Link to="/volunteer/needs" className="btn btn-primary">
              Browse Needs
            </Link>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container">
      <div style={{ textAlign: 'center', marginTop: '3rem' }}>
        <h1>🌐 NGO Connect</h1>
        <h2>AI-Powered Volunteer Matching Platform</h2>
        <p style={{ fontSize: '1.1rem', color: '#7f8c8d', marginTop: '1rem' }}>
          Bridging the gap between NGOs and volunteers using intelligent matching,
          real-time coordination, and location-based services.
        </p>

        <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/login" className="btn btn-primary">
            Login
          </Link>
          <Link to="/register" className="btn btn-secondary">
            Register
          </Link>
        </div>

        <div style={{ marginTop: '3rem', textAlign: 'left', maxWidth: '600px', margin: '3rem auto 0' }}>
          <h3>Key Features:</h3>
          <ul style={{ lineHeight: '1.8' }}>
            <li>✨ AI-powered volunteer matching</li>
            <li>📍 Location-aware coordination</li>
            <li>📊 Real-time task management</li>
            <li>🔔 Instant notifications</li>
            <li>📈 Analytics and reporting</li>
            <li>🗺️ Interactive mapping</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Home;
