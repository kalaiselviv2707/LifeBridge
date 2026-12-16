const { Notification } = require('../models/Notification');

let ioInstance = null;

const setSocketIO = (io) => {
  ioInstance = io;
};

const getSocketIO = () => ioInstance;

/**
 * Persist a notification in MongoDB and emit it in real time via Socket.IO.
 */
const createAndEmitNotification = async ({
  recipientId = null,
  recipientRole = null,
  title,
  message,
  type = 'SYSTEM',
  relatedId = null,
  event = 'notification:new',
  payload = {}
}) => {
  const notification = await Notification.create({
    recipientId,
    recipientRole,
    title,
    message,
    type,
    relatedId
  });

  if (ioInstance) {
    const socketPayload = {
      notification,
      ...payload
    };

    if (recipientId) {
      ioInstance.to(`user:${recipientId.toString()}`).emit(event, socketPayload);
    }
    if (recipientRole) {
      ioInstance.to(`role:${recipientRole}`).emit(event, socketPayload);
    }
    if (!recipientId && !recipientRole) {
      ioInstance.emit(event, socketPayload);
    }
  }

  return notification;
};

module.exports = {
  setSocketIO,
  getSocketIO,
  createAndEmitNotification
};
