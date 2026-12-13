const Notification = require('../models/Notification');

exports.index = async (req, res) => res.render('notifications/index', { items: await Notification.list(req.user.id) });
exports.readAll = async (req, res) => {
  await Notification.readAll(req.user.id);
  res.redirect('/notifications');
};
