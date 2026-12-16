const mongoose = require('mongoose');

const ASSIGNMENT_STATUSES = [
  'ASSIGNED',
  'DISPATCHED',
  'ARRIVED',
  'TRANSPORTING',
  'COMPLETED',
  'CANCELLED'
];

const assignmentSchema = new mongoose.Schema(
  {
    accidentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Accident',
      required: true,
      index: true
    },
    ambulanceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Ambulance',
      required: true,
      index: true
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hospital',
      required: true,
      index: true
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    assignedAt: {
      type: Date,
      default: Date.now
    },
    dispatchedAt: {
      type: Date,
      default: null
    },
    arrivedAt: {
      type: Date,
      default: null
    },
    completedAt: {
      type: Date,
      default: null
    },
    estimatedArrival: {
      minutesToAccident: { type: Number, default: null },
      minutesToHospital: { type: Number, default: null },
      totalEstimatedMinutes: { type: Number, default: null },
      etaTimestamp: { type: Date, default: null }
    },
    recommendationScore: {
      ambulanceDistanceKm: Number,
      hospitalDistanceKm: Number,
      hospitalScore: Number,
      weightsUsed: mongoose.Schema.Types.Mixed,
      notes: String
    },
    assignmentStatus: {
      type: String,
      enum: ASSIGNMENT_STATUSES,
      default: 'ASSIGNED',
      index: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = {
  Assignment: mongoose.model('Assignment', assignmentSchema),
  ASSIGNMENT_STATUSES
};
