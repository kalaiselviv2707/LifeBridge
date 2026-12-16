const EARTH_RADIUS_KM = 6371;

const toRadians = (degrees) => (degrees * Math.PI) / 180;

/**
 * Calculate great-circle distance between two coordinates in kilometers.
 */
const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
};

/**
 * Estimate emergency travel time in minutes given distance in km.
 * Uses an average emergency response speed of 42 km/h plus 2 min dispatch/routing buffer.
 */
const estimateTravelMinutes = (distanceKm, avgSpeedKmh = 42) => {
  if (distanceKm <= 0) return 2;
  return Math.max(2, Math.round((distanceKm / avgSpeedKmh) * 60 + 2));
};

/**
 * Generate a unique human-readable Accident ID (e.g. LB-ACC-2027-482910).
 */
const generateAccidentId = () => {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `LB-ACC-${year}-${randomDigits}`;
};

module.exports = {
  calculateDistanceKm,
  estimateTravelMinutes,
  generateAccidentId
};
