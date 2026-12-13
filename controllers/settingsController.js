const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const GOALS = ['Tăng cơ', 'Giảm mỡ', 'Tăng sức mạnh', 'Cải thiện sức bền', 'Duy trì thể lực'];
const LEVELS = ['Mới bắt đầu', 'Trung cấp', 'Nâng cao'];
const show = (res, message = '', error = '') => res.render('settings/index', { GOALS, LEVELS, message, error });

exports.index = (req, res) => show(res, req.query.saved ? 'Đã lưu thay đổi.' : '');

exports.save = async (req, res) => {
  const b = req.body;
  const num = (v, min, max) => (v && Number(v) >= min && Number(v) <= max ? Number(v) : null);
  const data = {
    name: String(b.name || '').trim().slice(0, 100) || req.user.name,
    age: num(b.age, 10, 100),
    height_cm: num(b.height_cm, 100, 250),
    weight_kg: num(b.weight_kg, 20, 400),
    target_weight_kg: num(b.target_weight_kg, 20, 400),
    weekly_goal: num(b.weekly_goal, 1, 7) || 4,
    goal: GOALS.includes(b.goal) ? b.goal : GOALS[0],
    experience: LEVELS.includes(b.experience) ? b.experience : LEVELS[0],
  };
  if (req.file) {
    data.avatar = `/uploads/${req.file.filename}`;
    if (req.user.avatar) fs.rm(path.join(__dirname, '../public', req.user.avatar), { force: true }, () => {});
  }
  await User.update(req.user.id, data);
  res.redirect('/settings?saved=1');
};

exports.password = async (req, res) => {
  const { current = '', next = '' } = req.body;
  if (!(await bcrypt.compare(String(current), req.user.password_hash))) return show(res, '', 'Mật khẩu hiện tại không đúng.');
  if (String(next).length < 6) return show(res, '', 'Mật khẩu mới cần ít nhất 6 ký tự.');
  await User.update(req.user.id, { password_hash: await bcrypt.hash(String(next), 10) });
  show(res, 'Đã đổi mật khẩu.');
};
