import React, { useState, useEffect } from 'react';
import { ngoAPI } from '../../services/api';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './Analytics.css';

const NGOAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const response = await ngoAPI.getAnalytics({
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        });
        setAnalytics(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [dateRange]);

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({
      ...prev,
      [name]: value
    }));
  };

  if (loading) {
    return <div className="spinner" style={{ marginTop: '2rem' }}></div>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  if (!analytics) {
    return <div className="alert alert-error">No data available</div>;
  }

  const {
    statusBreakdown,
    assignmentBreakdown,
    categoryBreakdown,
    topNeeds,
    totalNeeds,
    totalAssignments
  } = analytics;

  // Prepare data for charts
  const statusData = Object.entries(statusBreakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  const assignmentData = Object.entries(assignmentBreakdown).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  const categoryData = Object.entries(categoryBreakdown).map(([name, value]) => ({
    name,
    value
  }));

  const COLORS = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c'];

  return (
    <div className="analytics-container">
      <div className="analytics-header">
        <h1>Analytics Dashboard</h1>
        
        <div className="date-filters">
          <div className="filter-group">
            <label htmlFor="startDate">From:</label>
            <input
              id="startDate"
              type="date"
              name="startDate"
              value={dateRange.startDate}
              onChange={handleDateChange}
            />
          </div>
          <div className="filter-group">
            <label htmlFor="endDate">To:</label>
            <input
              id="endDate"
              type="date"
              name="endDate"
              value={dateRange.endDate}
              onChange={handleDateChange}
            />
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-label">Total Needs</div>
            <div className="stat-value">{totalNeeds}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">🤝</div>
          <div className="stat-content">
            <div className="stat-label">Total Assignments</div>
            <div className="stat-value">{totalAssignments}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <div className="stat-label">Completed</div>
            <div className="stat-value">{statusBreakdown.fulfilled || 0}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <div className="stat-label">In Progress</div>
            <div className="stat-value">{assignmentBreakdown.inProgress || 0}</div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Status Breakdown */}
        <div className="chart-card">
          <h3>Needs by Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Assignment Status */}
        <div className="chart-card">
          <h3>Assignment Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={assignmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3498db" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Breakdown */}
        <div className="chart-card full-width">
          <h3>Needs by Category</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#2ecc71" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top Needs */}
        <div className="chart-card full-width">
          <h3>Top Needs by Applicants</h3>
          {topNeeds.length === 0 ? (
            <p style={{ color: '#7f8c8d', padding: '2rem' }}>No needs data available</p>
          ) : (
            <div className="top-needs-list">
              {topNeeds.map((need, index) => (
                <div key={need.id} className="top-need-item">
                  <div className="rank">{index + 1}</div>
                  <div className="need-info">
                    <div className="need-title">{need.title}</div>
                    <div className="need-meta">
                      <span className="status" style={{
                        backgroundColor: need.status === 'Open' ? '#3498db' : 
                                       need.status === 'In-Progress' ? '#f39c12' : '#27ae60'
                      }}>
                        {need.status}
                      </span>
                    </div>
                  </div>
                  <div className="applicant-count">
                    <span className="count">{need.applicantCount}</span>
                    <span className="label">Applicants</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Export Section */}
      <div className="export-section">
        <button className="btn btn-secondary" onClick={() => {
          const csv = generateCSV(analytics);
          downloadCSV(csv, 'analytics-report.csv');
        }}>
          📥 Export as CSV
        </button>
      </div>
    </div>
  );
};

// Helper function to generate CSV
const generateCSV = (analytics) => {
  const lines = [];
  
  lines.push('NGO Connect Analytics Report');
  lines.push(`Generated: ${new Date().toLocaleDateString()}`);
  lines.push('');
  
  lines.push('Summary');
  lines.push(`Total Needs,${analytics.totalNeeds}`);
  lines.push(`Total Assignments,${analytics.totalAssignments}`);
  lines.push('');
  
  lines.push('Status Breakdown');
  Object.entries(analytics.statusBreakdown).forEach(([status, count]) => {
    lines.push(`${status},${count}`);
  });
  lines.push('');
  
  lines.push('Category Breakdown');
  Object.entries(analytics.categoryBreakdown).forEach(([category, count]) => {
    lines.push(`${category},${count}`);
  });
  
  return lines.join('\n');
};

// Helper function to download CSV
const downloadCSV = (csv, filename) => {
  const element = document.createElement('a');
  element.setAttribute('href', 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv));
  element.setAttribute('download', filename);
  element.style.display = 'none';
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
};

export default NGOAnalytics;
