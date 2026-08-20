import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ngoAPI, aiAPI, geoAPI } from '../../services/api';
import './CreateNeed.css';

const NGOCreateNeed = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Community',
    urgency: 'Medium',
    requiredSkills: [],
    deadline: '',
    location: {
      address: '',
      coordinates: { latitude: 0, longitude: 0 }
    },
    coordinatorName: '',
    coordinatorContact: { email: '', phone: '' },
    requiredVolunteers: 1,
    expectedDuration: '',
    benefits: '',
    requirements: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [aiText, setAiText] = useState('');
  const [parseLoading, setParseLoading] = useState(false);
  const [geocodeLoading, setGeocodeLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('contact.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        coordinatorContact: {
          ...prev.coordinatorContact,
          [field]: value
        }
      }));
    } else if (name.startsWith('location.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [field]: value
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
    if (skillInput.trim() && !formData.requiredSkills.includes(skillInput.trim())) {
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, skillInput.trim()]
      }));
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(s => s !== skill)
    }));
  };

  const handleGeocode = async () => {
    if (!formData.location.address.trim()) {
      setError('Please enter an address');
      return;
    }

    try {
      setGeocodeLoading(true);
      setError('');
      const response = await geoAPI.geocode(formData.location.address, 1);
      
      if (response.data.data.results.length > 0) {
        const result = response.data.data.results[0];
        setFormData(prev => ({
          ...prev,
          location: {
            address: prev.location.address,
            coordinates: {
              latitude: result.latitude,
              longitude: result.longitude
            }
          }
        }));
        setSuccess('Location geocoded successfully');
      } else {
        setError('Location not found. Please check the address.');
      }
    } catch (err) {
      setError('Failed to geocode address');
    } finally {
      setGeocodeLoading(false);
    }
  };

  const handleAIAutofill = async () => {
    if (!aiText.trim()) {
      setError('Please enter text to parse');
      return;
    }

    try {
      setParseLoading(true);
      setError('');
      const response = await aiAPI.autofillNeed(aiText);
      const aiData = response.data.data;

      setFormData(prev => ({
        ...prev,
        title: aiData.title || prev.title,
        description: aiData.description || prev.description,
        category: aiData.category || prev.category,
        urgency: aiData.urgency || prev.urgency,
        requiredSkills: aiData.requiredSkills || prev.requiredSkills,
        expectedDuration: aiData.expectedDuration || prev.expectedDuration,
        deadline: aiData.deadline ? new Date(aiData.deadline).toISOString().split('T')[0] : prev.deadline,
        requiredVolunteers: aiData.requiredVolunteers || prev.requiredVolunteers
      }));

      setSuccess('Form auto-filled from text');
      setAiText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to parse text');
    } finally {
      setParseLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate form
      if (!formData.title || !formData.description || !formData.deadline) {
        setError('Please fill in all required fields');
        setLoading(false);
        return;
      }

      await ngoAPI.createNeed(formData);
      setSuccess('Need created successfully!');
      setTimeout(() => {
        navigate('/ngo/needs');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create need');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-need-container">
      <h1>Create New Need</h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit} className="create-need-form">
        {/* AI Auto-fill Section */}
        <div className="form-section ai-section">
          <h3>✨ AI Auto-Fill (Optional)</h3>
          <p>Paste survey or report text to auto-populate the form</p>
          <textarea
            value={aiText}
            onChange={(e) => setAiText(e.target.value)}
            placeholder="Paste survey text, report, or field notes..."
            rows="4"
          />
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleAIAutofill}
            disabled={parseLoading}
          >
            {parseLoading ? 'Parsing...' : '🤖 Auto-Fill Form'}
          </button>
        </div>

        {/* Basic Information */}
        <div className="form-section">
          <h3>Basic Information</h3>

          <div className="form-group">
            <label htmlFor="title">Title *</label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Community Clean-up Drive"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Detailed description of the need..."
              rows="4"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="Technology">Technology</option>
                <option value="Education">Education</option>
                <option value="Medical">Medical</option>
                <option value="Environment">Environment</option>
                <option value="Legal">Legal</option>
                <option value="Community">Community</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="urgency">Urgency *</label>
              <select
                id="urgency"
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                required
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

        {/* Skills and Requirements */}
        <div className="form-section">
          <h3>Skills & Requirements</h3>

          <div className="form-group">
            <label>Required Skills</label>
            <div className="skill-input-group">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Type a skill and press Add"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAddSkill}
              >
                Add
              </button>
            </div>
            <div className="skills-display">
              {formData.requiredSkills.map((skill, idx) => (
                <div key={idx} className="skill-tag">
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="skill-remove"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="requirements">Requirements</label>
            <textarea
              id="requirements"
              name="requirements"
              value={formData.requirements}
              onChange={handleChange}
              placeholder="What do volunteers need to know?"
              rows="3"
            />
          </div>
        </div>

        {/* Timing and Location */}
        <div className="form-section">
          <h3>Timing & Location</h3>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="deadline">Deadline *</label>
              <input
                id="deadline"
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="expectedDuration">Expected Duration</label>
              <input
                id="expectedDuration"
                type="text"
                name="expectedDuration"
                value={formData.expectedDuration}
                onChange={handleChange}
                placeholder="e.g., 2 weeks, 3 months"
              />
            </div>

            <div className="form-group">
              <label htmlFor="requiredVolunteers">Required Volunteers</label>
              <input
                id="requiredVolunteers"
                type="number"
                name="requiredVolunteers"
                value={formData.requiredVolunteers}
                onChange={handleChange}
                min="1"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="location.address">Location Address *</label>
            <div className="location-input-group">
              <input
                id="location.address"
                type="text"
                name="location.address"
                value={formData.location.address}
                onChange={handleChange}
                placeholder="Street address, city, country"
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleGeocode}
                disabled={geocodeLoading}
              >
                {geocodeLoading ? 'Geocoding...' : '📍 Geocode'}
              </button>
            </div>
            {formData.location.coordinates.latitude !== 0 && (
              <small style={{ color: '#27ae60' }}>
                ✓ Location geocoded: {formData.location.coordinates.latitude.toFixed(4)}, {formData.location.coordinates.longitude.toFixed(4)}
              </small>
            )}
          </div>
        </div>

        {/* Coordinator Information */}
        <div className="form-section">
          <h3>Coordinator Information</h3>

          <div className="form-group">
            <label htmlFor="coordinatorName">Coordinator Name</label>
            <input
              id="coordinatorName"
              type="text"
              name="coordinatorName"
              value={formData.coordinatorName}
              onChange={handleChange}
              placeholder="Person responsible for this need"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="contact.email">Email</label>
              <input
                id="contact.email"
                type="email"
                name="contact.email"
                value={formData.coordinatorContact.email}
                onChange={handleChange}
                placeholder="coordinator@example.com"
              />
            </div>

            <div className="form-group">
              <label htmlFor="contact.phone">Phone</label>
              <input
                id="contact.phone"
                type="tel"
                name="contact.phone"
                value={formData.coordinatorContact.phone}
                onChange={handleChange}
                placeholder="+1-555-0000"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="benefits">Benefits for Volunteers</label>
            <textarea
              id="benefits"
              name="benefits"
              value={formData.benefits}
              onChange={handleChange}
              placeholder="What will volunteers gain from this experience?"
              rows="3"
            />
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Creating...' : '✓ Create Need'}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/ngo/needs')}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default NGOCreateNeed;
