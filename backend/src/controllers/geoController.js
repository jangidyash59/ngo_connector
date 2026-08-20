import {
  geocodeAddress,
  reverseGeocode,
  searchPlaces,
  validateCoordinates,
  getDistance,
  parseLocationString
} from '../services/geoService.js';

// @desc    Geocode an address to coordinates
// @route   POST /api/geo/geocode
// @access  Public
export const geocode = async (req, res, next) => {
  try {
    const { address, limit = 1 } = req.body;

    if (!address) {
      return res.status(400).json({
        success: false,
        message: 'Address is required'
      });
    }

    const result = await geocodeAddress(address, Math.min(limit, 10));

    res.status(200).json({
      success: result.success,
      message: result.message,
      data: result
    });
  } catch (error) {
    console.error('Error in geocode:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reverse geocode coordinates to address
// @route   POST /api/geo/reverse
// @access  Public
export const reverse = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;

    // Validate coordinates
    const validation = validateCoordinates(latitude, longitude);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates',
        errors: validation.errors
      });
    }

    const result = await reverseGeocode(latitude, longitude);

    res.status(200).json({
      success: result.success,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    console.error('Error in reverse:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Search for places
// @route   POST /api/geo/search
// @access  Public
export const search = async (req, res, next) => {
  try {
    const { query, limit = 5 } = req.body;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required'
      });
    }

    const result = await searchPlaces(query, Math.min(limit, 20));

    res.status(200).json({
      success: result.success,
      message: result.message,
      data: result
    });
  } catch (error) {
    console.error('Error in search:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Calculate distance between two points
// @route   POST /api/geo/distance
// @access  Public
export const distance = async (req, res, next) => {
  try {
    const { lat1, lon1, lat2, lon2 } = req.body;

    // Validate first coordinates
    const validation1 = validateCoordinates(lat1, lon1);
    if (!validation1.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid first coordinates',
        errors: validation1.errors
      });
    }

    // Validate second coordinates
    const validation2 = validateCoordinates(lat2, lon2);
    if (!validation2.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid second coordinates',
        errors: validation2.errors
      });
    }

    const distanceKm = getDistance(lat1, lon1, lat2, lon2);

    res.status(200).json({
      success: true,
      message: 'Distance calculated',
      data: {
        distance: distanceKm,
        unit: 'km',
        point1: { latitude: lat1, longitude: lon1 },
        point2: { latitude: lat2, longitude: lon2 }
      }
    });
  } catch (error) {
    console.error('Error in distance:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Validate coordinates
// @route   POST /api/geo/validate
// @access  Public
export const validate = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;

    const validation = validateCoordinates(latitude, longitude);

    res.status(200).json({
      success: validation.valid,
      message: validation.valid ? 'Coordinates are valid' : 'Coordinates are invalid',
      data: {
        valid: validation.valid,
        errors: validation.errors,
        coordinates: validation.valid ? { latitude, longitude } : null
      }
    });
  } catch (error) {
    console.error('Error in validate:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Parse location string
// @route   POST /api/geo/parse-location
// @access  Public
export const parseLocation = async (req, res, next) => {
  try {
    const { location } = req.body;

    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Location string is required'
      });
    }

    const parsed = parseLocationString(location);

    res.status(200).json({
      success: true,
      message: 'Location parsed successfully',
      data: parsed
    });
  } catch (error) {
    console.error('Error in parseLocation:', error);
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

export default {
  geocode,
  reverse,
  search,
  distance,
  validate,
  parseLocation
};
