const jwt = require('jsonwebtoken');
const { User } = require('../models/User');
const ApiError = require('../utils/ApiError');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return next(new ApiError(409, 'An account with this email already exists.'));
    }

    // Prevent self-registration as SUPER_ADMIN
    const allowedSelfRoles = ['PUBLIC', 'AMBULANCE_OPERATOR', 'HOSPITAL_ADMIN'];
    const assignedRole = allowedSelfRoles.includes(role) ? role : 'PUBLIC';

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: assignedRole
    });

    const token = signToken(user);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new ApiError(401, 'Invalid email or password.'));
    }

    const token = signToken(user);
    const userSafe = user.toJSON();

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: userSafe
    });
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
};

const listUsers = async (_req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: users.length,
      users
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  getProfile,
  listUsers
};
