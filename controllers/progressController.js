const Progress = require('../models/Progress');
const User = require('../models/User');
const stats = require('../models/stats');
const { isDate, today } = require('../models/dates');

exports.index = async (req, res) => {
  const id = req.user.id;
  const [weights, weekly, records, recovery, streak] = await Promise.all([
    Progress.list(id), stats.weekly(id), Progress.records(id), Progress.recovery(id), stats.streak(id),
  ]);
  let goalPercent = null;
  const target = req.user.target_weight_kg;
  if (target && weights.length) {
    const start = weights[0].weight_kg;
    const current = weights[weights.length - 1].weight_kg;
    goalPercent = start === target ? 100 : Math.round(Math.max(0, Math.min(1, (current - start) / (target - start))) * 100);
    if (current === target) goalPercent = 100;
  }
  res.render('progress/index', { weights, weekly, records, recovery, streak, goalPercent });
};

exports.save = async (req, res) => {
  const b = req.body;
  const num = (v, min, max) => (v && Number(v) >= min && Number(v) <= max ? Number(v) : null);
  const weight = num(b.weight_kg, 20, 400);
  if (weight && isDate(b.recorded_on) && b.recorded_on <= today()) {
    await Progress.save(req.user.id, b.recorded_on, weight, num(b.body_fat, 1, 70), num(b.waist_cm, 30, 250));
    const all = await Progress.list(req.user.id);
    await User.update(req.user.id, { weight_kg: all[all.length - 1].weight_kg });
  }
  res.redirect('/progress');
};

exports.remove = async (req, res) => {
  await Progress.remove(req.params.id, req.user.id);
  res.redirect('/progress');
};
