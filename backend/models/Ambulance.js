const mongoose = require('mongoose');

const AMBULANCE_STATUSES = [
  'AVAILABLE',
  'ASSIGNED',
  'DISPATCHED',
  'ARRIVED',
  'TRANSPORTING',
  'COMPLETED'
];

const ambulanceSchema = new mongoose.Schema(
  {
    vehicleNumber: {
      type: String,
      required: [true, 'Vehicle registration number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      index: true
    },
    driverName: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true
    },
    operatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    currentLocation: {
      latitude: {
        type: Number,
        required: [true, 'Current latitude is required'],
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        required: [true, 'Current longitude is required'],
        min: -180,
        max: 180
      },
      updatedAt: {
        type: Date,
        default: Date.now
      }
    },
    availabilityStatus: {
      type: String,
      enum: AMBULANCE_STATUSES,
      default: 'AVAILABLE',
      index: true
    },
    assignedAccident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accident',
      default: null
    }
  },
  {
    timestamps: true
  }
);

ambulanceSchema.index({ 'currentLocation.latitude': 1, 'currentLocation.longitude': 1 });

module.exports = {
  Ambulance: mongoose.model('Ambulance', ambulanceSchema),
  AMBULANCE_STATUSES
};
