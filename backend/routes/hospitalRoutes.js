const express = require('express');
const { body } = require('express-validator');
const {
  registerHospital,
  getHospitals,
  getHospitalById,
  updateHospitalReadiness,
  updateHospitalLocation
} = require('../controllers/hospitalController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { HOSPITAL_READINESS } = require('../models/Hospital');

const router = express.Router();

router.post(
  '/',
  protect,
  authorizeRoles('HOSPITAL_ADMIN', 'SUPER_ADMIN'),
  [
    body('hospitalName').trim().notEmpty().withMessage('Hospital name is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
    body('totalBeds').isInt({ min: 0 }).withMessage('Valid total beds count is required'),
    body('availableBeds').isInt({ min: 0 }).withMessage('Valid available beds count is required'),
    body('contactNumber').trim().notEmpty().withMessage('Contact number is required')
  ],
  validate,
  registerHospital
);

router.get('/', protect, getHospitals);
router.get('/:id', protect, getHospitalById);

router.patch(
  '/:id/readiness',
  protect,
  authorizeRoles('HOSPITAL_ADMIN', 'SUPER_ADMIN'),
  [
    body('availableBeds').optional().isInt({ min: 0 }).withMessage('Available beds must be >= 0'),
    body('totalBeds').optional().isInt({ min: 0 }).withMessage('Total beds must be >= 0'),
    body('emergencyReadiness')
      .optional()
      .isIn(HOSPITAL_READINESS)
      .withMessage('Invalid readiness value')
  ],
  validate,
  updateHospitalReadiness
);

router.patch(
  '/:id/location',
  protect,
  authorizeRoles('HOSPITAL_ADMIN', 'SUPER_ADMIN'),
  [
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
    body('address').optional().trim().notEmpty().withMessage('Address cannot be empty')
  ],
  validate,
  updateHospitalLocation
);

module.exports = router;
