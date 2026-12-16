const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const ApiError = require('../utils/ApiError');

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

const protect = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) {
      return next(new ApiError(401, 'Authentication required. Please log in.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new ApiError(401, 'User account no longer exists.'));
    }

    req.user = user;
    next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired authentication token.'));
  }
};

/**
 * Attach req.user if a valid Bearer token is supplied, otherwise proceed as anonymous.
 * Used for public accident reporting so both logged-in users and bystanders can report immediately.
 */
const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user) req.user = user;
  } catch (_err) {
    // Ignore invalid optional token and continue as public reporter
  }
  next();
};

const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'You do not have permission to perform this action.'));
  }
  next();
};

module.exports = {
  protect,
  optionalAuth,
  authorizeRoles
};
