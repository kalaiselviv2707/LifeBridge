const mongoose = require('mongoose');

const NOTIFICATION_TYPES = [
  'ACCIDENT_REPORTED',
  'AMBULANCE_ASSIGNED',
  'AMBULANCE_DISPATCHED',
  'AMBULANCE_ARRIVED',
  'HOSPITAL_ALERT',
  'STATUS_UPDATED',
  'RESPONSE_COMPLETED',
  'SYSTEM'
];

const notificationSchema = new mongoose.Schema(
  {
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true
    },
    recipientRole: {
      type: String,
      default: null,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      default: 'SYSTEM',
      index: true
    },
    relatedId: {
      type: String,
      default: null
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' }
  }
);

module.exports = {
  Notification: mongoose.model('Notification', notificationSchema),
  NOTIFICATION_TYPES
};
