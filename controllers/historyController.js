const Workout = require('../models/Workout');
const { isDate, today } = require('../models/dates');

exports.index = async (req, res) => {
  const from = isDate(req.query.from) ? req.query.from : '2000-01-01';
  const to = isDate(req.query.to) ? req.query.to : today();
  res.render('history/index', { from: req.query.from || '', to: req.query.to || '', sessions: await Workout.history(req.user.id, from, to) });
};

exports.show = async (req, res, next) => {
  const session = await Workout.find(req.params.id, req.user.id);
  if (!session) return next();
  const sets = await Workout.sets(session.id);
  const groups = {};
  for (const s of sets) (groups[s.name] = groups[s.name] || []).push(s);
  res.render('history/show', { session, groups, volume: sets.reduce((a, s) => a + s.weight_kg * s.reps, 0) });
};

exports.remove = async (req, res) => {
  await Workout.remove(req.params.id, req.user.id);
  res.redirect('/history');
};
