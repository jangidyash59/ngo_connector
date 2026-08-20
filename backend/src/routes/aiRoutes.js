import express from 'express';
import {
  parseText,
  autofillNeed,
  matchVolunteers,
  prioritizeNeedsEndpoint,
  getSuggestions
} from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/auth.js';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All AI routes require authentication and NGO role
router.use(protect);
router.use(authorize('ngo'));

// Validation middleware
const parseTextValidation = [
  body('text')
    .trim()
    .notEmpty()
    .withMessage('Text is required')
    .isLength({ min: 50 })
    .withMessage('Text must be at least 50 characters'),
  validate
];

const matchVolunteersValidation = [
  param('needId').isMongoId().withMessage('Invalid need ID'),
  body('topN')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('topN must be between 1 and 20'),
  validate
];

const prioritizeNeedsValidation = [
  body('needIds')
    .isArray({ min: 1 })
    .withMessage('needIds must be a non-empty array'),
  body('needIds.*')
    .isMongoId()
    .withMessage('Each needId must be a valid MongoDB ID'),
  validate
];

const suggestValidation = [
  body('partialNeed')
    .notEmpty()
    .withMessage('partialNeed is required')
    .isObject()
    .withMessage('partialNeed must be an object'),
  validate
];

// Routes
router.post('/parse-text', parseTextValidation, parseText);
router.post('/autofill-need', parseTextValidation, autofillNeed);
router.post('/match-volunteers/:needId', matchVolunteersValidation, matchVolunteers);
router.post('/prioritize-needs', prioritizeNeedsValidation, prioritizeNeedsEndpoint);
router.post('/suggest', suggestValidation, getSuggestions);

export default router;
