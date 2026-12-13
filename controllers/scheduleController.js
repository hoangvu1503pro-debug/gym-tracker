const Schedule = require('../models/Schedule');
const Exercise = require('../models/Exercise');
const d = require('../models/dates');

exports.index = async (req, res) => {
  const view = ['day', 'week', 'month'].includes(req.query.view) ? req.query.view : 'week';
  const date = d.isDate(req.query.date) ? req.query.date : d.today();
  let from = date, to = date, prev, next;
  if (view === 'day') { prev = d.addDays(date, -1); next = d.addDays(date, 1); }
  if (view === 'week') { from = d.weekStart(date); to = d.addDays(from, 6); prev = d.addDays(date, -7); next = d.addDays(date, 7); }
  if (view === 'month') {
    const first = `${date.slice(0, 7)}-01`;
    const nextFirst = d.parse(first); nextFirst.setMonth(nextFirst.getMonth() + 1);
    next = d.format(nextFirst);
    prev = `${d.addDays(first, -1).slice(0, 7)}-01`;
    from = d.weekStart(first);
    to = d.addDays(d.weekStart(d.addDays(next, -1)), 6);
  }
  const items = await Schedule.between(req.user.id, from, to);
  const days = [];
  for (let x = from; x <= to; x = d.addDays(x, 1)) days.push({ date: x, items: items.filter((i) => i.workout_date === x) });
  res.render('schedules/index', { view, date, days, prev, next });
};

const showForm = async (req, res, schedule, error = '') => res.render('schedules/form', {
  schedule, error,
  exercises: await Exercise.list(req.user.id),
  rows: schedule.id ? await Schedule.exercises(schedule.id) : [],
});

exports.newForm = (req, res) => showForm(req, res, { workout_date: d.isDate(req.query.date) ? req.query.date : d.today(), start_time: '18:00', end_time: '19:00' });

exports.editForm = async (req, res, next) => {
  const schedule = await Schedule.find(req.params.id, req.user.id);
  if (!schedule) return next();
  showForm(req, res, schedule);
};

exports.save = async (req, res, next) => {
  const b = req.body;
  const id = req.params.id;
  if (id && !(await Schedule.find(id, req.user.id))) return next();
  const data = {
    title: String(b.title || '').trim().slice(0, 150),
    muscle_group: String(b.muscle_group || '').slice(0, 100),
    workout_date: b.workout_date,
    start_time: b.start_time || null,
    end_time: b.end_time || null,
  };
  if (!data.title || !d.isDate(data.workout_date)) return showForm(req, res, { ...data, id }, 'Vui lòng nhập tên lịch và ngày tập.');
  if (data.start_time && data.end_time && data.end_time <= data.start_time) return showForm(req, res, { ...data, id }, 'Giờ kết thúc phải sau giờ bắt đầu.');

  const allowed = new Set((await Exercise.list(req.user.id)).map((e) => String(e.id)));
  const list = (v) => [].concat(v || []);
  const sets = list(b.sets), reps = list(b.reps);
  const rows = list(b.exercise_id)
    .map((x, i) => [x, Math.max(1, parseInt(sets[i], 10) || 3), Math.max(1, parseInt(reps[i], 10) || 10)])
    .filter((r) => allowed.has(r[0]));

  if (id) {
    await Schedule.update(id, req.user.id, data);
    await Schedule.setExercises(id, rows);
  } else {
    const weeks = Math.min(12, Math.max(1, parseInt(b.repeat_weeks, 10) || 1));
    for (let w = 0; w < weeks; w++) {
      const newId = await Schedule.create({ ...data, user_id: req.user.id, workout_date: d.addDays(data.workout_date, w * 7) });
      await Schedule.setExercises(newId, rows);
    }
  }
  res.redirect(`/schedules?date=${data.workout_date}`);
};

exports.status = async (req, res) => {
  if (['planned', 'done', 'missed'].includes(req.body.status)) await Schedule.update(req.params.id, req.user.id, { status: req.body.status });
  res.redirect(req.get('referer') || '/schedules');
};

exports.remove = async (req, res) => {
  await Schedule.remove(req.params.id, req.user.id);
  res.redirect('/schedules');
};
