const { Ambulance } = require('../models/Ambulance');
const ApiError = require('../utils/ApiError');
const { getSocketIO, createAndEmitNotification } = require('../services/notificationService');

const registerAmbulance = async (req, res, next) => {
  try {
    const { vehicleNumber, driverName, contactNumber, latitude, longitude } = req.body;

    const ambulance = await Ambulance.create({
      vehicleNumber,
      driverName,
      contactNumber,
      operatorId: req.user.role === 'AMBULANCE_OPERATOR' ? req.user._id : req.body.operatorId || req.user._id,
      currentLocation: {
        latitude: Number(latitude),
        longitude: Number(longitude),
        updatedAt: new Date()
      },
      availabilityStatus: 'AVAILABLE'
    });

    const io = getSocketIO();
    if (io) {
      io.emit('ambulance:registered', { ambulance });
    }

    res.status(201).json({
      success: true,
      message: 'Ambulance registered successfully.',
      ambulance
    });
  } catch (err) {
    next(err);
  }
};

const getAmbulances = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.mine === 'true' && req.user.role === 'AMBULANCE_OPERATOR') {
      filter.operatorId = req.user._id;
    }
    if (req.query.status) {
      filter.availabilityStatus = req.query.status;
    }

    const ambulances = await Ambulance.find(filter)
      .populate('operatorId', 'name email phone')
      .populate('assignedAccident', 'accidentId accidentType status location reportedUrgency')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: ambulances.length,
      ambulances
    });
  } catch (err) {
    next(err);
  }
};

const getAvailableAmbulances = async (_req, res, next) => {
  try {
    const ambulances = await Ambulance.find({ availabilityStatus: 'AVAILABLE' }).sort({
      updatedAt: -1
    });

    res.status(200).json({
      success: true,
      count: ambulances.length,
      ambulances
    });
  } catch (err) {
    next(err);
  }
};

const updateAmbulanceLocation = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;
    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) {
      return next(new ApiError(404, 'Ambulance not found.'));
    }

    if (
      req.user.role === 'AMBULANCE_OPERATOR' &&
      ambulance.operatorId &&
      ambulance.operatorId.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You can only update your own ambulance location.'));
    }

    ambulance.currentLocation = {
      latitude: Number(latitude),
      longitude: Number(longitude),
      updatedAt: new Date()
    };
    await ambulance.save();

    const io = getSocketIO();
    if (io) {
      io.emit('ambulance:location', {
        ambulanceId: ambulance._id,
        vehicleNumber: ambulance.vehicleNumber,
        currentLocation: ambulance.currentLocation,
        availabilityStatus: ambulance.availabilityStatus
      });
    }

    res.status(200).json({
      success: true,
      message: 'Ambulance location updated.',
      ambulance
    });
  } catch (err) {
    next(err);
  }
};

const updateAmbulanceStatus = async (req, res, next) => {
  try {
    const { availabilityStatus } = req.body;
    const ambulance = await Ambulance.findById(req.params.id);
    if (!ambulance) {
      return next(new ApiError(404, 'Ambulance not found.'));
    }

    if (
      req.user.role === 'AMBULANCE_OPERATOR' &&
      ambulance.operatorId &&
      ambulance.operatorId.toString() !== req.user._id.toString()
    ) {
      return next(new ApiError(403, 'You can only update your own ambulance status.'));
    }

    ambulance.availabilityStatus = availabilityStatus;
    if (availabilityStatus === 'AVAILABLE') {
      ambulance.assignedAccident = null;
    }
    await ambulance.save();

    const io = getSocketIO();
    if (io) {
      io.emit('ambulance:status', { ambulance });
    }

    await createAndEmitNotification({
      recipientRole: 'SUPER_ADMIN',
      title: `Ambulance ${ambulance.vehicleNumber} Status`,
      message: `Ambulance ${ambulance.vehicleNumber} is now ${availabilityStatus}.`,
      type: 'STATUS_UPDATED',
      relatedId: ambulance._id.toString()
    });

    res.status(200).json({
      success: true,
      message: 'Ambulance status updated.',
      ambulance
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerAmbulance,
  getAmbulances,
  getAvailableAmbulances,
  updateAmbulanceLocation,
  updateAmbulanceStatus
};
