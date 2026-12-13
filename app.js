require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const dates = require('./models/dates');
const { requireLogin } = require('./middleware/authMiddleware');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/vendor', express.static(path.join(__dirname, 'node_modules/chart.js/dist')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'gym-tracker-local',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 3600 * 1000 },
}));
app.use((req, res, next) => {
  Object.assign(res.locals, { path: req.path, user: null, unread: 0, todayList: [], ...dates });
  req.body = req.body || {};
  next();
});

app.use(require('./routes/authRoutes'));
app.use(requireLogin);
app.use('/', require('./routes/dashboardRoutes'));
app.use('/schedules', require('./routes/scheduleRoutes'));
app.use('/exercises', require('./routes/exerciseRoutes'));
app.use('/workouts', require('./routes/workoutRoutes'));
app.use('/progress', require('./routes/progressRoutes'));
app.use('/history', require('./routes/historyRoutes'));
app.use('/notifications', require('./routes/notificationRoutes'));
app.use('/settings', require('./routes/settingsRoutes'));

app.use((req, res) => res.status(404).render('error', { message: 'Không tìm thấy trang.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('error', { message: 'Có lỗi xảy ra. Xem chi tiết trong terminal.' });
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Gym Tracker đang chạy tại http://localhost:${port}`));
