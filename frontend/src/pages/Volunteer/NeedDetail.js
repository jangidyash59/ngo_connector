import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { volunteerAPI } from '../../services/api';
import './NeedDetail.css';

const VolunteerNeedDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [need, setNeed] = useState(null);
  const [matchScore, setMatchScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchNeedDetail = async () => {
      try {
        setLoading(true);
        const response = await volunteerAPI.getNeedDetail(id);
        setNeed(response.data.data.need);
        setMatchScore(response.data.data.matchPercentage || response.data.data.matchScore || 0);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load need details');
      } finally {
        setLoading(false);
      }
    };
    fetchNeedDetail();
  }, [id]);

  const handleApply = async () => {
    try {
      setApplyLoading(true);
      setError('');
      await volunteerAPI.applyToNeed(id);
      setSuccess('Successfully applied! The NGO will review your application.');
      // Refresh to update button state
      const response = await volunteerAPI.getNeedDetail(id);
      setNeed(response.data.data.need);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplyLoading(false);
    }
  };

  const getUrgencyColor = (urgency) => {
    const colors = {
      Low: '#27ae60',
      Medium: '#f39c12',
      High: '#e67e22',
      Critical: '#e74c3c',
      Immediate: '#c0392b'
    };
    return colors[urgency] || '#3498db';
  };

  const getMatchColor = (score) => {
    if (score >= 80) return '#27ae60';
    if (score >= 60) return '#f39c12';
    if (score >= 40) return '#e67e22';
    return '#e74c3c';
  };

  const getStatusColor = (status) => {
    const colors = {
      Open: '#27ae60',
      'In-Progress': '#f39c12',
      Fulfilled: '#3498db',
      Closed: '#95a5a6'
    };
    return colors[status] || '#3498db';
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error && !need) {
    return (
      <div className="need-detail-page">
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/volunteer/needs')}>
          ← Back to Opportunities
        </button>
      </div>
    );
  }

  if (!need) return null;

  return (
    <div className="need-detail-page">
      {/* Header */}
      <div className="detail-page-header">
        <button className="btn btn-secondary back-btn" onClick={() => navigate('/volunteer/needs')}>
          ← Back
        </button>
        <div className="header-badges">
          <span className="urgency-pill" style={{ backgroundColor: getUrgencyColor(need.urgency) }}>
            {need.urgency}
          </span>
          <span className="category-pill">{need.category}</span>
          <span className="status-pill" style={{ color: getStatusColor(need.status), borderColor: getStatusColor(need.status) }}>
            {need.status}
          </span>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="detail-layout">
        {/* Left column — main info */}
        <div className="detail-main">
          <div className="detail-card">
            <h1 className="need-title">{need.title}</h1>

            <div className="meta-row">
              <span>🏢 {need.createdBy?.organizationName || need.createdBy?.name || 'Organization'}</span>
              <span>📍 {need.location?.city || need.location?.address}</span>
              <span>📅 Deadline: {new Date(need.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>

            <div className="section-divider" />

            <h2 className="section-title">Description</h2>
            <p className="need-description">{need.description}</p>

            {need.requirements && (
              <>
                <h2 className="section-title">Requirements</h2>
                <p className="need-description">{need.requirements}</p>
              </>
            )}

            {need.benefits && (
              <>
                <h2 className="section-title">Benefits / What You Get</h2>
                <p className="need-description">{need.benefits}</p>
              </>
            )}

            {need.requiredSkills && need.requiredSkills.length > 0 && (
              <>
                <h2 className="section-title">Required Skills</h2>
                <div className="skills-row">
                  {need.requiredSkills.map((skill, i) => (
                    <span key={i} className="skill-chip">{skill}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Location card */}
          <div className="detail-card">
            <h2 className="section-title">📍 Location</h2>
            <p style={{ color: '#34495e', marginBottom: '0.5rem' }}>{need.location?.address}</p>
            {need.location?.city && (
              <p style={{ color: '#7f8c8d', fontSize: '0.95rem' }}>
                {[need.location.city, need.location.state, need.location.country].filter(Boolean).join(', ')}
              </p>
            )}
          </div>

          {/* Coordinator card */}
          {(need.coordinatorName || need.coordinatorContact?.email || need.coordinatorContact?.phone) && (
            <div className="detail-card">
              <h2 className="section-title">👤 Contact Person</h2>
              <div className="coordinator-info">
                {need.coordinatorName && (
                  <div className="coord-item">
                    <span className="coord-label">Name</span>
                    <span>{need.coordinatorName}</span>
                  </div>
                )}
                {need.coordinatorContact?.email && (
                  <div className="coord-item">
                    <span className="coord-label">Email</span>
                    <a href={`mailto:${need.coordinatorContact.email}`}>{need.coordinatorContact.email}</a>
                  </div>
                )}
                {need.coordinatorContact?.phone && (
                  <div className="coord-item">
                    <span className="coord-label">Phone</span>
                    <a href={`tel:${need.coordinatorContact.phone}`}>{need.coordinatorContact.phone}</a>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right column — apply sidebar */}
        <div className="detail-sidebar">
          {/* Match score */}
          <div className="detail-card match-card">
            <div className="match-circle" style={{ borderColor: getMatchColor(matchScore) }}>
              <span className="match-number" style={{ color: getMatchColor(matchScore) }}>
                {matchScore}%
              </span>
              <span className="match-label">Match</span>
            </div>
            <p className="match-desc">
              {matchScore >= 80 ? 'Excellent fit for your profile!' :
               matchScore >= 60 ? 'Good fit for your profile' :
               matchScore >= 40 ? 'Partial match with your profile' :
               'Limited match — but you can still apply'}
            </p>
          </div>

          {/* Quick details */}
          <div className="detail-card">
            <h2 className="section-title">Quick Info</h2>
            <div className="quick-info-list">
              <div className="quick-item">
                <span className="quick-label">Volunteers needed</span>
                <span className="quick-value">{need.requiredVolunteers || 1}</span>
              </div>
              <div className="quick-item">
                <span className="quick-label">Applications</span>
                <span className="quick-value">{need.applicantCount || 0}</span>
              </div>
              {need.expectedDuration && (
                <div className="quick-item">
                  <span className="quick-label">Duration</span>
                  <span className="quick-value">{need.expectedDuration}</span>
                </div>
              )}
              <div className="quick-item">
                <span className="quick-label">Posted</span>
                <span className="quick-value">
                  {new Date(need.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div className="quick-item">
                <span className="quick-label">Deadline</span>
                <span className="quick-value" style={{ color: '#e74c3c', fontWeight: 600 }}>
                  {new Date(need.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          {/* Apply button */}
          <div className="detail-card apply-card">
            {need.alreadyApplied ? (
              <div className="already-applied">
                <span className="applied-icon">✓</span>
                <p>You've already applied</p>
                <span className="applied-status">Status: {need.applicationStatus}</span>
              </div>
            ) : need.status !== 'Open' ? (
              <div className="not-open">
                <p>This opportunity is no longer accepting applications.</p>
              </div>
            ) : need.isExpired ? (
              <div className="not-open">
                <p>This opportunity has expired.</p>
              </div>
            ) : (
              <>
                <p style={{ color: '#34495e', marginBottom: '1rem', fontSize: '0.95rem' }}>
                  Interested? Apply now and the NGO will get in touch with you.
                </p>
                <button
                  className="btn btn-primary apply-btn"
                  onClick={handleApply}
                  disabled={applyLoading}
                >
                  {applyLoading ? 'Applying...' : '🙋 Apply Now'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VolunteerNeedDetail;
