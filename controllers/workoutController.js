const Workout = require('../models/Workout');
const Schedule = require('../models/Schedule');
const Exercise = require('../models/Exercise');
const { today, now, addDays } = require('../models/dates');

// Gợi ý: nếu mọi hiệp nặng nhất lần trước đạt đủ số lần đề xuất thì tăng 2.5 kg
function suggest(last, targetReps) {
  if (!last.length) return null;
  const max = Math.max(...last.map((s) => s.weight_kg));
  if (!max) return null;
  const ok = last.filter((s) => s.weight_kg === max).every((s) => s.reps >= targetReps);
  return ok ? max + 2.5 : max;
}

exports.index = async (req, res) => {
  const session = await Workout.active(req.user.id);
  if (!session) {
    const upcoming = (await Schedule.between(req.user.id, today(), addDays(today(), 7))).filter((s) => s.status === 'planned');
    return res.render('workouts/start', { upcoming });
  }
  const sets = await Workout.sets(session.id);
  const exercises = await Exercise.list(req.user.id);
  const planned = session.schedule_id ? await Schedule.exercises(session.schedule_id) : [];
  const ids = [...new Set([...planned.map((p) => p.exercise_id), ...sets.map((s) => s.exercise_id), Number(req.query.add)])];
  const blocks = [];
  for (const id of ids) {
    const exercise = exercises.find((e) => e.id === id);
    if (!exercise) continue;
    const plan = planned.find((p) => p.exercise_id === id);
    const target = plan || { sets: exercise.suggested_sets, reps: exercise.suggested_reps };
    const done = sets.filter((s) => s.exercise_id === id);
    const last = await Workout.lastSets(req.user.id, id);
    const prev = done[done.length - 1] || last[0];
    blocks.push({ exercise, target, done, last, suggestion: suggest(last, target.reps), weight: prev ? prev.weight_kg : 0 });
  }
  res.render('workouts/active', { session, blocks, exercises });
};

exports.start = async (req, res) => {
  if (!(await Workout.active(req.user.id))) {
    const schedule = req.body.schedule_id ? await Schedule.find(req.body.schedule_id, req.user.id) : null;
    await Workout.create({
      user_id: req.user.id,
      schedule_id: schedule ? schedule.id : null,
      title: schedule ? schedule.title : String(req.body.title || '').trim().slice(0, 150) || 'Buổi tập tự do',
      started_at: now(),
    });
  }
  res.redirect('/workouts');
};

exports.addSet = async (req, res) => {
  const session = await Workout.active(req.user.id);
  const exercise = session && await Exercise.find(req.body.exercise_id, req.user.id);
  const reps = parseInt(req.body.reps, 10);
  const weight = Number(req.body.weight_kg || 0);
  if (!exercise || !(reps > 0 && reps <= 1000) || !(weight >= 0 && weight <= 1000)) return res.redirect('/workouts');
  const rest = Math.min(900, Math.max(0, parseInt(req.body.rest_seconds, 10) || 0));
  await Workout.addSet({ session_id: session.id, exercise_id: exercise.id, weight_kg: weight, reps, rest_seconds: rest });
  res.redirect(`/workouts?add=${exercise.id}&rest=${rest}#ex-${exercise.id}`);
};

exports.removeSet = async (req, res) => {
  const session = await Workout.active(req.user.id);
  if (session) await Workout.removeSet(req.params.id, session.id);
  res.redirect('/workouts');
};

exports.finish = async (req, res) => {
  const session = await Workout.active(req.user.id);
  if (!session) return res.redirect('/workouts');
  await Workout.finish(session.id, now(), String(req.body.note || '').trim().slice(0, 2000));
  if (session.schedule_id) await Schedule.update(session.schedule_id, req.user.id, { status: 'done' });
  res.redirect(`/history/${session.id}`);
};

exports.cancel = async (req, res) => {
  const session = await Workout.active(req.user.id);
  if (session) await Workout.remove(session.id, req.user.id);
  res.redirect('/workouts');
};
