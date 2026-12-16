const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

const initSocketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('_id role name');
        if (user) {
          socket.user = user;
        }
      }
    } catch (_err) {
      // Allow anonymous public connections for live status if needed, without user rooms
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user._id.toString()}`);
      socket.join(`role:${socket.user.role}`);
    }

    socket.on('disconnect', () => {
      // Socket.IO automatically cleans up rooms on disconnect
    });
  });
};

module.exports = initSocketHandler;
