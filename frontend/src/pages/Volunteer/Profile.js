import React, { useState, useEffect } from 'react';
import { volunteerAPI } from '../../services/api';
import './Profile.css';

const VolunteerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    skills: [],
    languages: [],
    availability: 'Flexible',
    preferredCauses: [],
    experience: '',
    location: {
      address: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
      coordinates: {}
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
      const profileData = response.data.data.volunteer || response.data.data;
      
      // Transform data to match form structure
      setProfile(profileData);
      setFormData({
        name: profileData.name || '',
        email: profileData.email || '',
        phone: profileData.phone || '',
        bio: profileData.bio || '',
        skills: profileData.skills || [],
        languages: profileData.languages || [],
        availability: profileData.availability || 'Flexible',
        preferredCauses: profileData.preferredCauses || [],
        experience: profileData.experience || '',
        location: profileData.location || {
          address: '',
          city: '',
          coordinates: {}
        }
      });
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
          [child]: value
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

  const handleSaveProfile = async () => {
    try {
      setSaveLoading(true);
      setError('');
      
      // Prepare data to send to backend
      const updateData = {
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
        skills: formData.skills,
        languages: formData.languages,
        availability: formData.availability,
        preferredCauses: formData.preferredCauses,
        experience: formData.experience,
        location: formData.location
      };
      
      await volunteerAPI.updateProfile(updateData);
      await fetchProfile(); // Refresh profile data
      setEditMode(false);
      alert('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
      console.error('Profile update error:', err);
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
            {profile?.name?.charAt(0)?.toUpperCase() || 'V'}
          </div>
        </div>

        <div className="profile-intro">
          <h1>{profile?.name || 'Volunteer'}</h1>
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
              <div className="stat-value">{profile?.completedTasksCount || 0}</div>
              <div className="stat-label">Tasks Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{profile?.averageRating ? profile.averageRating.toFixed(1) : 'N/A'}</div>
              <div className="stat-label">Avg Rating</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{profile?.skills?.length || 0}</div>
              <div className="stat-label">Skills</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{profile?.languages?.length || 0}</div>
              <div className="stat-label">Languages</div>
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
                    name="name"
                    value={formData.name}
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
                    value={formData.location?.city || ''}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <label>Address</label>
                  <input
                    type="text"
                    name="location.address"
                    value={formData.location?.address || ''}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="full-width">
                  <label>Bio</label>
                  <textarea
                    name="bio"
                    value={formData.bio || ''}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Tell us about yourself..."
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="full-width">
                  <label>Experience</label>
                  <textarea
                    name="experience"
                    value={formData.experience || ''}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Describe your volunteer experience..."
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
                <p>{profile?.location?.address || profile?.location?.city || 'Not provided'}</p>
              </div>
              <div className="info-item">
                <label>Bio</label>
                <p>{profile?.bio || 'No bio provided'}</p>
              </div>
              <div className="info-item">
                <label>Experience</label>
                <p>{profile?.experience || 'No experience provided'}</p>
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
                <div className="full-width">
                  <label>Availability</label>
                  <select
                    name="availability"
                    value={formData.availability || 'Flexible'}
                    onChange={handleInputChange}
                  >
                    <option value="Weekdays">Weekdays</option>
                    <option value="Weekends">Weekends</option>
                    <option value="Evenings">Evenings</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="full-width">
                  <label>Languages (comma-separated)</label>
                  <input
                    type="text"
                    placeholder="e.g., English, Hindi, Spanish"
                    value={formData.languages?.join(', ') || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      languages: e.target.value.split(',').map(l => l.trim()).filter(l => l)
                    }))}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="availability-display">
              <div className="avail-item">
                <label>Availability</label>
                <p>{profile?.availability || 'Not specified'}</p>
              </div>
              <div className="avail-item">
                <label>Languages</label>
                <p>{profile?.languages?.join(', ') || 'Not specified'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Preferred Causes Section */}
        <div className="preferences-section">
          <h2>Preferred Causes</h2>
          {editMode ? (
            <div className="preferences-edit">
              <div className="pref-group">
                <label>Select Causes You're Interested In</label>
                <div className="checkbox-group">
                  {['Technology', 'Education', 'Medical', 'Environment', 'Legal', 'Community', 'Other'].map(
                    category => (
                      <label key={category} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.preferredCauses?.includes(category) || false}
                          onChange={() => {
                            setFormData(prev => ({
                              ...prev,
                              preferredCauses: prev.preferredCauses?.includes(category)
                                ? prev.preferredCauses.filter(c => c !== category)
                                : [...(prev.preferredCauses || []), category]
                            }));
                          }}
                        />
                        {category}
                      </label>
                    )
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="preferences-display">
              <div className="pref-item">
                <label>Interested Causes</label>
                <div className="tags">
                  {profile?.preferredCauses && profile.preferredCauses.length > 0 ? (
                    profile.preferredCauses.map((cause, idx) => (
                      <span key={idx} className="tag">{cause}</span>
                    ))
                  ) : (
                    <p>No preferences set</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VolunteerProfile;
