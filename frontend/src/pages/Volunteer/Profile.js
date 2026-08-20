import React, { useState, useEffect } from 'react';
import { volunteerAPI } from '../../services/api';
import './Profile.css';

const VolunteerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    bio: '',
    skills: [],
    availability: {
      daysPerWeek: 0,
      hoursPerDay: 0,
      startDate: '',
      endDate: ''
    },
    location: {
      address: '',
      city: '',
      coordinates: [0, 0]
    },
    preferences: {
      categories: [],
      urgencyLevels: [],
      maxDistance: 50
    }
  });
  const [newSkill, setNewSkill] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await volunteerAPI.getProfile();
      setProfile(response.data.data);
      setFormData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: isNaN(value) ? value : Number(value)
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleAddSkill = () => {
    if (newSkill.trim() && !formData.skills.includes(newSkill)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, newSkill]
      }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleToggleCategory = (category) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        categories: prev.preferences.categories.includes(category)
          ? prev.preferences.categories.filter(c => c !== category)
          : [...prev.preferences.categories, category]
      }
    }));
  };

  const handleToggleUrgency = (urgency) => {
    setFormData(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        urgencyLevels: prev.preferences.urgencyLevels.includes(urgency)
          ? prev.preferences.urgencyLevels.filter(u => u !== urgency)
          : [...prev.preferences.urgencyLevels, urgency]
      }
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setSaveLoading(true);
      await volunteerAPI.updateProfile(formData);
      setProfile(formData);
      setEditMode(false);
      setError('');
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return <div className="spinner" style={{ marginTop: '2rem' }}></div>;
  }

  return (
    <div className="volunteer-profile-container">
      <div className="profile-header">
        <div className="profile-avatar">
          <div className="avatar-placeholder">
            {profile?.fullName?.charAt(0)?.toUpperCase() || 'V'}
          </div>
        </div>

        <div className="profile-intro">
          <h1>{profile?.fullName || 'Volunteer'}</h1>
          <p className="email">{profile?.email}</p>
          {profile?.location?.city && (
            <p className="location">📍 {profile.location.city}</p>
          )}
        </div>

        <div className="profile-actions">
          {!editMode ? (
            <button className="btn btn-primary" onClick={() => setEditMode(true)}>
              ✏️ Edit Profile
            </button>
          ) : (
            <div className="edit-actions">
              <button className="btn btn-primary" onClick={handleSaveProfile} disabled={saveLoading}>
                {saveLoading ? 'Saving...' : '✓ Save Changes'}
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setEditMode(false);
                setFormData(profile);
              }}>
                ✕ Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="profile-grid">
        {/* Stats Section */}
        <div className="stats-section">
          <h2>Your Stats</h2>
          <div className="stats-cards">
            <div className="stat-card">
              <div className="stat-value">{profile?.tasksCompleted || 0}</div>
              <div className="stat-label">Tasks Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{profile?.totalHours || 0}</div>
              <div className="stat-label">Hours Volunteered</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{profile?.organizations || 0}</div>
              <div className="stat-label">Organizations Helped</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{profile?.rating ? profile.rating.toFixed(1) : 'N/A'}</div>
              <div className="stat-label">Avg Rating</div>
            </div>
          </div>
        </div>

        {/* Basic Info Section */}
        <div className="info-section">
          <h2>Basic Information</h2>
          {editMode ? (
            <div className="form-group">
              <div className="form-row">
                <div>
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label>City</label>
                  <input
                    type="text"
                    name="location.city"
                    value={formData.location.city}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label>Address</label>
                  <input
                    type="text"
                    name="location.address"
                    value={formData.location.address}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="full-width">
                  <label>Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="info-display">
              <div className="info-item">
                <label>Phone</label>
                <p>{profile?.phone || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Location</label>
                <p>{profile?.location?.address || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Bio</label>
                <p>{profile?.bio || 'No bio provided'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Skills Section */}
        <div className="skills-section">
          <h2>Skills</h2>
          {editMode ? (
            <div className="skill-edit">
              <div className="skill-input-group">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                  placeholder="Add a skill..."
                />
                <button className="btn btn-secondary" onClick={handleAddSkill}>
                  + Add
                </button>
              </div>
              <div className="skills-list">
                {formData.skills.map((skill, idx) => (
                  <div key={idx} className="skill-tag-edit">
                    {skill}
                    <button onClick={() => handleRemoveSkill(skill)}>✕</button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="skills-display">
              {profile?.skills && profile.skills.length > 0 ? (
                <div className="skills-list">
                  {profile.skills.map((skill, idx) => (
                    <span key={idx} className="skill-tag">{skill}</span>
                  ))}
                </div>
              ) : (
                <p>No skills added yet</p>
              )}
            </div>
          )}
        </div>

        {/* Availability Section */}
        <div className="availability-section">
          <h2>Availability</h2>
          {editMode ? (
            <div className="form-group">
              <div className="form-row">
                <div>
                  <label>Days per Week</label>
                  <input
                    type="number"
                    name="availability.daysPerWeek"
                    min="0"
                    max="7"
                    value={formData.availability.daysPerWeek}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label>Hours per Day</label>
                  <input
                    type="number"
                    name="availability.hoursPerDay"
                    min="0"
                    max="24"
                    value={formData.availability.hoursPerDay}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div>
                  <label>Available From</label>
                  <input
                    type="date"
                    name="availability.startDate"
                    value={formData.availability.startDate.split('T')[0]}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label>Available Until</label>
                  <input
                    type="date"
                    name="availability.endDate"
                    value={formData.availability.endDate.split('T')[0]}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="availability-display">
              <div className="avail-item">
                <label>Availability</label>
                <p>
                  {profile?.availability?.daysPerWeek} days/week, {profile?.availability?.hoursPerDay} hours/day
                </p>
              </div>
              <div className="avail-item">
                <label>Period</label>
                <p>
                  {profile?.availability?.startDate && 
                    new Date(profile.availability.startDate).toLocaleDateString()} to{' '}
                  {profile?.availability?.endDate && 
                    new Date(profile.availability.endDate).toLocaleDateString()}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Preferences Section */}
        <div className="preferences-section">
          <h2>Preferences</h2>
          {editMode ? (
            <div className="preferences-edit">
              <div className="pref-group">
                <label>Categories</label>
                <div className="checkbox-group">
                  {['Technology', 'Education', 'Medical', 'Environment', 'Legal', 'Community'].map(
                    category => (
                      <label key={category} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.preferences.categories.includes(category)}
                          onChange={() => handleToggleCategory(category)}
                        />
                        {category}
                      </label>
                    )
                  )}
                </div>
              </div>

              <div className="pref-group">
                <label>Urgency Levels</label>
                <div className="checkbox-group">
                  {['Low', 'Medium', 'High', 'Critical', 'Immediate'].map(urgency => (
                    <label key={urgency} className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={formData.preferences.urgencyLevels.includes(urgency)}
                        onChange={() => handleToggleUrgency(urgency)}
                      />
                      {urgency}
                    </label>
                  ))}
                </div>
              </div>

              <div className="pref-group">
                <label>Max Distance (km)</label>
                <input
                  type="number"
                  name="preferences.maxDistance"
                  min="5"
                  max="500"
                  value={formData.preferences.maxDistance}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          ) : (
            <div className="preferences-display">
              <div className="pref-item">
                <label>Interested Categories</label>
                <div className="tags">
                  {profile?.preferences?.categories?.map((cat, idx) => (
                    <span key={idx} className="tag">{cat}</span>
                  ))}
                </div>
              </div>

              <div className="pref-item">
                <label>Urgency Preferences</label>
                <div className="tags">
                  {profile?.preferences?.urgencyLevels?.map((urg, idx) => (
                    <span key={idx} className="tag">{urg}</span>
                  ))}
                </div>
              </div>

              <div className="pref-item">
                <label>Max Distance</label>
                <p>{profile?.preferences?.maxDistance} km</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerProfile;
