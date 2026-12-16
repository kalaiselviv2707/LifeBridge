const { Accident } = require('../models/Accident');
const { Assignment } = require('../models/Assignment');
const ApiError = require('../utils/ApiError');
const { generateAccidentId } = require('../utils/geo');
const { recommendResourcesForAccident } = require('../services/coordinationService');
const { createAndEmitNotification, getSocketIO } = require('../services/notificationService');

const reportAccident = async (req, res, next) => {
  try {
    const {
      accidentType,
      description,
      injuredCount,
      reportedUrgency,
      latitude,
      longitude,
      address,
      reporterName,
      reporterPhone
    } = req.body;

    let uniqueId = generateAccidentId();
    while (await Accident.exists({ accidentId: uniqueId })) {
      uniqueId = generateAccidentId();
    }

    const uploadedImages = Array.isArray(req.files)
      ? req.files.map((file) => `/uploads/${file.filename}`)
      : [];

    const accident = await Accident.create({
      accidentId: uniqueId,
      reporterId: req.user ? req.user._id : null,
      reporterContact: {
        name: reporterName || req.user?.name || 'Public Reporter',
        phone: reporterPhone || req.user?.phone
      },
      accidentType,
      description,
      injuredCount: Number(injuredCount),
      reportedUrgency: reportedUrgency || 'HIGH',
      location: {
        latitude: Number(latitude),
        longitude: Number(longitude),
        address: address || ''
      },
      images: uploadedImages,
      status: 'REPORTED',
      reportedAt: new Date()
    });

    const recommendation = await recommendResourcesForAccident(accident);

    // Emit real-time accident event and persist notifications for admins and ambulance operators
    const io = getSocketIO();
    if (io) {
      io.emit('accident:new', { accident, recommendation });
    }

    await Promise.all([
      createAndEmitNotification({
        recipientRole: 'SUPER_ADMIN',
        title: `New Emergency: ${accident.accidentId}`,
        message: `${accident.accidentType} (${accident.reportedUrgency}) reported with ${accident.injuredCount} injured.`,
        type: 'ACCIDENT_REPORTED',
        relatedId: accident._id.toString()
      }),
      createAndEmitNotification({
        recipientRole: 'AMBULANCE_OPERATOR',
        title: `Incoming Accident Alert: ${accident.accidentId}`,
        message: `${accident.accidentType} near (${accident.location.latitude.toFixed(4)}, ${accident.location.longitude.toFixed(4)}).`,
        type: 'ACCIDENT_REPORTED',
        relatedId: accident._id.toString()
      })
    ]);

    res.status(201).json({
      success: true,
      message: 'Emergency report submitted successfully.',
      accident,
      recommendation
    });
  } catch (err) {
    next(err);
  }
};

const getAccidents = async (req, res, next) => {
  try {
    const { status, accidentType, search, startDate, endDate } = req.query;
    const filter = {};

    if (req.user.role === 'PUBLIC') {
      filter.reporterId = req.user._id;
    }

    if (status) filter.status = status;
    if (accidentType) filter.accidentType = accidentType;
    if (search) {
      filter.accidentId = { $regex: search.trim(), $options: 'i' };
    }
    if (startDate || endDate) {
      filter.reportedAt = {};
      if (startDate) filter.reportedAt.$gte = new Date(startDate);
      if (endDate) filter.reportedAt.$lte = new Date(endDate);
    }

    const accidents = await Accident.find(filter)
      .populate('reporterId', 'name email phone')
      .sort({ reportedAt: -1 });

    res.status(200).json({
      success: true,
      count: accidents.length,
      accidents
    });
  } catch (err) {
    next(err);
  }
};

const getAccidentById = async (req, res, next) => {
  try {
    const accident = await Accident.findById(req.params.id).populate(
      'reporterId',
      'name email phone'
    );
    if (!accident) {
      return next(new ApiError(404, 'Accident report not found.'));
    }

    if (
      req.user.role === 'PUBLIC' &&
      (!accident.reporterId || accident.reporterId._id.toString() !== req.user._id.toString())
    ) {
      return next(new ApiError(403, 'You can only view your own accident reports.'));
    }

    const assignment = await Assignment.findOne({ accidentId: accident._id })
      .populate('ambulanceId')
      .populate('hospitalId');

    const recommendation = await recommendResourcesForAccident(accident);

    res.status(200).json({
      success: true,
      accident,
      assignment,
      recommendation
    });
  } catch (err) {
    next(err);
  }
};

const updateAccidentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const accident = await Accident.findById(req.params.id);
    if (!accident) {
      return next(new ApiError(404, 'Accident report not found.'));
    }

    accident.status = status;
    await accident.save();

    const io = getSocketIO();
    if (io) {
      io.emit('accident:updated', { accident });
    }

    await createAndEmitNotification({
      recipientRole: 'SUPER_ADMIN',
      title: `Accident ${accident.accidentId} Updated`,
      message: `Status changed to ${status}.`,
      type: 'STATUS_UPDATED',
      relatedId: accident._id.toString()
    });

    res.status(200).json({
      success: true,
      message: 'Accident status updated',
      accident
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  reportAccident,
  getAccidents,
  getAccidentById,
  updateAccidentStatus
};
