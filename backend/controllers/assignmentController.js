const { Assignment } = require('../models/Assignment');
const { Accident } = require('../models/Accident');
const { Ambulance } = require('../models/Ambulance');
const { Hospital } = require('../models/Hospital');
const ApiError = require('../utils/ApiError');
const { calculateDistanceKm, estimateTravelMinutes } = require('../utils/geo');
const { recommendResourcesForAccident } = require('../services/coordinationService');
const { createAndEmitNotification, getSocketIO } = require('../services/notificationService');

const getRecommendationForAccident = async (req, res, next) => {
  try {
    const accident = await Accident.findById(req.params.accidentId);
    if (!accident) {
      return next(new ApiError(404, 'Accident not found.'));
    }

    const customWeights = {};
    ['distanceAndTime', 'availableBeds', 'icuAvailability', 'traumaCare', 'emergencyReadiness'].forEach(
      (k) => {
        if (req.query[k] !== undefined) {
          customWeights[k] = Number(req.query[k]);
        }
      }
    );

    const recommendation = await recommendResourcesForAccident(accident, customWeights);
    res.status(200).json({
      success: true,
      recommendation
    });
  } catch (err) {
    next(err);
  }
};

const createAssignment = async (req, res, next) => {
  try {
    const { accidentId, ambulanceId, hospitalId } = req.body;

    const accident = await Accident.findById(accidentId);
    if (!accident) {
      return next(new ApiError(404, 'Accident not found.'));
    }
    if (['COMPLETED', 'CANCELLED'].includes(accident.status)) {
      return next(new ApiError(400, 'Cannot assign resources to a closed accident.'));
    }

    const recommendation = await recommendResourcesForAccident(accident);

    const targetAmbulanceId = ambulanceId || recommendation.recommendedAmbulance?._id;
    const targetHospitalId = hospitalId || recommendation.recommendedHospital?._id;

    if (!targetAmbulanceId) {
      return next(new ApiError(409, 'No available ambulance found for assignment.'));
    }
    if (!targetHospitalId) {
      return next(new ApiError(409, 'No suitable available hospital found for assignment.'));
    }

    const [ambulance, hospital] = await Promise.all([
      Ambulance.findById(targetAmbulanceId),
      Hospital.findById(targetHospitalId)
    ]);

    if (!ambulance) return next(new ApiError(404, 'Selected ambulance not found.'));
    if (ambulance.availabilityStatus !== 'AVAILABLE') {
      return next(new ApiError(409, `Ambulance ${ambulance.vehicleNumber} is currently ${ambulance.availabilityStatus}.`));
    }
    if (!hospital) return next(new ApiError(404, 'Selected hospital not found.'));

    const ambDistKm = calculateDistanceKm(
      accident.location.latitude,
      accident.location.longitude,
      ambulance.currentLocation.latitude,
      ambulance.currentLocation.longitude
    );
    const hospDistKm = calculateDistanceKm(
      accident.location.latitude,
      accident.location.longitude,
      hospital.location.latitude,
      hospital.location.longitude
    );

    const minToAccident = estimateTravelMinutes(ambDistKm);
    const minToHospital = estimateTravelMinutes(hospDistKm);
    const totalMinutes = minToAccident + minToHospital;

    const matchedHospitalScore = recommendation.rankedHospitals.find(
      (h) => h._id.toString() === hospital._id.toString()
    );

    const assignment = await Assignment.create({
      accidentId: accident._id,
      ambulanceId: ambulance._id,
      hospitalId: hospital._id,
      assignedBy: req.user._id,
      assignedAt: new Date(),
      estimatedArrival: {
        minutesToAccident: minToAccident,
        minutesToHospital: minToHospital,
        totalEstimatedMinutes: totalMinutes,
        etaTimestamp: new Date(Date.now() + totalMinutes * 60 * 1000)
      },
      recommendationScore: {
        ambulanceDistanceKm: ambDistKm,
        hospitalDistanceKm: hospDistKm,
        hospitalScore: matchedHospitalScore ? matchedHospitalScore.suitabilityScore : null,
        weightsUsed: recommendation.weightsUsed,
        notes: 'Operator/Admin confirmed assignment'
      },
      assignmentStatus: 'ASSIGNED'
    });

    ambulance.availabilityStatus = 'ASSIGNED';
    ambulance.assignedAccident = accident._id;
    accident.status = 'ASSIGNED';

    await Promise.all([ambulance.save(), accident.save()]);

    const populated = await Assignment.findById(assignment._id)
      .populate('accidentId')
      .populate('ambulanceId')
      .populate('hospitalId');

    const io = getSocketIO();
    if (io) {
      io.emit('assignment:created', { assignment: populated });
    }

    await Promise.all([
      createAndEmitNotification({
        recipientId: ambulance.operatorId || null,
        recipientRole: ambulance.operatorId ? null : 'AMBULANCE_OPERATOR',
        title: `Ambulance Assigned: ${accident.accidentId}`,
        message: `${ambulance.vehicleNumber} assigned to ${accident.accidentType}. Destination hospital: ${hospital.hospitalName}.`,
        type: 'AMBULANCE_ASSIGNED',
        relatedId: assignment._id.toString()
      }),
      createAndEmitNotification({
        recipientId: hospital.adminId || null,
        recipientRole: hospital.adminId ? null : 'HOSPITAL_ADMIN',
        title: `Incoming Patient Alert (${accident.accidentId})`,
        message: `${ambulance.vehicleNumber} assigned with ${accident.injuredCount} estimated injured. ETA ~${totalMinutes} mins.`,
        type: 'HOSPITAL_ALERT',
        relatedId: assignment._id.toString()
      }),
      createAndEmitNotification({
        recipientRole: 'SUPER_ADMIN',
        title: `Assignment Confirmed: ${accident.accidentId}`,
        message: `${ambulance.vehicleNumber} -> ${hospital.hospitalName} (ETA ${totalMinutes} min).`,
        type: 'AMBULANCE_ASSIGNED',
        relatedId: assignment._id.toString()
      })
    ]);

    res.status(201).json({
      success: true,
      message: 'Ambulance and hospital assigned successfully.',
      assignment: populated
    });
  } catch (err) {
    next(err);
  }
};

