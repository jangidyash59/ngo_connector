import React, { useState, useEffect, useCallback } from 'react';
import { volunteerAPI } from '../../services/api';
import './Tasks.css';

const VolunteerTasks = () => {
  const [tasks, setTasks] = useState({
    invited: [],
    accepted: [],
    inProgress: [],
    reported: [],
    verified: [],
    closed: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draggedItem, setDraggedItem] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [filter, setFilter] = useState('all');
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);

  const COLUMNS = [
    { key: 'invited', label: 'Invited', color: '#3498db' },
    { key: 'accepted', label: 'Accepted', color: '#9b59b6' },
    { key: 'inProgress', label: 'In Progress', color: '#f39c12' },
    { key: 'reported', label: 'Reported', color: '#e67e22' },
    { key: 'verified', label: 'Verified', color: '#27ae60' },
    { key: 'closed', label: 'Closed', color: '#95a5a6' }
  ];

  const STATUS_MAP = {
    'Invited': 'invited',
    'Accepted': 'accepted',
    'In-Progress': 'inProgress',
    'Reported': 'reported',
    'Verified': 'verified',
    'Closed': 'closed'
  };

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await volunteerAPI.getMyTasks();
      const tasksList = response.data.data.data || response.data.data || [];
      organizeTasks(tasksList);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const organizeTasks = (tasksList) => {
    const organized = {
      invited: [],
      accepted: [],
      inProgress: [],
      reported: [],
      verified: [],
      closed: []
    };

    tasksList.forEach(task => {
      const statusKey = STATUS_MAP[task.status];
      if (statusKey && organized[statusKey]) {
        organized[statusKey].push(task);
      }
    });

    setTasks(organized);
  };

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleDragStart = (e, task, sourceColumn) => {
    setDraggedItem({ task, sourceColumn });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, targetColumn) => {
    e.preventDefault();
    if (!draggedItem) return;

    const { task, sourceColumn } = draggedItem;
    if (sourceColumn === targetColumn) {
      setDraggedItem(null);
      return;
    }

    // Determine which status transitions are allowed
    const allowedTransitions = {
      'invited': ['accepted', 'closed'],
      'accepted': ['inProgress', 'closed'],
      'inProgress': ['reported', 'closed'],
      'reported': ['verified', 'inProgress'],
      'verified': ['closed'],
      'closed': []
    };

    if (!allowedTransitions[sourceColumn]?.includes(targetColumn)) {
      setError('This status transition is not allowed');
      setDraggedItem(null);
      return;
    }

    try {
      setStatusUpdateLoading(true);

      // Map column to status for API
      const statusMap = {
        'invited': 'Invited',
        'accepted': 'Accepted',
        'inProgress': 'In-Progress',
        'reported': 'Reported',
        'verified': 'Verified',
        'closed': 'Closed'
      };

      await volunteerAPI.updateTaskStatus(task._id, statusMap[targetColumn]);

      // Update local state
      setTasks(prev => {
        const updated = { ...prev };
        updated[sourceColumn] = updated[sourceColumn].filter(t => t._id !== task._id);
        updated[targetColumn] = [...updated[targetColumn], { ...task, status: statusMap[targetColumn] }];
        return updated;
      });

      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task status');
    } finally {
      setStatusUpdateLoading(false);
      setDraggedItem(null);
    }
  };

  const getUrgencyColor = (urgency) => {
    const colors = {
      'Low': '#27ae60',
      'Medium': '#f39c12',
      'High': '#e67e22',
      'Critical': '#e74c3c',
      'Immediate': '#c0392b'
    };
    return colors[urgency] || '#95a5a6';
  };

  const getFilteredTasks = () => {
    if (filter === 'all') return tasks;

    const filtered = {};
    Object.keys(tasks).forEach(key => {
      filtered[key] = tasks[key].filter(task => 
        task.urgency === 'Critical' || task.urgency === 'Immediate'
      );
    });
    return filtered;
  };

  const filteredTasks = getFilteredTasks();

  if (loading) {
    return <div className="spinner" style={{ marginTop: '2rem' }}></div>;
  }

  if (statusUpdateLoading) {
    return (
      <div className="volunteer-tasks-container">
        <div className="spinner" style={{ marginTop: '2rem' }}>Updating task status...</div>
      </div>
    );
  }

  return (
    <div className="volunteer-tasks-container">
      <div className="tasks-header">
        <h1>My Task Board</h1>
        
        <div className="task-controls">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Tasks
          </button>
          <button
            className={`filter-btn ${filter === 'urgent' ? 'active' : ''}`}
            onClick={() => setFilter('urgent')}
          >
            🔴 Urgent Only
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="kanban-board">
        {COLUMNS.map(column => (
          <div
            key={column.key}
            className="kanban-column"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.key)}
          >
            <div className="column-header" style={{ borderColor: column.color }}>
              <h3>{column.label}</h3>
              <span className="task-count">{filteredTasks[column.key].length}</span>
            </div>

            <div className="tasks-list">
              {filteredTasks[column.key].map(task => (
                <div
                  key={task._id}
                  className="task-card"
                  draggable
                  onDragStart={(e) => handleDragStart(e, task, column.key)}
                  onClick={() => setSelectedTask(task)}
                  style={{ borderTopColor: column.color }}
                >
                  <div className="card-title">{task.need?.title || 'Task'}</div>
                  
                  <div className="card-badges">
                    <span
                      className="urgency-badge"
                      style={{ backgroundColor: getUrgencyColor(task.need?.urgency) }}
                    >
                      {task.need?.urgency}
                    </span>
                  </div>

                  <div className="card-info">
                    <span className="ngo-name">🏢 {task.ngo?.organizationName || task.ngo?.name}</span>
                    <span className="deadline">
                      📅 {task.need?.deadline ? new Date(task.need.deadline).toLocaleDateString() : '—'}
                    </span>
                  </div>

                  {task.matchScore != null && (
                    <div className="match-score">
                      <span>{Math.round(task.matchScore)}% Match</span>
                    </div>
                  )}
                </div>
              ))}

              {filteredTasks[column.key].length === 0 && (
                <div className="empty-column">
                  <p>No tasks</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Task Detail Modal */}
      {selectedTask && (
        <div className="modal-overlay" onClick={() => setSelectedTask(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedTask.needId?.title || 'Task Details'}</h2>
              <button className="close-btn" onClick={() => setSelectedTask(null)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="detail-section">
                <label>Organization</label>
                <p>{selectedTask.ngo?.organizationName || selectedTask.ngo?.name}</p>
              </div>

              <div className="detail-section">
                <label>Description</label>
                <p>{selectedTask.need?.description}</p>
              </div>

              <div className="detail-grid">
                <div className="detail-section">
                  <label>Status</label>
                  <p>
                    <span className="status-badge" style={{ 
                      backgroundColor: COLUMNS.find(c => c.key === STATUS_MAP[selectedTask.status])?.color 
                    }}>
                      {selectedTask.status}
                    </span>
                  </p>
                </div>

                <div className="detail-section">
                  <label>Urgency</label>
                  <p>
                    <span style={{ color: getUrgencyColor(selectedTask.need?.urgency) }}>
                      ● {selectedTask.need?.urgency}
                    </span>
                  </p>
                </div>

                <div className="detail-section">
                  <label>Deadline</label>
                  <p>{selectedTask.need?.deadline ? new Date(selectedTask.need.deadline).toLocaleDateString() : '—'}</p>
                </div>

                <div className="detail-section">
                  <label>Match Score</label>
                  <p>{Math.round(selectedTask.matchScore || 0)}%</p>
                </div>
              </div>

              <div className="detail-section">
                <label>Location</label>
                <p>
                  📍 {selectedTask.need?.location?.address || 'Not specified'}
                </p>
              </div>

              <div className="detail-section">
                <label>Required Skills</label>
                <div className="skills-list">
                  {selectedTask.need?.requiredSkills?.map((skill, idx) => (
                    <span key={idx} className="skill-tag">{skill}</span>
                  ))}
                  {(!selectedTask.need?.requiredSkills || selectedTask.need.requiredSkills.length === 0) && (
                    <span style={{ color: '#7f8c8d' }}>No specific skills required</span>
                  )}
                </div>
              </div>

              {selectedTask.volunteerNotes && (
                <div className="detail-section">
                  <label>Your Notes</label>
                  <p>{selectedTask.volunteerNotes}</p>
                </div>
              )}

              {selectedTask.completionReport && (
                <div className="detail-section">
                  <label>Completion Report</label>
                  <p>{selectedTask.completionReport}</p>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedTask(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Transition Legend */}
      <div className="transition-legend">
        <h4>Status Flow Rules</h4>
        <ul>
          <li><strong>Invited:</strong> Can accept or decline</li>
          <li><strong>Accepted:</strong> Can start or cancel</li>
          <li><strong>In Progress:</strong> Can report completion</li>
          <li><strong>Reported:</strong> Awaiting NGO verification</li>
          <li><strong>Verified:</strong> Task completed successfully</li>
          <li><strong>Closed:</strong> Final status</li>
        </ul>
      </div>
    </div>
  );
};

export default VolunteerTasks;
