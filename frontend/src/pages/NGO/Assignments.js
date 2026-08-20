import React, { useState, useEffect } from 'react';
import { ngoAPI } from '../../services/api';
import './Assignments.css';

const NGOAssignments = () => {
  const [assignments, setAssignments] = useState({
    'Invited': [],
    'Accepted': [],
    'In-Progress': [],
    'Reported': [],
    'Verified': [],
    'Closed': []
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggedItem, setDraggedItem] = useState(null);

  const statusOrder = ['Invited', 'Accepted', 'In-Progress', 'Reported', 'Verified', 'Closed'];

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        // Fetch all assignments
        const response = await ngoAPI.getAssignments({ limit: 100 });
        
        // Organize by status
        const organized = {
          'Invited': [],
          'Accepted': [],
          'In-Progress': [],
          'Reported': [],
          'Verified': [],
          'Closed': []
        };

        response.data.data.data.forEach(assignment => {
          if (organized[assignment.status]) {
            organized[assignment.status].push(assignment);
          }
        });

        setAssignments(organized);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load assignments');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  const handleDragStart = (e, item, fromStatus) => {
    setDraggedItem({ item, fromStatus });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, toStatus) => {
    e.preventDefault();
    
    if (!draggedItem || draggedItem.fromStatus === toStatus) {
      setDraggedItem(null);
      return;
    }

    const { item, fromStatus } = draggedItem;

    try {
      // Update assignment status
      await ngoAPI.updateAssignment(item._id, { status: toStatus });

      // Update local state
      setAssignments(prev => ({
        ...prev,
        [fromStatus]: prev[fromStatus].filter(a => a._id !== item._id),
        [toStatus]: [...prev[toStatus], { ...item, status: toStatus }]
      }));
    } catch (err) {
      setError('Failed to update assignment');
    } finally {
      setDraggedItem(null);
    }
  };

  const getColumnColor = (status) => {
    const colors = {
      'Invited': '#3498db',
      'Accepted': '#2ecc71',
      'In-Progress': '#f39c12',
      'Reported': '#e67e22',
      'Verified': '#9b59b6',
      'Closed': '#95a5a6'
    };
    return colors[status] || '#3498db';
  };

  if (loading) {
    return <div className="spinner" style={{ marginTop: '2rem' }}></div>;
  }

  return (
    <div className="kanban-container">
      <div className="kanban-header">
        <h1>Task Board</h1>
        <p>Drag cards to update task status</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="kanban-board">
        {statusOrder.map(status => (
          <div key={status} className="kanban-column">
            <div
              className="column-header"
              style={{ borderBottomColor: getColumnColor(status) }}
            >
              <h3>{status}</h3>
              <span className="count">{assignments[status].length}</span>
            </div>

            <div
              className="column-content"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
            >
              {assignments[status].length === 0 ? (
                <div className="empty-column">
                  <p>No tasks</p>
                </div>
              ) : (
                assignments[status].map(assignment => (
                  <div
                    key={assignment._id}
                    className="kanban-card"
                    draggable
                    onDragStart={(e) => handleDragStart(e, assignment, status)}
                    style={{ borderLeftColor: getColumnColor(status) }}
                  >
                    <div className="card-header">
                      <h4>{assignment.need.title}</h4>
                      <span className="urgency-badge">
                        {assignment.need.urgency}
                      </span>
                    </div>

                    <div className="card-body">
                      <div className="volunteer-info">
                        <span className="label">👤 Volunteer:</span>
                        <span className="value">{assignment.volunteer.name}</span>
                      </div>

                      <div className="match-score">
                        <span className="label">Match:</span>
                        <span className="score">{Math.round(assignment.matchScore)}%</span>
                      </div>

                      <div className="date-info">
                        <span className="label">📅 Invited:</span>
                        <span className="value">
                          {new Date(assignment.invitedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="card-footer">
                      <small className="category">{assignment.need.category}</small>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="kanban-legend">
        <h3>Status Flow</h3>
        <div className="legend-items">
          <div className="legend-item">
            <span className="dot" style={{ backgroundColor: '#3498db' }}></span>
            <span>Invited - Waiting for volunteer response</span>
          </div>
          <div className="legend-item">
            <span className="dot" style={{ backgroundColor: '#2ecc71' }}></span>
            <span>Accepted - Volunteer has accepted</span>
          </div>
          <div className="legend-item">
            <span className="dot" style={{ backgroundColor: '#f39c12' }}></span>
            <span>In Progress - Work is ongoing</span>
          </div>
          <div className="legend-item">
            <span className="dot" style={{ backgroundColor: '#e67e22' }}></span>
            <span>Reported - Volunteer has reported completion</span>
          </div>
          <div className="legend-item">
            <span className="dot" style={{ backgroundColor: '#9b59b6' }}></span>
            <span>Verified - NGO has verified completion</span>
          </div>
          <div className="legend-item">
            <span className="dot" style={{ backgroundColor: '#95a5a6' }}></span>
            <span>Closed - Task is complete</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NGOAssignments;
