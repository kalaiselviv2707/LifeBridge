const express = require('express');
const {
  getDashboardStats,
  getAccidentAnalytics,
  getHotspots
} = require('../controllers/analyticsController');
const { protect, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.get(
  '/dashboard',
  protect,
  authorizeRoles('SUPER_ADMIN', 'AMBULANCE_OPERATOR', 'HOSPITAL_ADMIN'),
  getDashboardStats
);

router.get(
  '/accidents',
  protect,
  authorizeRoles('SUPER_ADMIN'),
  getAccidentAnalytics
);

router.get(
  '/hotspots',
  protect,
  authorizeRoles('SUPER_ADMIN'),
  getHotspots
);

module.exports = router;
