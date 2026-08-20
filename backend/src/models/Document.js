import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  fileName: {
    type: String,
    required: true,
    trim: true
  },
  originalName: {
    type: String,
    required: true,
    trim: true
  },
  filePath: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  
  // Document type
  documentType: {
    type: String,
    enum: ['survey', 'report', 'certificate', 'proposal', 'photo', 'other'],
    default: 'other'
  },
  
  // AI Processing
  aiProcessed: {
    type: Boolean,
    default: false
  },
  extractedData: {
    type: mongoose.Schema.Types.Mixed
  },
  extractedNeeds: [{
    title: String,
    description: String,
    category: String,
    urgency: String,
    skills: [String],
    location: String,
    published: {
      type: Boolean,
      default: false
    },
    needId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Need'
    }
  }],
  
  // Metadata
  description: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // Access control
  isPublic: {
    type: Boolean,
    default: false
  },
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  // Status
  status: {
    type: String,
    enum: ['uploaded', 'processing', 'processed', 'failed'],
    default: 'uploaded'
  },
  
  // Download tracking
  downloadCount: {
    type: Number,
    default: 0
  },
  lastDownloadedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes
documentSchema.index({ uploadedBy: 1, createdAt: -1 });
documentSchema.index({ documentType: 1 });
documentSchema.index({ aiProcessed: 1 });

// Virtual for file URL
documentSchema.virtual('fileUrl').get(function() {
  return `/uploads/${this.fileName}`;
});

// Method to increment download count
documentSchema.methods.incrementDownload = function() {
  this.downloadCount += 1;
  this.lastDownloadedAt = new Date();
  return this.save();
};

// Format file size
documentSchema.virtual('formattedSize').get(function() {
  const bytes = this.fileSize;
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
});

documentSchema.set('toJSON', { virtuals: true });
documentSchema.set('toObject', { virtuals: true });

const Document = mongoose.model('Document', documentSchema);

export default Document;
