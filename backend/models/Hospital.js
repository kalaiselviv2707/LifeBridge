const mongoose = require('mongoose');

const HOSPITAL_READINESS = ['READY', 'LIMITED', 'FULL', 'OFFLINE'];

const hospitalSchema = new mongoose.Schema(
  {
    hospitalName: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      index: true
    },
    address: {
      type: String,
      required: [true, 'Hospital address is required'],
      trim: true
    },
    location: {
      latitude: {
        type: Number,
        required: [true, 'Hospital latitude is required'],
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        required: [true, 'Hospital longitude is required'],
        min: -180,
        max: 180
      }
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    totalBeds: {
      type: Number,
      required: [true, 'Total beds count is required'],
      min: [0, 'Total beds cannot be negative']
    },
    availableBeds: {
      type: Number,
      required: [true, 'Available beds count is required'],
      min: [0, 'Available beds cannot be negative']
    },
    icuAvailability: {
      type: Boolean,
      default: false
    },
    icuBedsAvailable: {
      type: Number,
      default: 0,
      min: 0
    },
    traumaCareAvailability: {
      type: Boolean,
      default: false
    },
    emergencyReadiness: {
      type: String,
      enum: HOSPITAL_READINESS,
      default: 'READY',
      index: true
    },
    contactNumber: {
      type: String,
      required: [true, 'Emergency contact number is required'],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

hospitalSchema.pre('validate', function checkBeds(next) {
  if (this.availableBeds > this.totalBeds) {
    this.invalidate('availableBeds', 'Available beds cannot exceed total beds');
  }
  next();
});

hospitalSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

module.exports = {
  Hospital: mongoose.model('Hospital', hospitalSchema),
  HOSPITAL_READINESS
};
