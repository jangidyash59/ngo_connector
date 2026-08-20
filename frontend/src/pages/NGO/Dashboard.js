import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ngoAPI } from '../../services/api';
import './Dashboard.css';

const NGODashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await ngoAPI.getDashboard();
        setData(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div className="spinner" style={{ marginTop: '2rem' }}></div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const { metrics, urgencyBreakdown } = data;

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>NGO Dashboard</h1>
        <Link to="/ngo/needs/create" className="btn btn-primary">
          + Create New Need
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">📋</div>
          <div className="metric-content">
            <div className="metric-label">Total Needs</div>
            <div className="metric-value">{metrics.totalNeeds}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🔓</div>
          <div className="metric-content">
            <div className="metric-label">Open Needs</div>
            <div className="metric-value">{metrics.openNeeds}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">⏳</div>
          <div className="metric-content">
            <div className="metric-label">In Progress</div>
            <div className="metric-value">{metrics.inProgressNeeds}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">✅</div>
          <div className="metric-content">
            <div className="metric-label">Fulfilled</div>
            <div className="metric-value">{metrics.fulfilledNeeds}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <div className="metric-label">Active Volunteers</div>
            <div className="metric-value">{metrics.activeVolunteers}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">🔔</div>
          <div className="metric-content">
            <div className="metric-label">Unread Notifications</div>
            <div className="metric-value">{metrics.unreadNotifications}</div>
          </div>
        </div>
      </div>

      {/* Urgency Breakdown */}
      <div className="dashboard-section">
        <h2>Needs by Urgency</h2>
        <div className="urgency-breakdown">
          <div className="urgency-item">
            <div className="urgency-label">
              <span className="urgency-badge urgency-low">Low</span>
              {urgencyBreakdown.low} needs
            </div>
            <div className="urgency-bar">
              <div
                className="urgency-fill urgency-fill-low"
                style={{
                  width: `${
                    (urgencyBreakdown.low / Math.max(metrics.totalNeeds, 1)) * 100
                  }%`
                }}
              ></div>
            </div>
          </div>

          <div className="urgency-item">
            <div className="urgency-label">
              <span className="urgency-badge urgency-medium">Medium</span>
              {urgencyBreakdown.medium} needs
            </div>
            <div className="urgency-bar">
              <div
                className="urgency-fill urgency-fill-medium"
                style={{
                  width: `${
                    (urgencyBreakdown.medium / Math.max(metrics.totalNeeds, 1)) * 100
                  }%`
                }}
              ></div>
            </div>
          </div>

          <div className="urgency-item">
            <div className="urgency-label">
              <span className="urgency-badge urgency-high">High</span>
              {urgencyBreakdown.high} needs
            </div>
            <div className="urgency-bar">
              <div
                className="urgency-fill urgency-fill-high"
                style={{
                  width: `${
                    (urgencyBreakdown.high / Math.max(metrics.totalNeeds, 1)) * 100
                  }%`
                }}
              ></div>
            </div>
          </div>

          <div className="urgency-item">
            <div className="urgency-label">
              <span className="urgency-badge urgency-critical">Critical</span>
              {urgencyBreakdown.critical} needs
            </div>
            <div className="urgency-bar">
              <div
                className="urgency-fill urgency-fill-critical"
                style={{
                  width: `${
                    (urgencyBreakdown.critical / Math.max(metrics.totalNeeds, 1)) * 100
                  }%`
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <Link to="/ngo/needs" className="action-card">
            <div className="action-icon">📊</div>
            <div className="action-title">View All Needs</div>
            <div className="action-description">Manage your posted needs</div>
          </Link>

          <Link to="/ngo/assignments" className="action-card">
            <div className="action-icon">🤝</div>
            <div className="action-title">Manage Assignments</div>
            <div className="action-description">Track volunteer assignments</div>
          </Link>

          <Link to="/ngo/analytics" className="action-card">
            <div className="action-icon">📈</div>
            <div className="action-title">View Analytics</div>
            <div className="action-description">See performance metrics</div>
          </Link>

          <Link to="/ngo/needs/create" className="action-card">
            <div className="action-icon">➕</div>
            <div className="action-title">Create New Need</div>
            <div className="action-description">Post a new volunteer need</div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;
