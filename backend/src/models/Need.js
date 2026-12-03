import mongoose from 'mongoose';
import { syncGeoPoint } from '../utils/helpers.js';

const needSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Technology', 'Education', 'Medical', 'Environment', 'Legal', 'Community', 'Other']
  },
  urgency: {
    type: String,
    required: [true, 'Please specify urgency'],
    enum: ['Low', 'Medium', 'High', 'Critical', 'Immediate'],
    default: 'Medium'
  },
  urgencyScore: {
    type: Number,
    default: 50,
    min: 0,
    max: 100
  },
  requiredSkills: [{
    type: String,
    trim: true
  }],
  requiredVolunteers: {
    type: Number,
    default: 1,
    min: 1
  },
  status: {
    type: String,
    enum: ['Open', 'In-Progress', 'Fulfilled', 'Closed'],
    default: 'Open'
  },
  deadline: {
    type: Date,
    required: [true, 'Please provide a deadline']
  },
  
  // Location
  location: {
    address: {
      type: String,
      required: true
    },
    city: String,
    state: String,
    country: String,
    coordinates: {
      latitude: {
        type: Number,
        required: true
      },
      longitude: {
        type: Number,
        required: true
      }
    },
    // GeoJSON format for MongoDB geospatial queries
    // Filled automatically from `coordinates` (see the pre('save') hook and
    // toGeoPoint). No defaults on purpose: a user/need without a location has
    // NO geoPoint at all, instead of a half-empty point the index would reject.
    geoPoint: {
      type: {
        type: String,
        enum: ['Point']
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        default: undefined
      }
    }
  },
  
  // NGO/Creator info
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coordinatorName: {
    type: String,
    trim: true
  },
  coordinatorContact: {
    email: String,
    phone: String
  },
  
  // Tracking
  viewCount: {
    type: Number,
    default: 0
  },
  applicantCount: {
    type: Number,
    default: 0
  },
  
  // Matched volunteers (top 5 from AI)
  matchedVolunteers: [{
    volunteer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    score: Number,
    notifiedAt: Date
  }],
  
  // Additional info
  expectedDuration: {
    type: String,
    trim: true
  },
  benefits: {
    type: String,
    trim: true
  },
  requirements: {
    type: String,
    trim: true
  },
  
  // Metadata
  source: {
    type: String,
    enum: ['manual', 'ai-parsed', 'document'],
    default: 'manual'
  },
  aiGenerated: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
needSchema.index({ status: 1, deadline: 1 });
needSchema.index({ category: 1, status: 1 });
needSchema.index({ createdBy: 1 });
needSchema.index({ urgency: -1 });

// Geospatial index for proximity queries ($near operator)
// MongoDB requires GeoJSON format with 2dsphere index
needSchema.index({ 'location.geoPoint': '2dsphere' });

// Keep the GeoJSON point in sync with latitude/longitude on every save
needSchema.pre('save', function() {
  syncGeoPoint(this);
});

// Virtual for expired status
needSchema.virtual('isExpired').get(function() {
  return this.deadline < new Date();
});

// Ensure virtuals are included in JSON
needSchema.set('toJSON', { virtuals: true });
needSchema.set('toObject', { virtuals: true });

const Need = mongoose.model('Need', needSchema);

export default Need;
