import axios from 'axios';

// Photon API (OpenStreetMap) geocoding service
const PHOTON_API_URL = process.env.PHOTON_API_URL || 'https://photon.komoot.io';

/**
 * Geocode an address to latitude/longitude coordinates
 * @param {string} address - The address to geocode
 * @param {string} limit - Number of results to return (default: 1)
 * @returns {Object} - Geocoded location data
 */
export const geocodeAddress = async (address, limit = 1) => {
  try {
    if (!address || address.trim().length === 0) {
      throw new Error('Address is required');
    }

    // Call Photon API
    const response = await axios.get(`${PHOTON_API_URL}/api/`, {
      params: {
        q: address,
        limit: limit
      },
      timeout: 10000 // 10 second timeout
    });

    if (!response.data || !response.data.features || response.data.features.length === 0) {
      return {
        success: false,
        message: 'No location found for the given address',
        results: []
      };
    }

    // Parse results
    const results = response.data.features.map(feature => {
      const coords = feature.geometry.coordinates; // [longitude, latitude]
      const props = feature.properties;

      return {
        latitude: coords[1],
        longitude: coords[0],
        formattedAddress: formatAddress(props),
        address: {
          name: props.name || '',
          street: props.street || '',
          housenumber: props.housenumber || '',
          city: props.city || '',
          state: props.state || '',
          country: props.country || '',
          postcode: props.postcode || ''
        },
        type: props.type || 'unknown',
        importance: props.extent ? calculateImportance(props.extent) : 0
      };
    });

    return {
      success: true,
      message: 'Location found',
      results,
      count: results.length
    };
  } catch (error) {
    console.error('Geocoding error:', error.message);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Geocoding service timeout. Please try again.');
    }
    
    throw new Error('Failed to geocode address. Please check the address and try again.');
  }
};

/**
 * Reverse geocode coordinates to an address
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Object} - Address data
 */
export const reverseGeocode = async (latitude, longitude) => {
  try {
    if (!latitude || !longitude) {
      throw new Error('Latitude and longitude are required');
    }

    // Validate coordinates
    if (latitude < -90 || latitude > 90) {
      throw new Error('Invalid latitude. Must be between -90 and 90');
    }
    if (longitude < -180 || longitude > 180) {
      throw new Error('Invalid longitude. Must be between -180 and 180');
    }

    // Call Photon reverse geocoding
    const response = await axios.get(`${PHOTON_API_URL}/reverse`, {
      params: {
        lon: longitude,
        lat: latitude,
        limit: 1
      },
      timeout: 10000
    });

    if (!response.data || !response.data.features || response.data.features.length === 0) {
      return {
        success: false,
        message: 'No address found for the given coordinates',
        address: null
      };
    }

    const feature = response.data.features[0];
    const props = feature.properties;

    const addressData = {
      latitude,
      longitude,
      formattedAddress: formatAddress(props),
      address: {
        name: props.name || '',
        street: props.street || '',
        housenumber: props.housenumber || '',
        city: props.city || '',
        state: props.state || '',
        country: props.country || '',
        postcode: props.postcode || ''
      },
      type: props.type || 'unknown'
    };

    return {
      success: true,
      message: 'Address found',
      data: addressData
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error.message);
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Geocoding service timeout. Please try again.');
    }
    
    throw new Error('Failed to reverse geocode coordinates');
  }
};

/**
 * Search for places by name/query
 * @param {string} query - Search query
 * @param {number} limit - Number of results
 * @returns {Object} - Search results
 */
export const searchPlaces = async (query, limit = 5) => {
  try {
    if (!query || query.trim().length === 0) {
      throw new Error('Search query is required');
    }

    const response = await axios.get(`${PHOTON_API_URL}/api/`, {
      params: {
        q: query,
        limit: limit
      },
      timeout: 10000
    });

    if (!response.data || !response.data.features || response.data.features.length === 0) {
      return {
        success: true,
        message: 'No places found',
        results: []
      };
    }

    const results = response.data.features.map(feature => {
      const coords = feature.geometry.coordinates;
      const props = feature.properties;

      return {
        name: props.name || 'Unnamed',
        latitude: coords[1],
        longitude: coords[0],
        formattedAddress: formatAddress(props),
        city: props.city || '',
        state: props.state || '',
        country: props.country || '',
        type: props.type || 'place'
      };
    });

    return {
      success: true,
      message: `Found ${results.length} places`,
      results,
      count: results.length
    };
  } catch (error) {
    console.error('Place search error:', error.message);
    throw new Error('Failed to search places');
  }
};

/**
 * Validate coordinates
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Object} - Validation result
 */
export const validateCoordinates = (latitude, longitude) => {
  const errors = [];

  if (typeof latitude !== 'number' || isNaN(latitude)) {
    errors.push('Latitude must be a valid number');
  } else if (latitude < -90 || latitude > 90) {
    errors.push('Latitude must be between -90 and 90');
  }

  if (typeof longitude !== 'number' || isNaN(longitude)) {
    errors.push('Longitude must be a valid number');
  } else if (longitude < -180 || longitude > 180) {
    errors.push('Longitude must be between -180 and 180');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Format address from Photon properties
 * @param {Object} props - Photon properties
 * @returns {string} - Formatted address
 */
const formatAddress = (props) => {
  const parts = [];

  if (props.name && props.name !== props.street) {
    parts.push(props.name);
  }

  if (props.housenumber && props.street) {
    parts.push(`${props.housenumber} ${props.street}`);
  } else if (props.street) {
    parts.push(props.street);
  }

  if (props.city) {
    parts.push(props.city);
  }

  if (props.state) {
    parts.push(props.state);
  }

  if (props.postcode) {
    parts.push(props.postcode);
  }

  if (props.country) {
    parts.push(props.country);
  }

  return parts.join(', ');
};

/**
 * Calculate importance score from extent
 * @param {Array} extent - Bounding box [minLon, minLat, maxLon, maxLat]
 * @returns {number} - Importance score (0-1)
 */
const calculateImportance = (extent) => {
  if (!extent || extent.length !== 4) return 0;
  
  const [minLon, minLat, maxLon, maxLat] = extent;
  const area = Math.abs(maxLon - minLon) * Math.abs(maxLat - minLat);
  
  // Larger areas (countries, states) get lower importance
  // Smaller areas (buildings, streets) get higher importance
  return Math.max(0, Math.min(1, 1 - (area * 100)));
};

/**
 * Get distance between two points in kilometers
 * (Uses Haversine formula from helpers, but included here for completeness)
 */
export const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return Math.round(distance * 100) / 100; // Round to 2 decimals
};

const toRad = (value) => {
  return (value * Math.PI) / 180;
};

/**
 * Parse location string into structured format
 * Useful for handling various location input formats
 */
export const parseLocationString = (locationString) => {
  if (!locationString) return null;

  const parts = locationString.split(',').map(p => p.trim());
  
  return {
    address: parts[0] || '',
    city: parts[1] || '',
    state: parts[2] || '',
    country: parts[parts.length - 1] || ''
  };
};

export default {
  geocodeAddress,
  reverseGeocode,
  searchPlaces,
  validateCoordinates,
  getDistance,
  parseLocationString
};
