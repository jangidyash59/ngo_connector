import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: 6,
    select: false
  },
  role: {
    type: String,
    enum: ['ngo', 'volunteer'],
    required: [true, 'Please specify user role']
  },
  phone: {
    type: String,
    trim: true
  },
  
  // NGO specific fields
  organizationName: {
    type: String,
    trim: true
  },
  organizationType: {
    type: String,
    enum: ['Education', 'Health', 'Environment', 'Community', 'Legal', 'Technology', 'Other']
  },
  registrationNumber: {
    type: String,
    trim: true
  },
  
  // Volunteer specific fields
  skills: [{
    type: String,
    trim: true
  }],
  languages: [{
    type: String,
    trim: true
  }],
  availability: {
    type: String,
    enum: ['Weekdays', 'Weekends', 'Evenings', 'Full-time', 'Flexible']
  },
  preferredCauses: [{
    type: String,
    trim: true
  }],
  experience: {
    type: String,
    trim: true
  },
  completedTasksCount: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  
  // Location (for both)
  location: {
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    // GeoJSON format for MongoDB geospatial queries
    geoPoint: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        index: '2dsphere'
      }
    }
  },
  
  // Profile
  avatar: {
    type: String
  },
  bio: {
    type: String,
    maxlength: 500
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  
  // Timestamps
  lastLogin: {
    type: Date
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function() {
  if (!this.isModified('password')) {
    return;
  }
  
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Hide sensitive fields in JSON
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
