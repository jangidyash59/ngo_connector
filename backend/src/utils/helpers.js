import { URGENCY_SCORES, MATCHING_WEIGHTS } from '../config/constants.js';

// Calculate distance between two coordinates using Haversine formula
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance; // Distance in km
};

const toRad = (value) => {
  return (value * Math.PI) / 180;
};

// Convert { latitude, longitude } into a GeoJSON Point for MongoDB geo queries.
// GeoJSON order is [longitude, latitude]. Returns undefined when coordinates
// are missing or out of range, so we never store an invalid point (a broken
// point would make the 2dsphere index reject the whole document).
export const toGeoPoint = (coordinates) => {
  const lat = Number(coordinates?.latitude);
  const lng = Number(coordinates?.longitude);

  if (
    coordinates?.latitude == null || coordinates?.longitude == null ||
    !Number.isFinite(lat) || !Number.isFinite(lng) ||
    lat < -90 || lat > 90 || lng < -180 || lng > 180
  ) {
    return undefined;
  }

  return { type: 'Point', coordinates: [lng, lat] };
};

// Keep location.geoPoint in sync with location.coordinates on a document
export const syncGeoPoint = (doc) => {
  if (!doc.location) return;
  const geoPoint = toGeoPoint(doc.location.coordinates);
  if (geoPoint) {
    doc.location.geoPoint = geoPoint;
  } else if (doc.location.geoPoint !== undefined) {
    doc.location.geoPoint = undefined;
  }
};

// For findByIdAndUpdate (which skips save hooks): return a copy of a location
// object with a correct geoPoint, ignoring any geoPoint the client sent.
export const normalizeLocation = (location) => {
  if (!location || typeof location !== 'object') return location;
  const { geoPoint: _ignored, ...rest } = location;
  const geoPoint = toGeoPoint(rest.coordinates);
  return geoPoint ? { ...rest, geoPoint } : rest;
};

// Calculate Jaccard similarity between two arrays
export const jaccardSimilarity = (arr1, arr2) => {
  if (!arr1 || !arr2 || arr1.length === 0 || arr2.length === 0) {
    return 0;
  }
  
  const set1 = new Set(arr1.map(item => item.toLowerCase()));
  const set2 = new Set(arr2.map(item => item.toLowerCase()));
  
  const intersection = new Set([...set1].filter(x => set2.has(x)));
  const union = new Set([...set1, ...set2]);
  
  return intersection.size / union.size;
};

// Calculate skill score
export const calculateSkillScore = (volunteerSkills, requiredSkills) => {
  const similarity = jaccardSimilarity(volunteerSkills, requiredSkills);
  return similarity * 100;
};

// Calculate proximity score
export const calculateProximityScore = (distance) => {
  // Closer is better, max score at 0km, decreases with distance
  return Math.max(0, 100 - distance);
};

// Calculate availability score
export const calculateAvailabilityScore = (volunteerAvailability) => {
  const availabilityScores = {
    'Full-time': 100,
    'Flexible': 90,
    'Weekdays': 70,
    'Weekends': 60,
    'Evenings': 50
  };
  
  return availabilityScores[volunteerAvailability] || 50;
};

// Calculate overall matching score
export const calculateMatchingScore = (volunteer, need) => {
  if (!volunteer || !need) return 0;

  // --- Skill score ---
  // If need has explicit requiredSkills, match against volunteer skills
  // If requiredSkills is empty, fall back to category vs preferredCauses match
  let skillScore = 0;
  const hasRequiredSkills = need.requiredSkills && need.requiredSkills.length > 0;
  const hasVolunteerSkills = volunteer.skills && volunteer.skills.length > 0;

  if (hasRequiredSkills && hasVolunteerSkills) {
    skillScore = calculateSkillScore(volunteer.skills, need.requiredSkills);
  } else if (!hasRequiredSkills) {
    // No specific skills required — full marks for skill component
    skillScore = 100;
  } else {
    // Need has required skills but volunteer listed none
    skillScore = 0;
  }

  // --- Category / preferred causes bonus ---
  // If the volunteer's preferredCauses includes the need category, boost score
  let categoryBonus = 0;
  if (need.category && volunteer.preferredCauses && volunteer.preferredCauses.length > 0) {
    const causes = volunteer.preferredCauses.map(c => c.toLowerCase());
    if (causes.includes(need.category.toLowerCase())) {
      categoryBonus = 20; // 20-point bonus for matching cause
    }
  }

  // --- Proximity score ---
  let proximityScore = 50; // default when no location data
  const vCoords = volunteer.location?.coordinates;
  const nCoords = need.location?.coordinates;
  if (
    vCoords?.latitude != null && vCoords?.longitude != null &&
    nCoords?.latitude != null && nCoords?.longitude != null
  ) {
    const distance = calculateDistance(
      vCoords.latitude, vCoords.longitude,
      nCoords.latitude, nCoords.longitude
    );
    proximityScore = calculateProximityScore(distance);
  }

  // --- Availability score ---
  const availabilityScore = calculateAvailabilityScore(volunteer.availability);

  // --- Rating bonus ---
  const ratingBonus = ((volunteer.averageRating || 0) / 5.0) * MATCHING_WEIGHTS.RATING_BONUS;

  // --- Final weighted score ---
  const baseScore = (
    (MATCHING_WEIGHTS.SKILL_SCORE * skillScore) +
    (MATCHING_WEIGHTS.PROXIMITY_SCORE * proximityScore) +
    (MATCHING_WEIGHTS.AVAILABILITY_SCORE * availabilityScore)
  ) * (1 + ratingBonus);

  return Math.min(100, Math.round(baseScore + categoryBonus));
};

// Get urgency score from urgency level
export const getUrgencyScore = (urgency) => {
  return URGENCY_SCORES[urgency] || 50;
};

// Format date to readable string
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Check if deadline is expired
export const isExpired = (deadline) => {
  return new Date(deadline) < new Date();
};

// Pagination helper
export const getPagination = (page = 1, limit = 20) => {
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;
  
  return {
    page: pageNum,
    limit: limitNum,
    skip
  };
};

// Format pagination response
export const formatPaginationResponse = (data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  
  return {
    data,
    pagination: {
      currentPage: page,
      totalPages,
      pageSize: limit,
      totalItems: total,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

// Sanitize user input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>]/g, ''); // Remove potential HTML tags
};

// Generate random string
export const generateRandomString = (length = 10) => {
  return Math.random().toString(36).substring(2, 2 + length);
};

export default {
  toGeoPoint,
  syncGeoPoint,
  normalizeLocation,
  calculateDistance,
  jaccardSimilarity,
  calculateSkillScore,
  calculateProximityScore,
  calculateAvailabilityScore,
  calculateMatchingScore,
  getUrgencyScore,
  formatDate,
  isExpired,
  getPagination,
  formatPaginationResponse,
  sanitizeInput,
  generateRandomString
};
