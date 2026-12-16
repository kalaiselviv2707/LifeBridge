const express = require('express');
const { body } = require('express-validator');
const { register, login, getProfile, listUsers } = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('role')
      .optional()
      .isIn(['PUBLIC', 'AMBULANCE_OPERATOR', 'HOSPITAL_ADMIN'])
      .withMessage('Invalid role selected')
  ],
  validate,
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  login
);

router.get('/profile', protect, getProfile);
router.get('/users', protect, authorizeRoles('SUPER_ADMIN'), listUsers);

module.exports = router;
