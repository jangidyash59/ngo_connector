import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { volunteerAPI } from '../../services/api';
import './Needs.css';

const VolunteerNeeds = () => {
  const [needs, setNeeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('list');
  const [filters, setFilters] = useState({
    category: '',
    urgency: '',
    search: '',
    radius: 50
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1
  });

  const fetchNeeds = useCallback(async (page = 1) => {
    try {
      setLoading(true);
      setError('');
      const response = await volunteerAPI.browseNeeds({
        page,
        limit: 20,
        category: filters.category || undefined,
        urgency: filters.urgency || undefined,
        search: filters.search || undefined,
        radius: filters.radius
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

  const getMatchPercentage = (matchScore) => {
    if (matchScore >= 80) return { color: '#27ae60', label: 'Excellent' };
    if (matchScore >= 60) return { color: '#f39c12', label: 'Good' };
    if (matchScore >= 40) return { color: '#e67e22', label: 'Fair' };
    return { color: '#e74c3c', label: 'Poor' };
  };

  return (
    <div className="volunteer-needs-container">
      <div className="needs-header">
        <h1>Explore Volunteer Opportunities</h1>
        
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            📋 List
          </button>
          <button
            className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            🎨 Grid
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Filters */}
      <div className="filters">
        <div className="filter-group">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="text"
            name="search"
            value={filters.search}
            onChange={handleFilterChange}
            placeholder="Search by keyword..."
          />
        </div>

        <div className="filter-group">
          <label htmlFor="category">Category</label>
          <select
            id="category"
            name="category"
            value={filters.category}
            onChange={handleFilterChange}
          >
            <option value="">All Categories</option>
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
          <label htmlFor="urgency">Urgency</label>
          <select
            id="urgency"
            name="urgency"
            value={filters.urgency}
            onChange={handleFilterChange}
          >
            <option value="">All Urgencies</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
            <option value="Immediate">Immediate</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="radius">Radius (km)</label>
          <select
            id="radius"
            name="radius"
            value={filters.radius}
            onChange={handleFilterChange}
          >
            <option value="10">10 km</option>
            <option value="25">25 km</option>
            <option value="50">50 km</option>
            <option value="100">100 km</option>
            <option value="500">500 km</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner"></div>
      ) : needs.length === 0 ? (
        <div className="empty-state">
          <p>No opportunities found matching your criteria.</p>
          <p>Try adjusting your filters or check back later.</p>
        </div>
      ) : (
        <>
          <div className={`needs-view ${viewMode}`}>
            {viewMode === 'list' ? (
              <div className="needs-list">
                {needs.map(need => (
                  <div key={need._id} className="need-list-item">
                    <div className="item-header">
                      <h3>{need.title}</h3>
                      <div className="item-badges">
                        <span
                          className="urgency-badge"
                          style={{ backgroundColor: getUrgencyColor(need.urgency) }}
                        >
                          {need.urgency}
                        </span>
                        <span className="category-badge">{need.category}</span>
                      </div>
                    </div>

                    <p className="item-description">{need.description.substring(0, 200)}...</p>

                    <div className="item-info">
                      <span>📍 {need.location.address}</span>
                      <span>🏢 {need.createdBy.organizationName}</span>
                      <span>📅 Deadline: {new Date(need.deadline).toLocaleDateString()}</span>
                    </div>

                    <div className="item-footer">
                      {need.matchScore !== undefined && (
                        <div
                          className="match-score"
                          style={{
                            backgroundColor: getMatchPercentage(need.matchScore).color
                          }}
                        >
                          <span className="score">{Math.round(need.matchScore)}%</span>
                          <span className="label">Match</span>
                        </div>
                      )}
                      <Link to={`/volunteer/needs/${need._id}`} className="btn btn-primary">
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="needs-grid">
                {needs.map(need => (
                  <div key={need._id} className="need-card">
                    <div className="card-header">
                      <h3>{need.title}</h3>
                      <span
                        className="urgency-badge"
                        style={{ backgroundColor: getUrgencyColor(need.urgency) }}
                      >
                        {need.urgency}
                      </span>
                    </div>

                    <p className="card-description">{need.description.substring(0, 120)}...</p>

                    <div className="card-meta">
                      <span className="category">{need.category}</span>
                      <span className="location">📍 {need.location.city}</span>
                    </div>

                    <div className="card-footer">
                      {need.matchScore !== undefined && (
                        <div
                          className="match-indicator"
                          style={{
                            backgroundColor: getMatchPercentage(need.matchScore).color
                          }}
                        >
                          {Math.round(need.matchScore)}% Match
                        </div>
                      )}
                      <Link to={`/volunteer/needs/${need._id}`} className="btn btn-primary">
                        Apply
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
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

export default VolunteerNeeds;
