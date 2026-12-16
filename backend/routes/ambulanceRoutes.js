const express = require('express');
const { body } = require('express-validator');
const {
  registerAmbulance,
  getAmbulances,
  getAvailableAmbulances,
  updateAmbulanceLocation,
  updateAmbulanceStatus
} = require('../controllers/ambulanceController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { AMBULANCE_STATUSES } = require('../models/Ambulance');

const router = express.Router();

router.post(
  '/',
  protect,
  authorizeRoles('AMBULANCE_OPERATOR', 'SUPER_ADMIN'),
  [
    body('vehicleNumber').trim().notEmpty().withMessage('Vehicle number is required'),
    body('driverName').trim().notEmpty().withMessage('Driver name is required'),
    body('contactNumber').trim().notEmpty().withMessage('Contact number is required'),
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required')
  ],
  validate,
  registerAmbulance
);

router.get('/', protect, getAmbulances);
router.get('/available', protect, getAvailableAmbulances);

router.patch(
  '/:id/location',
  protect,
  authorizeRoles('AMBULANCE_OPERATOR', 'SUPER_ADMIN'),
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required')
  ],
  validate,
  updateAmbulanceLocation
);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('AMBULANCE_OPERATOR', 'SUPER_ADMIN'),
  [body('availabilityStatus').isIn(AMBULANCE_STATUSES).withMessage('Invalid ambulance status')],
  validate,
  updateAmbulanceStatus
);

module.exports = router;
