const { Accident } = require('../models/Accident');
const { Ambulance } = require('../models/Ambulance');
const { Hospital } = require('../models/Hospital');
const { Assignment } = require('../models/Assignment');

const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalAccidents,
      activeEmergencies,
      completedEmergencies,
      availableAmbulances,
      totalAmbulances,
      registeredHospitals,
      readyHospitals,
      completedAssignments
    ] = await Promise.all([
      Accident.countDocuments(),
      Accident.countDocuments({
        status: { $in: ['REPORTED', 'ASSIGNED', 'DISPATCHED', 'ARRIVED', 'TRANSPORTING'] }
      }),
      Accident.countDocuments({ status: 'COMPLETED' }),
      Ambulance.countDocuments({ availabilityStatus: 'AVAILABLE' }),
      Ambulance.countDocuments(),
      Hospital.countDocuments(),
      Hospital.countDocuments({ emergencyReadiness: 'READY' }),
      Assignment.find({
        assignmentStatus: 'COMPLETED',
        arrivedAt: { $ne: null },
        assignedAt: { $ne: null }
      })
        .select('assignedAt arrivedAt completedAt')
        .lean()
    ]);

    const busyAmbulances = totalAmbulances - availableAmbulances;

    let avgResponseMinutes = 0;
    if (completedAssignments.length > 0) {
      const totalMins = completedAssignments.reduce((sum, a) => {
        const diff = (new Date(a.arrivedAt) - new Date(a.assignedAt)) / 60000;
        return sum + Math.max(0, diff);
      }, 0);
      avgResponseMinutes = Number((totalMins / completedAssignments.length).toFixed(1));
    }

    const ambulanceStatusBreakdown = await Ambulance.aggregate([
      { $group: { _id: '$availabilityStatus', count: { $sum: 1 } } }
    ]);

    const hospitalReadinessBreakdown = await Hospital.aggregate([
      { $group: { _id: '$emergencyReadiness', count: { $sum: 1 } } }
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalAccidents,
        activeEmergencies,
        completedEmergencies,
        availableAmbulances,
        busyAmbulances,
        totalAmbulances,
        registeredHospitals,
        readyHospitals,
        avgResponseMinutes,
        ambulanceStatusBreakdown,
        hospitalReadinessBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
};

const getAccidentAnalytics = async (_req, res, next) => {
  try {
    const [byMonth, byType, bySeverity, responseTimes] = await Promise.all([
      Accident.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$reportedAt' },
              month: { $month: '$reportedAt' }
            },
            count: { $sum: 1 },
            injured: { $sum: '$injuredCount' }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),
      Accident.aggregate([
        { $group: { _id: '$accidentType', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Accident.aggregate([
        { $group: { _id: '$reportedUrgency', count: { $sum: 1 } } }
      ]),
      Assignment.find({
        arrivedAt: { $ne: null },
        assignedAt: { $ne: null }
      })
        .populate('accidentId', 'accidentId reportedAt')
        .sort({ assignedAt: -1 })
        .limit(12)
        .lean()
    ]);

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const accidentsByMonth = byMonth.map((m) => ({
      month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
      count: m.count,
      injured: m.injured
    }));

    const accidentsByType = byType.map((t) => ({
      type: t._id,
      count: t.count
    }));

    const severityDistribution = bySeverity.map((s) => ({
      severity: s._id,
      count: s.count
    }));

    const responseTimeSeries = responseTimes
      .map((r) => ({
        accidentId: r.accidentId?.accidentId || 'N/A',
        responseMinutes: Number(
          Math.max(1, (new Date(r.arrivedAt) - new Date(r.assignedAt)) / 60000).toFixed(1)
        )
      }))
      .reverse();

    res.status(200).json({
      success: true,
      analytics: {
        accidentsByMonth,
        accidentsByType,
        severityDistribution,
        responseTimeSeries
      }
    });
  } catch (err) {
    next(err);
  }
};

const getHotspots = async (req, res, next) => {
  try {
    const { accidentType, startDate, endDate } = req.query;
    const filter = {};
    if (accidentType) filter.accidentType = accidentType;
    if (startDate || endDate) {
      filter.reportedAt = {};
      if (startDate) filter.reportedAt.$gte = new Date(startDate);
      if (endDate) filter.reportedAt.$lte = new Date(endDate);
    }

    const accidents = await Accident.find(filter)
      .select('accidentId accidentType reportedUrgency injuredCount location status reportedAt')
      .lean();

    // Group geographically into ~2.2km grid cells (2 decimal places)
    const clustersMap = new Map();
    accidents.forEach((acc) => {
      const gridLat = Number(acc.location.latitude.toFixed(2));
      const gridLng = Number(acc.location.longitude.toFixed(2));
      const key = `${gridLat},${gridLng}`;

      if (!clustersMap.has(key)) {
        clustersMap.set(key, {
          clusterKey: key,
          latitude: gridLat,
          longitude: gridLng,
          areaLabel: acc.location.address || `Zone (${gridLat}, ${gridLng})`,
          count: 0,
          totalInjured: 0,
          criticalOrHighCount: 0,
          accidents: []
        });
      }

      const cluster = clustersMap.get(key);
      cluster.count += 1;
      cluster.totalInjured += acc.injuredCount || 0;
      if (['HIGH', 'CRITICAL'].includes(acc.reportedUrgency)) {
        cluster.criticalOrHighCount += 1;
      }
      cluster.accidents.push({
        accidentId: acc.accidentId,
        accidentType: acc.accidentType,
        reportedUrgency: acc.reportedUrgency,
        reportedAt: acc.reportedAt
      });
    });

    const hotspots = Array.from(clustersMap.values())
      .map((c) => ({
        ...c,
        isHighFrequency: c.count >= 2
      }))
      .sort((a, b) => b.count - a.count);

    const insufficientData = accidents.length < 3;

    res.status(200).json({
      success: true,
      totalReportsAnalyzed: accidents.length,
      insufficientData,
      notice: insufficientData
        ? 'Insufficient stored accident data (fewer than 3 reports) to establish statistically meaningful hotspot conclusions.'
        : null,
      accidents,
      hotspots
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  getAccidentAnalytics,
  getHotspots
};
