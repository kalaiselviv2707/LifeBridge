const express = require('express');
const { body } = require('express-validator');
const {
  reportAccident,
  getAccidents,
  getAccidentById,
  updateAccidentStatus
} = require('../controllers/accidentController');
const { protect, optionalAuth, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const { ACCIDENT_TYPES, URGENCY_LEVELS, ACCIDENT_STATUSES } = require('../models/Accident');

const router = express.Router();

router.post(
  '/',
  optionalAuth,
  upload.array('images', 4),
  [
    body('accidentType').isIn(ACCIDENT_TYPES).withMessage('Valid accident type is required'),
    body('description').trim().notEmpty().withMessage('Accident description is required'),
    body('injuredCount').isInt({ min: 0, max: 500 }).withMessage('Valid injured count is required'),
    body('reportedUrgency').optional().isIn(URGENCY_LEVELS).withMessage('Invalid urgency level'),
    body('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
    body('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
    body('reporterPhone').trim().notEmpty().withMessage('Reporter contact phone is required')
  ],
  validate,
  reportAccident
);

router.get('/', protect, getAccidents);
router.get('/:id', protect, getAccidentById);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('SUPER_ADMIN', 'AMBULANCE_OPERATOR', 'HOSPITAL_ADMIN'),
  [body('status').isIn(ACCIDENT_STATUSES).withMessage('Invalid accident status')],
  validate,
  updateAccidentStatus
);

module.exports = router;