const getAssignments = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) {
      filter.assignmentStatus = req.query.status;
    }

    if (req.user.role === 'AMBULANCE_OPERATOR') {
      const myAmbulances = await Ambulance.find({ operatorId: req.user._id }).select('_id');
      filter.ambulanceId = { $in: myAmbulances.map((a) => a._id) };
    } else if (req.user.role === 'HOSPITAL_ADMIN') {
      const myHospitals = await Hospital.find({ adminId: req.user._id }).select('_id');
      filter.hospitalId = { $in: myHospitals.map((h) => h._id) };
    }

    const assignments = await Assignment.find(filter)
      .populate('accidentId')
      .populate('ambulanceId')
      .populate('hospitalId')
      .sort({ assignedAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      assignments
    });
  } catch (err) {
    next(err);
  }
};

const getAssignmentById = async (req, res, next) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('accidentId')
      .populate('ambulanceId')
      .populate('hospitalId');

    if (!assignment) {
      return next(new ApiError(404, 'Assignment not found.'));
    }

    res.status(200).json({
      success: true,
      assignment
    });
  } catch (err) {
    next(err);
  }
};

const updateAssignmentStatus = async (req, res, next) => {
  try {
    const { assignmentStatus } = req.body;
    const assignment = await Assignment.findById(req.params.id)
      .populate('accidentId')
      .populate('ambulanceId')
      .populate('hospitalId');

    if (!assignment) {
      return next(new ApiError(404, 'Assignment not found.'));
    }

    const now = new Date();
    assignment.assignmentStatus = assignmentStatus;

    if (assignmentStatus === 'DISPATCHED' && !assignment.dispatchedAt) {
      assignment.dispatchedAt = now;
    } else if (assignmentStatus === 'ARRIVED' && !assignment.arrivedAt) {
      assignment.arrivedAt = now;
    } else if (assignmentStatus === 'COMPLETED' && !assignment.completedAt) {
      assignment.completedAt = now;
    }

    await assignment.save();

    const accident = await Accident.findById(assignment.accidentId._id);
    const ambulance = await Ambulance.findById(assignment.ambulanceId._id);
    const hospital = await Hospital.findById(assignment.hospitalId._id);

    if (accident) {
      accident.status = assignmentStatus === 'CANCELLED' ? 'REPORTED' : assignmentStatus;
      await accident.save();
    }

    if (ambulance) {
      if (['COMPLETED', 'CANCELLED'].includes(assignmentStatus)) {
        ambulance.availabilityStatus = 'AVAILABLE';
        ambulance.assignedAccident = null;
      } else {
        ambulance.availabilityStatus = assignmentStatus;
      }
      await ambulance.save();
    }

    const io = getSocketIO();
    if (io) {
      io.emit('assignment:updated', { assignment, accident, ambulance });
    }

    let notifType = 'STATUS_UPDATED';
    let notifTitle = `Emergency ${accident?.accidentId || ''} Update`;
    let notifMessage = `Status updated to ${assignmentStatus}.`;

    if (assignmentStatus === 'DISPATCHED') {
      notifType = 'AMBULANCE_DISPATCHED';
      notifTitle = `Ambulance Dispatched (${ambulance?.vehicleNumber})`;
      notifMessage = `En route to ${accident?.accidentId}.`;
    } else if (assignmentStatus === 'ARRIVED') {
      notifType = 'AMBULANCE_ARRIVED';
      notifTitle = `Ambulance Arrived at Scene`;
      notifMessage = `${ambulance?.vehicleNumber} reached ${accident?.accidentId}.`;
    } else if (assignmentStatus === 'COMPLETED') {
      notifType = 'RESPONSE_COMPLETED';
      notifTitle = `Emergency Completed (${accident?.accidentId})`;
      notifMessage = `Patient handoff confirmed at ${hospital?.hospitalName}.`;
    }

    await Promise.all([
      createAndEmitNotification({
        recipientRole: 'SUPER_ADMIN',
        title: notifTitle,
        message: notifMessage,
        type: notifType,
        relatedId: assignment._id.toString()
      }),
      hospital?.adminId
        ? createAndEmitNotification({
            recipientId: hospital.adminId,
            title: notifTitle,
            message: notifMessage,
            type: notifType,
            relatedId: assignment._id.toString()
          })
        : Promise.resolve()
    ]);

    res.status(200).json({
      success: true,
      message: `Assignment status updated to ${assignmentStatus}.`,
      assignment
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRecommendationForAccident,
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignmentStatus
};
