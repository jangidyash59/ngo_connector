import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ngoAPI } from '../../services/api';
import './Needs.css';

const NGONeeds = () => {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    category: '',
    sortBy: 'createdAt'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    pageSize: 20
  });

  const fetchNeeds = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const response = await ngoAPI.getNeeds({
        page,
        limit: 20,
        status: filters.status || undefined,
        category: filters.category || undefined,
        sortBy: filters.sortBy
      });
      setNeeds(response.data.data.data);
      setPagination(response.data.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load needs');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchNeeds(1);
  }, [fetchNeeds]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDeleteNeed = async (id) => {
    if (window.confirm('Are you sure you want to delete this need?')) {
      try {
        await ngoAPI.deleteNeed(id);
        setNeeds(needs.filter(n => n._id !== id));
      } catch (err) {
        setError('Failed to delete need');
      }
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Open': '#3498db',
      'In-Progress': '#f39c12',
      'Fulfilled': '#27ae60',
      'Closed': '#95a5a6'
    };
    return colors[status] || '#3498db';
  };

  const getUrgencyColor = (urgency) => {
    const colors = {
      'Low': '#27ae60',
      'Medium': '#f39c12',
      'High': '#e67e22',
      'Critical': '#e74c3c',
      'Immediate': '#c0392b'
    };
    return colors[urgency] || '#3498db';
  };

  return (
    <div className="needs-container">
      <div className="needs-header">
        <h1>Manage Needs</h1>
        <Link to="/ngo/needs/create" className="btn btn-primary">
          + Create Need
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label htmlFor="status">Status:</label>
          <select
            id="status"
            name="status"
            value={filters.status}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="Open">Open</option>
            <option value="In-Progress">In Progress</option>
            <option value="Fulfilled">Fulfilled</option>
            <option value="Closed">Closed</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="category">Category:</label>
          <select
            id="category"
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
          >
            <option value="">All</option>
            <option value="Technology">Technology</option>
            <option value="Education">Education</option>
            <option value="Medical">Medical</option>
            <option value="Environment">Environment</option>
            <option value="Legal">Legal</option>
            <option value="Community">Community</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="sortBy">Sort By:</label>
          <select
            id="sortBy"
            name="sortBy"
            value={filters.sortBy}
            onChange={handleFilterChange}
          >
            <option value="createdAt">Newest</option>
            <option value="deadline">Deadline</option>
            <option value="urgency">Urgency</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner"></div>
      ) : needs.length === 0 ? (
        <div className="empty-state">
          <p>No needs found. Create your first need to get started!</p>
          <Link to="/ngo/needs/create" className="btn btn-primary">
            Create Need
          </Link>
        </div>
      ) : (
        <>
          <div className="needs-list">
            {needs.map(need => (
              <div key={need._id} className="need-card">
                <div className="need-header">
                  <h3>{need.title}</h3>
                  <div className="badges">
                    <span
                      className="badge badge-status"
                      style={{ backgroundColor: getStatusColor(need.status) }}
                    >
                      {need.status}
                    </span>
                    <span
                      className="badge badge-urgency"
                      style={{ backgroundColor: getUrgencyColor(need.urgency) }}
                    >
                      {need.urgency}
                    </span>
                  </div>
                </div>

                <p className="need-description">{need.description.substring(0, 150)}...</p>

                <div className="need-info">
                  <span>📍 {need.location.address}</span>
                  <span>🏷️ {need.category}</span>
                  <span>👥 {need.applicantCount || 0} applicants</span>
                </div>

                <div className="need-actions">
                  <Link to={`/ngo/needs/${need._id}`} className="btn btn-secondary">
                    View Details
                  </Link>
                  <button
                    className="btn btn-danger"
                    onClick={() => handleDeleteNeed(need._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={!pagination.hasPrevPage}
                onClick={() => fetchNeeds(pagination.currentPage - 1)}
                className="btn btn-secondary"
              >
                ← Previous
              </button>
              <span>
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>
              <button
                disabled={!pagination.hasNextPage}
                onClick={() => fetchNeeds(pagination.currentPage + 1)}
                className="btn btn-secondary"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default NGONeeds;
