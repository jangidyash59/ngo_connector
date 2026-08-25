import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { volunteerAPI } from '../../services/api';

const STATUS_COLORS = {
  Invited: '#3498db',
  Accepted: '#9b59b6',
  'In-Progress': '#f39c12',
  Reported: '#e67e22',
  Verified: '#27ae60',
  Closed: '#95a5a6',
  Declined: '#e74c3c',
  Cancelled: '#bdc3c7'
};

const URGENCY_COLORS = {
  Low: '#27ae60',
  Medium: '#f39c12',
  High: '#e67e22',
  Critical: '#e74c3c',
  Immediate: '#c0392b'
};

// Allowed next status transitions for volunteer
const ALLOWED_TRANSITIONS = {
  Accepted: ['In-Progress'],
  'In-Progress': ['Reported'],
  Reported: [],
  Verified: [],
  Closed: [],
  Invited: [],
  Declined: [],
  Cancelled: []
};

const TRANSITION_LABELS = {
  'In-Progress': '▶ Mark as Started',
  Reported: '✓ Report Completion'
};

const VolunteerTaskDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [notes, setNotes] = useState('');
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        const response = await volunteerAPI.getTaskDetail(id);
        const data = response.data.data;
        setAssignment(data);
        setNotes(data.volunteerNotes || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load task details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleStatusClick = (newStatus) => {
    setPendingStatus(newStatus);
    setShowNotesInput(true);
  };

  const handleStatusUpdate = async () => {
    if (!pendingStatus) return;
    try {
      setUpdateLoading(true);
      setError('');
      await volunteerAPI.updateTaskStatus(id, { status: pendingStatus, notes });
      setSuccess(`Status updated to "${pendingStatus}" successfully.`);
      setShowNotesInput(false);
      setPendingStatus(null);
      // Refresh
      const response = await volunteerAPI.getTaskDetail(id);
      setAssignment(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdateLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  if (error && !assignment) {
    return (
      <div style={{ maxWidth: 800, margin: '2rem auto' }}>
        <div className="alert alert-error">{error}</div>
        <button className="btn btn-secondary" onClick={() => navigate('/volunteer/tasks')}>
          ← Back to Tasks
        </button>
      </div>
    );
  }

  if (!assignment) return null;

  const need = assignment.need || {};
  const ngo = assignment.ngo || {};
  const nextStatuses = ALLOWED_TRANSITIONS[assignment.status] || [];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <button className="btn btn-secondary" onClick={() => navigate('/volunteer/tasks')}>
          ← Back to Tasks
        </button>
        <span style={{
          padding: '0.4rem 1rem',
          borderRadius: 20,
          background: STATUS_COLORS[assignment.status] || '#3498db',
          color: 'white',
          fontWeight: 700,
          fontSize: '0.9rem'
        }}>
          {assignment.status}
        </span>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}
      {success && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1.5rem', alignItems: 'start' }}>
        {/* Left — need info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Main card */}
          <div className="card" style={{ background: 'white', borderRadius: 10, padding: '1.75rem', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
            <h1 style={{ fontSize: '1.6rem', color: '#2c3e50', margin: '0 0 0.75rem 0' }}>
              {need.title || 'Task'}
            </h1>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
              {need.urgency && (
                <span style={{ padding: '0.35rem 0.8rem', borderRadius: 20, background: URGENCY_COLORS[need.urgency] || '#95a5a6', color: 'white', fontSize: '0.85rem', fontWeight: 600 }}>
                  {need.urgency}
                </span>
              )}
              {need.category && (
                <span style={{ padding: '0.35rem 0.8rem', borderRadius: 20, background: '#ecf0f1', color: '#2c3e50', fontSize: '0.85rem', fontWeight: 600 }}>
                  {need.category}
                </span>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', color: '#7f8c8d', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              <span>🏢 {ngo.organizationName || ngo.name || 'Organization'}</span>
              {need.location?.city && <span>📍 {need.location.city}</span>}
              {need.deadline && <span>📅 Deadline: {new Date(need.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #ecf0f1', margin: '0 0 1.25rem 0' }} />

            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 0.5rem 0' }}>Description</h3>
            <p style={{ color: '#34495e', lineHeight: 1.7, margin: '0 0 1.25rem 0', whiteSpace: 'pre-wrap' }}>
              {need.description || 'No description provided'}
            </p>

            {need.requirements && (
              <>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 0.5rem 0' }}>Requirements</h3>
                <p style={{ color: '#34495e', lineHeight: 1.7, margin: '0 0 1.25rem 0' }}>{need.requirements}</p>
              </>
            )}

            {need.requiredSkills && need.requiredSkills.length > 0 && (
              <>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 0.5rem 0' }}>Required Skills</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {need.requiredSkills.map((skill, i) => (
                    <span key={i} style={{ padding: '0.35rem 0.8rem', background: '#ebf5fb', color: '#2980b9', borderRadius: 20, fontSize: '0.85rem', fontWeight: 600 }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Notes section */}
          <div style={{ background: 'white', borderRadius: 10, padding: '1.75rem', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
            <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 1rem 0' }}>📝 Your Notes</h2>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={4}
              placeholder="Add notes about your progress, questions, or updates..."
              style={{ width: '100%', padding: '0.75rem', borderRadius: 6, border: '1px solid #bdc3c7', fontFamily: 'inherit', fontSize: '0.95rem', resize: 'vertical', boxSizing: 'border-box' }}
            />
          </div>

          {/* Status update section */}
          {nextStatuses.length > 0 && (
            <div style={{ background: 'white', borderRadius: 10, padding: '1.75rem', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', borderTop: '4px solid #3498db' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 1rem 0' }}>Update Status</h2>

              {showNotesInput ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <p style={{ color: '#34495e', margin: 0 }}>
                    Updating to: <strong style={{ color: STATUS_COLORS[pendingStatus] }}>{pendingStatus}</strong>
                  </p>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      className="btn btn-primary"
                      onClick={handleStatusUpdate}
                      disabled={updateLoading}
                      style={{ flex: 1 }}
                    >
                      {updateLoading ? 'Updating...' : 'Confirm Update'}
                    </button>
                    <button
                      className="btn btn-secondary"
                      onClick={() => { setShowNotesInput(false); setPendingStatus(null); }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {nextStatuses.map(status => (
                    <button
                      key={status}
                      className="btn btn-primary"
                      onClick={() => handleStatusClick(status)}
                      style={{ background: STATUS_COLORS[status] || '#3498db' }}
                    >
                      {TRANSITION_LABELS[status] || status}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', position: 'sticky', top: '1rem' }}>
          {/* Match score */}
          <div style={{ background: 'white', borderRadius: 10, padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.06)', textAlign: 'center' }}>
            <div style={{
              width: 90, height: 90, borderRadius: '50%',
              border: `5px solid ${assignment.matchScore >= 60 ? '#27ae60' : assignment.matchScore >= 40 ? '#f39c12' : '#e74c3c'}`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 0.75rem auto'
            }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 800, color: assignment.matchScore >= 60 ? '#27ae60' : assignment.matchScore >= 40 ? '#f39c12' : '#e74c3c' }}>
                {Math.round(assignment.matchScore || 0)}%
              </span>
              <span style={{ fontSize: '0.7rem', color: '#7f8c8d', fontWeight: 600 }}>MATCH</span>
            </div>
            <p style={{ color: '#7f8c8d', fontSize: '0.85rem', margin: 0 }}>Your profile match score</p>
          </div>

          {/* Timeline */}
          <div style={{ background: 'white', borderRadius: 10, padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 1rem 0' }}>📋 Timeline</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[
                { label: 'Applied', date: assignment.invitedAt || assignment.createdAt },
                { label: 'Accepted', date: assignment.acceptedAt },
                { label: 'Started', date: assignment.startedAt },
                { label: 'Reported', date: assignment.reportedAt },
                { label: 'Verified', date: assignment.verifiedAt },
                { label: 'Closed', date: assignment.closedAt }
              ].map(({ label, date }) => date && (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                  <span style={{ color: '#7f8c8d' }}>{label}</span>
                  <span style={{ color: '#2c3e50', fontWeight: 600 }}>
                    {new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Rating if present */}
          {assignment.rating?.score && (
            <div style={{ background: 'white', borderRadius: 10, padding: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#2c3e50', margin: '0 0 0.75rem 0' }}>⭐ Rating Received</h3>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                {'⭐'.repeat(assignment.rating.score)}{'☆'.repeat(5 - assignment.rating.score)}
              </div>
              {assignment.rating.feedback && (
                <p style={{ color: '#34495e', fontSize: '0.9rem', fontStyle: 'italic', margin: 0 }}>
                  "{assignment.rating.feedback}"
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerTaskDetail;
