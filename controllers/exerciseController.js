const Exercise = require('../models/Exercise');

const MUSCLES = ['Ngực', 'Lưng', 'Vai', 'Tay trước', 'Tay sau', 'Cẳng tay', 'Chân', 'Core', 'Toàn thân'];

exports.index = async (req, res) => {
  const q = String(req.query.q || '');
  const muscle = String(req.query.muscle || '');
  res.render('exercises/index', { q, muscle, MUSCLES, exercises: await Exercise.list(req.user.id, q, muscle) });
};

exports.show = async (req, res, next) => {
  const exercise = await Exercise.find(req.params.id, req.user.id);
  if (!exercise) return next();
  const substitutes = (await Exercise.list(req.user.id, '', exercise.muscle_group)).filter((e) => e.id !== exercise.id);
  res.render('exercises/show', { exercise, substitutes });
};

exports.newForm = (req, res) => res.render('exercises/form', { exercise: {}, MUSCLES, error: '' });

exports.editForm = async (req, res, next) => {
  const exercise = await Exercise.find(req.params.id, req.user.id);
  if (!exercise || exercise.user_id !== req.user.id) return next();
  res.render('exercises/form', { exercise, MUSCLES, error: '' });
};

exports.save = async (req, res) => {
  const b = req.body;
  const text = (v, n) => String(v || '').trim().slice(0, n);
  const data = {
    name: text(b.name, 120),
    muscle_group: MUSCLES.includes(b.muscle_group) ? b.muscle_group : MUSCLES[0],
    secondary_muscle: text(b.secondary_muscle, 100),
    equipment: text(b.equipment, 100),
    instructions: text(b.instructions, 3000),
    media_url: /^https?:\/\//i.test(b.media_url || '') ? text(b.media_url, 500) : null,
    suggested_sets: Math.max(1, parseInt(b.suggested_sets, 10) || 3),
    suggested_reps: Math.max(1, parseInt(b.suggested_reps, 10) || 10),
  };
  if (!data.name) return res.render('exercises/form', { exercise: { ...data, id: req.params.id }, MUSCLES, error: 'Vui lòng nhập tên bài tập.' });
  if (req.params.id) await Exercise.update(req.params.id, req.user.id, data);
  else await Exercise.create({ ...data, user_id: req.user.id });
  res.redirect('/exercises');
};

exports.remove = async (req, res) => {
  await Exercise.remove(req.params.id, req.user.id);
  res.redirect('/exercises');
};
