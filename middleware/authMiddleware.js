const User = require('../models/User');
const Schedule = require('../models/Schedule');
const Notification = require('../models/Notification');
const { today } = require('../models/dates');

exports.requireLogin = async (req, res, next) => {
  const user = req.session.userId && await User.findById(req.session.userId);
  if (!user) return res.redirect('/login');
  req.user = res.locals.user = user;
  await Notification.refresh(user.id);
  res.locals.unread = await Notification.unread(user.id);
  res.locals.todayList = (await Schedule.between(user.id, today(), today()))
    .filter((s) => s.status === 'planned')
    .map((s) => ({ id: s.id, title: s.title, time: s.start_time }));
  next();
};
