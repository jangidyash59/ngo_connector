// User roles
export const USER_ROLES = {
  NGO: 'ngo',
  VOLUNTEER: 'volunteer'
};

// Need categories
export const NEED_CATEGORIES = [
  'Technology',
  'Education',
  'Medical',
  'Environment',
  'Legal',
  'Community',
  'Other'
];

// Need urgency levels
export const URGENCY_LEVELS = [
  'Low',
  'Medium',
  'High',
  'Critical',
  'Immediate'
];

// Urgency scores mapping
export const URGENCY_SCORES = {
  'Low': 20,
  'Medium': 40,
  'High': 60,
  'Critical': 80,
  'Immediate': 100
};

// Need status
export const NEED_STATUS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In-Progress',
  FULFILLED: 'Fulfilled',
  CLOSED: 'Closed'
};

// Assignment status flow
export const ASSIGNMENT_STATUS = {
  INVITED: 'Invited',
  ACCEPTED: 'Accepted',
  DECLINED: 'Declined',
  IN_PROGRESS: 'In-Progress',
  REPORTED: 'Reported',
  VERIFIED: 'Verified',
  CLOSED: 'Closed',
  CANCELLED: 'Cancelled'
};

// Notification types
export const NOTIFICATION_TYPES = {
  MATCH_INVITE: 'match_invite',
  TASK_ACCEPTED: 'task_accepted',
  TASK_DECLINED: 'task_declined',
  TASK_STARTED: 'task_started',
  TASK_REPORTED: 'task_reported',
  TASK_VERIFIED: 'task_verified',
  TASK_CLOSED: 'task_closed',
  RATING_REQUEST: 'rating_request',
  RATING_RECEIVED: 'rating_received',
  NEED_CREATED: 'need_created',
  NEED_UPDATED: 'need_updated',
  ASSIGNMENT_UPDATED: 'assignment_updated',
  MESSAGE: 'message',
  REMINDER: 'reminder'
};

// Volunteer availability
export const AVAILABILITY_OPTIONS = [
  'Weekdays',
  'Weekends',
  'Evenings',
  'Full-time',
  'Flexible'
];

// Document types
export const DOCUMENT_TYPES = {
  SURVEY: 'survey',
  REPORT: 'report',
  CERTIFICATE: 'certificate',
  PROPOSAL: 'proposal',
  PHOTO: 'photo',
  OTHER: 'other'
};

// File upload limits
export const FILE_LIMITS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: [
    'application/pdf',
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg',
    'image/jpg',
    'image/png'
  ]
};

// Matching algorithm weights
export const MATCHING_WEIGHTS = {
  SKILL_SCORE: 0.5,
  PROXIMITY_SCORE: 0.3,
  AVAILABILITY_SCORE: 0.2,
  RATING_BONUS: 0.1
};

// Pagination defaults
export const PAGINATION = {
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100
};

// JWT
export const JWT_CONFIG = {
  EXPIRE: process.env.JWT_EXPIRE || '30d',
  COOKIE_EXPIRE: 30 // days
};

// API response messages
export const MESSAGES = {
  SUCCESS: {
    CREATED: 'Resource created successfully',
    UPDATED: 'Resource updated successfully',
    DELETED: 'Resource deleted successfully',
    LOGIN: 'Login successful',
    LOGOUT: 'Logout successful',
    REGISTERED: 'Registration successful'
  },
  ERROR: {
    NOT_FOUND: 'Resource not found',
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'Access forbidden',
    VALIDATION: 'Validation error',
    SERVER: 'Internal server error',
    INVALID_CREDENTIALS: 'Invalid credentials'
  }
};

export default {
  USER_ROLES,
  NEED_CATEGORIES,
  URGENCY_LEVELS,
  URGENCY_SCORES,
  NEED_STATUS,
  ASSIGNMENT_STATUS,
  NOTIFICATION_TYPES,
  AVAILABILITY_OPTIONS,
  DOCUMENT_TYPES,
  FILE_LIMITS,
  MATCHING_WEIGHTS,
  PAGINATION,
  JWT_CONFIG,
  MESSAGES
};
