import express from 'express';
import {
  geocode,
  reverse,
  search,
  distance,
  validate,
  parseLocation
} from '../controllers/geoController.js';
import { body } from 'express-validator';
import { validate as validateMiddleware } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const geocodeValidation = [
  body('address')
    .trim()
    .notEmpty()
    .withMessage('Address is required')
    .isLength({ min: 3 })
    .withMessage('Address must be at least 3 characters'),
  body('limit')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Limit must be between 1 and 10'),
  validateMiddleware
];

const reverseValidation = [
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  validateMiddleware
];

const searchValidation = [
  body('query')
    .trim()
    .notEmpty()
    .withMessage('Search query is required')
    .isLength({ min: 2 })
    .withMessage('Query must be at least 2 characters'),
  body('limit')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Limit must be between 1 and 20'),
  validateMiddleware
];

const distanceValidation = [
  body('lat1')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude 1 must be between -90 and 90'),
  body('lon1')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude 1 must be between -180 and 180'),
  body('lat2')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude 2 must be between -90 and 90'),
  body('lon2')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude 2 must be between -180 and 180'),
  validateMiddleware
];

const validateValidation = [
  body('latitude')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  validateMiddleware
];

const parseLocationValidation = [
  body('location')
    .trim()
    .notEmpty()
    .withMessage('Location string is required'),
  validateMiddleware
];

// Routes
router.post('/geocode', geocodeValidation, geocode);
router.post('/reverse', reverseValidation, reverse);
router.post('/search', searchValidation, search);
router.post('/distance', distanceValidation, distance);
router.post('/validate', validateValidation, validate);
router.post('/parse-location', parseLocationValidation, parseLocation);

export default router;
