import React, { useState, useRef } from 'react';
import axios from 'axios';
import './DocumentUpload.css';

const DocumentUpload = ({ onUploadSuccess, onUploadError, allowedTypes = ['survey', 'report', 'certificate', 'proposal', 'photo', 'other'] }) => {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [formData, setFormData] = useState({
    documentType: 'other',
    description: '',
    tags: ''
  });
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Check file size (50MB limit)
      if (selectedFile.size > 50 * 1024 * 1024) {
        alert('File size must be less than 50MB');
        return;
      }

      // Check file type
      const allowedMimes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain',
        'text/csv',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp'
      ];

      if (!allowedMimes.includes(selectedFile.type)) {
        alert('Invalid file type. Allowed: PDF, DOC, XLS, TXT, CSV, Images');
        return;
      }

      setFile(selectedFile);
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      alert('Please select a file');
      return;
    }

    try {
      setUploading(true);
      setProgress(0);

      const uploadFormData = new FormData();
      uploadFormData.append('file', file);
      uploadFormData.append('documentType', formData.documentType);
      uploadFormData.append('description', formData.description);
      uploadFormData.append('tags', formData.tags);

      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/documents/upload`,
        uploadFormData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setProgress(percentCompleted);
          }
        }
      );

      setFile(null);
      setProgress(0);
      setFormData({
        documentType: 'other',
        description: '',
        tags: ''
      });
      fileInputRef.current.value = '';

      onUploadSuccess?.(response.data.data);
      alert('Document uploaded successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      const errorMsg = error.response?.data?.message || 'Upload failed. Please try again.';
      onUploadError?.(errorMsg);
      alert(`Upload failed: ${errorMsg}`);
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const fileSize = file ? (file.size / (1024 * 1024)).toFixed(2) : 0;

  return (
    <div className="document-upload">
      <div className="upload-container">
        <h2>Upload Document</h2>

        <form onSubmit={handleUpload}>
          {/* File Input */}
          <div className="form-section">
            <label htmlFor="fileInput" className="file-input-label">
              <div className="file-input-box">
                <div className="upload-icon">📄</div>
                <p className="upload-text">
                  {file ? `Selected: ${file.name}` : 'Click or drag file here'}
                </p>
                <p className="upload-hint">
                  Supported: PDF, DOC, XLS, TXT, CSV, Images (Max 50MB)
                </p>
              </div>
              <input
                id="fileInput"
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={uploading}
                className="hidden-input"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.gif,.webp"
              />
            </label>

            {file && (
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">({fileSize} MB)</span>
              </div>
            )}
          </div>

          {/* Document Type */}
          <div className="form-section">
            <label htmlFor="documentType">Document Type</label>
            <select
              id="documentType"
              name="documentType"
              value={formData.documentType}
              onChange={handleFormChange}
              disabled={uploading}
            >
              {allowedTypes.map(type => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div className="form-section">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Optional: Describe the document contents..."
              disabled={uploading}
              rows="3"
            />
          </div>

          {/* Tags */}
          <div className="form-section">
            <label htmlFor="tags">Tags (comma-separated)</label>
            <input
              id="tags"
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleFormChange}
              placeholder="e.g., community, health, education"
              disabled={uploading}
            />
          </div>

          {/* Progress Bar */}
          {uploading && progress > 0 && (
            <div className="progress-section">
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <span className="progress-text">{progress}%</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary upload-btn"
            disabled={!file || uploading}
          >
            {uploading ? `Uploading... ${progress}%` : 'Upload Document'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DocumentUpload;
