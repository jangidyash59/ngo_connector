import { body, param, query, validationResult } from 'express-validator';

// Validation result handler
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array()
    });
  }
  next();
};

// Auth validation rules
export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['ngo', 'volunteer']).withMessage('Role must be either ngo or volunteer'),
  body('phone').optional().trim(),
  (req, res, next) => validate(req, res, next)
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  (req, res, next) => validate(req, res, next)
];

// Need validation rules
export const createNeedValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 200 }),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('category').isIn(['Technology', 'Education', 'Medical', 'Environment', 'Legal', 'Community', 'Other'])
    .withMessage('Invalid category'),
  body('urgency').isIn(['Low', 'Medium', 'High', 'Critical', 'Immediate'])
    .withMessage('Invalid urgency level'),
  body('deadline').isISO8601().withMessage('Please provide a valid deadline date'),
  body('location.address').trim().notEmpty().withMessage('Location address is required'),
  body('location.coordinates.latitude').isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  body('location.coordinates.longitude').isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  (req, res, next) => validate(req, res, next)
];

export const updateNeedValidation = [
  param('id').isMongoId().withMessage('Invalid need ID'),
  body('title').optional().trim().isLength({ max: 200 }),
  body('description').optional().trim(),
  body('category').optional().isIn(['Technology', 'Education', 'Medical', 'Environment', 'Legal', 'Community', 'Other']),
  body('urgency').optional().isIn(['Low', 'Medium', 'High', 'Critical', 'Immediate']),
  body('status').optional().isIn(['Open', 'In-Progress', 'Fulfilled', 'Closed']),
  (req, res, next) => validate(req, res, next)
];

// Profile validation
export const updateProfileValidation = [
  body('name').optional().trim().notEmpty(),
  body('phone').optional().trim(),
  body('skills').optional().isArray(),
  body('languages').optional().isArray(),
  body('availability').optional().isIn(['Weekdays', 'Weekends', 'Evenings', 'Full-time', 'Flexible']),
  (req, res, next) => validate(req, res, next)
];

// Assignment validation
export const updateAssignmentValidation = [
  param('id').isMongoId().withMessage('Invalid assignment ID'),
  body('status').isIn(['Invited', 'Accepted', 'Declined', 'In-Progress', 'Reported', 'Verified', 'Closed', 'Cancelled'])
    .withMessage('Invalid status'),
  (req, res, next) => validate(req, res, next)
];

// Rating validation
export const ratingValidation = [
  body('score').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('feedback').optional().trim(),
  (req, res, next) => validate(req, res, next)
];

// MongoDB ID validation
export const mongoIdValidation = (paramName = 'id') => [
  param(paramName).isMongoId().withMessage(`Invalid ${paramName}`),
  (req, res, next) => validate(req, res, next)
];

// Query validation
export const paginationValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  (req, res, next) => validate(req, res, next)
];

// File validation function
export const validateFile = (file) => {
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

  const maxSize = 50 * 1024 * 1024; // 50MB

  if (!allowedMimes.includes(file.mimetype)) {
    return {
      valid: false,
      error: 'Invalid file type. Allowed: PDF, DOC, XLS, TXT, CSV, Images'
    };
  }

  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size must be less than 50MB'
    };
  }

  return { valid: true };
};

export default {
  validate,
  registerValidation,
  loginValidation,
  createNeedValidation,
  updateNeedValidation,
  updateProfileValidation,
  updateAssignmentValidation,
  ratingValidation,
  mongoIdValidation,
  paginationValidation,
  validateFile
};
