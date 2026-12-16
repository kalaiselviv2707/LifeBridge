const mongoose = require('mongoose');

const ACCIDENT_TYPES = [
  'Two-wheeler accident',
  'Car accident',
  'Pedestrian accident',
  'Multi-vehicle accident',
  'Other'
];

const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const ACCIDENT_STATUSES = [
  'REPORTED',
  'ASSIGNED',
  'DISPATCHED',
  'ARRIVED',
  'TRANSPORTING',
  'COMPLETED',
  'CANCELLED'
];

const accidentSchema = new mongoose.Schema(
  {
    accidentId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    reporterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    reporterContact: {
      name: { type: String, trim: true, default: 'Anonymous Reporter' },
      phone: { type: String, trim: true, required: [true, 'Reporter contact phone is required'] }
    },
    accidentType: {
      type: String,
      enum: ACCIDENT_TYPES,
      required: [true, 'Accident type is required'],
      index: true
    },
    description: {
      type: String,
      required: [true, 'Accident description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    injuredCount: {
      type: Number,
      required: [true, 'Estimated injured count is required'],
      min: [0, 'Injured count cannot be negative'],
      max: [500, 'Injured count seems too high']
    },
    reportedUrgency: {
      type: String,
      enum: URGENCY_LEVELS,
      default: 'HIGH',
      index: true
    },
    location: {
      latitude: {
        type: Number,
        required: [true, 'Latitude is required'],
        min: [-90, 'Invalid latitude'],
        max: [90, 'Invalid latitude']
      },
      longitude: {
        type: Number,
        required: [true, 'Longitude is required'],
        min: [-180, 'Invalid longitude'],
        max: [180, 'Invalid longitude']
      },
      address: {
        type: String,
        trim: true,
        default: ''
      }
    },
    images: {
      type: [String],
      default: []
    },
    status: {
      type: String,
      enum: ACCIDENT_STATUSES,
      default: 'REPORTED',
      index: true
    },
    reportedAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    timestamps: true
  }
);

accidentSchema.index({ 'location.latitude': 1, 'location.longitude': 1 });

module.exports = {
  Accident: mongoose.model('Accident', accidentSchema),
  ACCIDENT_TYPES,
  URGENCY_LEVELS,
  ACCIDENT_STATUSES
};
