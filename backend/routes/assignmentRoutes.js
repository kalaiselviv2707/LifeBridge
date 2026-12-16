const express = require('express');
const { body } = require('express-validator');
const {
  getRecommendationForAccident,
  createAssignment,
  getAssignments,
  getAssignmentById,
  updateAssignmentStatus
} = require('../controllers/assignmentController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ASSIGNMENT_STATUSES } = require('../models/Assignment');

const router = express.Router();

router.get(
  '/recommend/:accidentId',
  protect,
  authorizeRoles('SUPER_ADMIN', 'AMBULANCE_OPERATOR'),
  getRecommendationForAccident
);

router.post(
  '/',
  protect,
  authorizeRoles('SUPER_ADMIN', 'AMBULANCE_OPERATOR'),
  [body('accidentId').isMongoId().withMessage('Valid accidentId is required')],
  validate,
  createAssignment
);

router.get('/', protect, getAssignments);
router.get('/:id', protect, getAssignmentById);

router.patch(
  '/:id/status',
  protect,
  authorizeRoles('SUPER_ADMIN', 'AMBULANCE_OPERATOR', 'HOSPITAL_ADMIN'),
  [body('assignmentStatus').isIn(ASSIGNMENT_STATUSES).withMessage('Invalid assignment status')],
  validate,
  updateAssignmentStatus
);

module.exports = router;
