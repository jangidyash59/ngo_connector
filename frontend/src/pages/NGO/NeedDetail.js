import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ngoAPI } from '../../services/api';
import './NeedDetail.css';

const NGONeedDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [need, setNeed] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await ngoAPI.getNeedDetail(id);
        setNeed(response.data.data.need);
        setAssignments(response.data.data.assignments);
        setEditData(response.data.data.need);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load need');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveEdit = async () => {
    try {
      await ngoAPI.updateNeed(id, editData);
      setNeed(editData);
      setIsEditing(false);
      alert('Need updated successfully');
    } catch (err) {
      setError('Failed to update need');
    }
  };

  if (loading) {
    return <div className="spinner" style={{ marginTop: '2rem' }}></div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  if (!need) {
    return <div className="alert alert-error">Need not found</div>;
  }

  return (
    <div className="need-detail-container">
      <div className="need-detail-header">
        <h1>{need.title}</h1>
        <div className="actions">
          <button
            className="btn btn-secondary"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Cancel' : '✏️ Edit'}
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/ngo/needs')}
          >
            ← Back
          </button>
        </div>
      </div>

      <div className="need-detail-content">
        {/* Main Details */}
        <div className="detail-section">
          <div className="section-header">
            <h2>Need Details</h2>
            {isEditing && (
              <button className="btn btn-success" onClick={handleSaveEdit}>
                ✓ Save Changes
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="edit-form">
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  name="title"
                  value={editData.title}
                  onChange={handleEditChange}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={editData.description}
                  onChange={handleEditChange}
                  rows="4"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={editData.status}
                    onChange={handleEditChange}
                  >
                    <option value="Open">Open</option>
                    <option value="In-Progress">In Progress</option>
                    <option value="Fulfilled">Fulfilled</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Urgency</label>
                  <select
                    name="urgency"
                    value={editData.urgency}
                    onChange={handleEditChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                    <option value="Immediate">Immediate</option>
                  </select>
                </div>
              </div>
            </div>
          ) : (
            <div className="detail-info">
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Status:</span>
                  <span className="value" style={{ color: need.status === 'Open' ? '#3498db' : '#27ae60' }}>
                    {need.status}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Urgency:</span>
                  <span className="value">{need.urgency}</span>
                </div>
                <div className="info-item">
                  <span className="label">Category:</span>
                  <span className="value">{need.category}</span>
                </div>
                <div className="info-item">
                  <span className="label">Deadline:</span>
                  <span className="value">{new Date(need.deadline).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="description-box">
                <h3>Description</h3>
                <p>{need.description}</p>
              </div>

              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Location:</span>
                  <span className="value">📍 {need.location.address}</span>
                </div>
                <div className="info-item">
                  <span className="label">Required Skills:</span>
                  <div className="skills">
                    {need.requiredSkills.map((skill, idx) => (
                      <span key={idx} className="skill-badge">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="info-item">
                  <span className="label">Applicants:</span>
                  <span className="value">{need.applicantCount || 0}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Assignments */}
        <div className="detail-section">
          <h2>Assignments ({assignments.length})</h2>
          {assignments.length === 0 ? (
            <p style={{ color: '#7f8c8d' }}>No assignments yet</p>
          ) : (
            <div className="assignments-table">
              <div className="table-header">
                <div className="col-name">Volunteer</div>
                <div className="col-email">Email</div>
                <div className="col-status">Status</div>
                <div className="col-score">Match Score</div>
              </div>
              {assignments.map(assignment => (
                <div key={assignment._id} className="table-row">
                  <div className="col-name">{assignment.volunteer.name}</div>
                  <div className="col-email">{assignment.volunteer.email}</div>
                  <div className="col-status">
                    <span className="status-badge" style={{
                      backgroundColor: assignment.status === 'Accepted' ? '#27ae60' : '#f39c12'
                    }}>
                      {assignment.status}
                    </span>
                  </div>
                  <div className="col-score">{Math.round(assignment.matchScore)}%</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NGONeedDetail;
