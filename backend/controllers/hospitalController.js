const { Hospital } = require('../models/Hospital');
const { Assignment } = require('../models/Assignment');
const ApiError = require('../utils/ApiError');
const { getSocketIO, createAndEmitNotification } = require('../services/notificationService');

const registerHospital = async (req, res, next) => {
  try {
    const {
      hospitalName,
      address,
      latitude,
      longitude,
      totalBeds,
      availableBeds,
      icuAvailability,
      icuBedsAvailable,
      traumaCareAvailability,
      emergencyReadiness,
      contactNumber
    } = req.body;

    const hospital = await Hospital.create({
      hospitalName,
      address,
      location: {
        latitude: Number(latitude),
        longitude: Number(longitude)
      },
      adminId: req.user.role === 'HOSPITAL_ADMIN' ? req.user._id : req.body.adminId || req.user._id,
      totalBeds: Number(totalBeds),
      availableBeds: Number(availableBeds),
      icuAvailability: Boolean(icuAvailability),
      icuBedsAvailable: Number(icuBedsAvailable || 0),
      traumaCareAvailability: Boolean(traumaCareAvailability),
      emergencyReadiness: emergencyReadiness || 'READY',
      contactNumber
    });

    const io = getSocketIO();
    if (io) {
      io.emit('hospital:updated', { hospital });
    }

    res.status(201).json({
      success: true,
      message: 'Hospital registered successfully.',
      hospital
    });
  } catch (err) {
    next(err);
  }
};

const getHospitals = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.mine === 'true' && req.user?.role === 'HOSPITAL_ADMIN') {
      filter.adminId = req.user._id;
    }
    if (req.query.readiness) {
      filter.emergencyReadiness = req.query.readiness;
    }

    const hospitals = await Hospital.find(filter)
      .populate('adminId', 'name email phone')
      .sort({ hospitalName: 1 });

    res.status(200).json({
      success: true,
      count: hospitals.length,
      hospitals
    });
  } catch (err) {
    next(err);
  }
};

const getHospitalById = async (req, res, next) => {
  try {
    const hospital = await Hospital.findById(req.params.id).populate('adminId', 'name email phone');
    if (!hospital) {
      return next(new ApiError(404, 'Hospital not found.'));
    }

    const incomingAssignments = await Assignment.find({
      hospitalId: hospital._id,
      assignmentStatus: { $in: ['ASSIGNED', 'DISPATCHED', 'ARRIVED', 'TRANSPORTING'] }
    })
      .populate('accidentId')
      .populate('ambulanceId')
      .sort({ assignedAt: -1 });

    res.status(200).json({
      success: true,
      hospital,
      incomingAssignments
    });
  } catch (err) {
    next(err);
  }
};

const findAuthorizedHospital = async (hospitalId, user) => {
  const hospital = await Hospital.findById(hospitalId);
  if (!hospital) {
    throw new ApiError(404, 'Hospital not found.');
  }
  if (
    user.role === 'HOSPITAL_ADMIN' &&
    hospital.adminId &&
    hospital.adminId.toString() !== user._id.toString()
  ) {
    throw new ApiError(403, 'You can only update your own hospital.');
  }
  return hospital;
};

const updateHospitalReadiness = async (req, res, next) => {
  try {
    const hospital = await findAuthorizedHospital(req.params.id, req.user);

    const updatableFields = [
      'totalBeds',
      'availableBeds',
      'icuAvailability',
      'icuBedsAvailable',
      'traumaCareAvailability',
      'emergencyReadiness',
      'contactNumber'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        hospital[field] = req.body[field];
      }
    });

    await hospital.save();

    const io = getSocketIO();
    if (io) {
      io.emit('hospital:updated', { hospital });
    }

    await createAndEmitNotification({
      recipientRole: 'SUPER_ADMIN',
      title: `Hospital Readiness Updated`,
      message: `${hospital.hospitalName}: ${hospital.availableBeds}/${hospital.totalBeds} beds available (${hospital.emergencyReadiness}).`,
      type: 'STATUS_UPDATED',
      relatedId: hospital._id.toString()
    });

    res.status(200).json({
      success: true,
      message: 'Hospital readiness updated successfully.',
      hospital
    });
  } catch (err) {
    next(err);
  }
};

const updateHospitalLocation = async (req, res, next) => {
  try {
    const hospital = await findAuthorizedHospital(req.params.id, req.user);
    const { latitude, longitude, address } = req.body;

    hospital.location = {
      latitude: Number(latitude),
      longitude: Number(longitude)
    };
    if (address !== undefined && address.trim() !== '') {
      hospital.address = address.trim();
    }

    await hospital.save();

    const io = getSocketIO();
    if (io) {
      io.emit('hospital:updated', { hospital });
    }

    res.status(200).json({
      success: true,
      message: 'Hospital GPS location updated successfully.',
      hospital
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  registerHospital,
  getHospitals,
  getHospitalById,
  updateHospitalReadiness,
  updateHospitalLocation
};
