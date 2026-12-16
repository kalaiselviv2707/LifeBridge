const { Notification } = require('../models/Notification');
const ApiError = require('../utils/ApiError');

const getNotifications = async (req, res, next) => {
  try {
    const filter = {
      $or: [
        { recipientId: req.user._id },
        { recipientId: null, recipientRole: req.user.role },
        { recipientId: null, recipientRole: null }
      ]
    };

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({
      ...filter,
      isRead: false
    });

    res.status(200).json({
      success: true,
      unreadCount,
      notifications
    });
  } catch (err) {
    next(err);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return next(new ApiError(404, 'Notification not found.'));
    }

    if (
      notification.recipientId &&
      notification.recipientId.toString() !== req.user._id.toString() &&
      req.user.role !== 'SUPER_ADMIN'
    ) {
      return next(new ApiError(403, 'Not authorized to update this notification.'));
    }

    notification.isRead = true;
    await notification.save();

    res.status(200).json({
      success: true,
      notification
    });
  } catch (err) {
    next(err);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      {
        $or: [
          { recipientId: req.user._id },
          { recipientId: null, recipientRole: req.user.role }
        ],
        isRead: false
      },
      { $set: { isRead: true } }
    );

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read.'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
