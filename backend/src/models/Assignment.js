import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  need: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Need',
    required: true
  },
  volunteer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ngo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Status flow: Invited → Accepted → In-Progress → Reported → Verified → Closed
  status: {
    type: String,
    enum: ['Invited', 'Accepted', 'Declined', 'In-Progress', 'Reported', 'Verified', 'Closed', 'Cancelled'],
    default: 'Invited'
  },
  
  // Match score from AI
  matchScore: {
    type: Number,
    min: 0,
    max: 100
  },
  
  // Dates for status transitions
  invitedAt: {
    type: Date,
    default: Date.now
  },
  acceptedAt: Date,
  declinedAt: Date,
  startedAt: Date,
  reportedAt: Date,
  verifiedAt: Date,
  closedAt: Date,
  
  // Communication
  notes: {
    type: String,
    trim: true
  },
  volunteerNotes: {
    type: String,
    trim: true
  },
  ngoNotes: {
    type: String,
    trim: true
  },
  
  // Completion details
  completionReport: {
    type: String,
    trim: true
  },
  hoursSpent: {
    type: Number,
    min: 0
  },
  
  // Rating (after verification)
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: String,
    ratedAt: Date,
    ratedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  // Decline reason
  declineReason: {
    type: String,
    trim: true
  },
  
  // Flags
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
assignmentSchema.index({ volunteer: 1, status: 1 });
assignmentSchema.index({ need: 1, status: 1 });
assignmentSchema.index({ ngo: 1, status: 1 });
assignmentSchema.index({ status: 1, createdAt: -1 });

// Compound index for finding active assignments
assignmentSchema.index({ volunteer: 1, need: 1, status: 1 });

// Virtual for duration
assignmentSchema.virtual('duration').get(function() {
  if (this.acceptedAt && this.closedAt) {
    return Math.floor((this.closedAt - this.acceptedAt) / (1000 * 60 * 60 * 24)); // days
  }
  return null;
});

// Method to update status with timestamp
assignmentSchema.methods.updateStatus = function(newStatus) {
  this.status = newStatus;
  
  const statusDateMap = {
    'Accepted': 'acceptedAt',
    'Declined': 'declinedAt',
    'In-Progress': 'startedAt',
    'Reported': 'reportedAt',
    'Verified': 'verifiedAt',
    'Closed': 'closedAt'
  };
  
  const dateField = statusDateMap[newStatus];
  if (dateField) {
    this[dateField] = new Date();
  }
  
  // Mark as inactive if declined, cancelled, or closed
  if (['Declined', 'Cancelled', 'Closed'].includes(newStatus)) {
    this.isActive = false;
  }
};

assignmentSchema.set('toJSON', { virtuals: true });
assignmentSchema.set('toObject', { virtuals: true });

const Assignment = mongoose.model('Assignment', assignmentSchema);

export default Assignment;
