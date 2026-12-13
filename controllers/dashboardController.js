const Schedule = require('../models/Schedule');
const Workout = require('../models/Workout');
const Progress = require('../models/Progress');
const stats = require('../models/stats');
const { today, addDays, weekStart } = require('../models/dates');

exports.index = async (req, res) => {
  const id = req.user.id;
  const from = weekStart(today());
  const to = addDays(from, 6);
  const [week, sessions, weekly, streak, weights, active, upcoming] = await Promise.all([
    Schedule.between(id, from, to), Workout.history(id, from, to), stats.weekly(id),
    stats.streak(id), Progress.list(id), Workout.active(id), Schedule.between(id, today(), addDays(today(), 30)),
  ]);
  const next = upcoming.find((s) => s.status === 'planned');
  const nextExercises = next ? await Schedule.exercises(next.id) : [];
  const minutes = sessions.reduce((a, s) => a + s.minutes, 0);
  const weight = weights.length ? weights[weights.length - 1].weight_kg : req.user.weight_kg;
  res.render('dashboard/index', {
    week, weekly, streak, active, next, nextExercises, minutes, weight,
    todays: week.filter((s) => s.workout_date === today()),
    done: sessions.length,
    remaining: week.filter((s) => s.status === 'planned' && s.workout_date >= today()).length,
    // Ước tính: MET 5 cho tập tạ
    calories: Math.round(5 * (weight || 65) * minutes / 60),
    percent: Math.min(100, Math.round(sessions.length / req.user.weekly_goal * 100)),
  });
};
