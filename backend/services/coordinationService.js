const { Ambulance } = require('../models/Ambulance');
const { Hospital } = require('../models/Hospital');
const { calculateDistanceKm, estimateTravelMinutes } = require('../utils/geo');

const DEFAULT_WEIGHTS = {
  distanceAndTime: 0.35,
  availableBeds: 0.2,
  icuAvailability: 0.2,
  traumaCare: 0.15,
  emergencyReadiness: 0.1
};

const READINESS_SCORE = {
  READY: 1.0,
  LIMITED: 0.55,
  FULL: 0,
  OFFLINE: 0
};

/**
 * Intelligent Resource Coordination Engine (Module 4)
 * Ranks available ambulances by proximity/ETA and evaluates hospitals
 * using a transparent multi-factor weighted scoring model.
 */
const recommendResourcesForAccident = async (accident, customWeights = {}) => {
  const weights = { ...DEFAULT_WEIGHTS, ...customWeights };
  const weightSum =
    weights.distanceAndTime +
    weights.availableBeds +
    weights.icuAvailability +
    weights.traumaCare +
    weights.emergencyReadiness;

  const normalizedWeights = {
    distanceAndTime: weights.distanceAndTime / weightSum,
    availableBeds: weights.availableBeds / weightSum,
    icuAvailability: weights.icuAvailability / weightSum,
    traumaCare: weights.traumaCare / weightSum,
    emergencyReadiness: weights.emergencyReadiness / weightSum
  };

  const { latitude: accLat, longitude: accLng } = accident.location;
  const isHighUrgency = ['HIGH', 'CRITICAL'].includes(accident.reportedUrgency);

  // STEP 1 & 2: Retrieve available ambulances & compute distance/ETA
  const availableAmbulances = await Ambulance.find({ availabilityStatus: 'AVAILABLE' }).lean();

  const rankedAmbulances = availableAmbulances
    .map((amb) => {
      const distanceKm = calculateDistanceKm(
        accLat,
        accLng,
        amb.currentLocation.latitude,
        amb.currentLocation.longitude
      );
      const estimatedMinutes = estimateTravelMinutes(distanceKm);
      return {
        ...amb,
        distanceKm,
        estimatedMinutes
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  // STEP 3 & 4: Retrieve available hospitals & evaluate multi-factor suitability
  const candidateHospitals = await Hospital.find({
    emergencyReadiness: { $in: ['READY', 'LIMITED'] },
    availableBeds: { $gt: 0 }
  }).lean();

  const maxDist = Math.max(
    10,
    ...candidateHospitals.map((h) =>
      calculateDistanceKm(accLat, accLng, h.location.latitude, h.location.longitude)
    )
  );

  const rankedHospitals = candidateHospitals
    .map((hosp) => {
      const distanceKm = calculateDistanceKm(
        accLat,
        accLng,
        hosp.location.latitude,
        hosp.location.longitude
      );
      const estimatedMinutes = estimateTravelMinutes(distanceKm);

      // Normalized sub-scores [0..1]
      const distanceScore = Math.max(0, 1 - distanceKm / (maxDist + 5));
      const bedRatio = hosp.totalBeds > 0 ? hosp.availableBeds / hosp.totalBeds : 0;
      const bedCapacityScore = Math.min(1, bedRatio * 1.4 + (hosp.availableBeds >= accident.injuredCount ? 0.25 : 0));
      const icuScore = hosp.icuAvailability ? (isHighUrgency ? 1.0 : 0.85) : isHighUrgency ? 0.1 : 0.4;
      const traumaScore = hosp.traumaCareAvailability ? 1.0 : 0.25;
      const readinessScore = READINESS_SCORE[hosp.emergencyReadiness] || 0;

      const totalScore =
        distanceScore * normalizedWeights.distanceAndTime +
        bedCapacityScore * normalizedWeights.availableBeds +
        icuScore * normalizedWeights.icuAvailability +
        traumaScore * normalizedWeights.traumaCare +
        readinessScore * normalizedWeights.emergencyReadiness;

      return {
        ...hosp,
        distanceKm,
        estimatedMinutes,
        suitabilityScore: Number((totalScore * 100).toFixed(1)),
        scoreBreakdown: {
          distanceScore: Number((distanceScore * 100).toFixed(1)),
          bedCapacityScore: Number((bedCapacityScore * 100).toFixed(1)),
          icuScore: Number((icuScore * 100).toFixed(1)),
          traumaScore: Number((traumaScore * 100).toFixed(1)),
          readinessScore: Number((readinessScore * 100).toFixed(1))
        }
      };
    })
    .sort((a, b) => b.suitabilityScore - a.suitabilityScore);

  const topAmbulance = rankedAmbulances[0] || null;
  const topHospital = rankedHospitals[0] || null;

  return {
    accidentId: accident.accidentId,
    availability: {
      hasAvailableAmbulance: Boolean(topAmbulance),
      hasAvailableHospital: Boolean(topHospital),
      ambulanceCount: rankedAmbulances.length,
      hospitalCount: rankedHospitals.length
    },
    recommendedAmbulance: topAmbulance,
    recommendedHospital: topHospital,
    rankedAmbulances,
    rankedHospitals,
    weightsUsed: normalizedWeights,
    estimatedTotalMinutes:
      topAmbulance && topHospital
        ? topAmbulance.estimatedMinutes + topHospital.estimatedMinutes
        : null,
    disclaimer:
      'Decision-support recommendation only. Reported urgency is not a medical diagnosis; medical triage and final clinical decisions remain with qualified healthcare professionals.'
  };
};

module.exports = {
  recommendResourcesForAccident,
  DEFAULT_WEIGHTS
};
