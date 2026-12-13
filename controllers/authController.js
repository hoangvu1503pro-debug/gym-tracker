const bcrypt = require('bcryptjs');
const User = require('../models/User');

const page = (res, mode, error = '', values = {}) => res.render(`auth/${mode}`, { error, values });
const login = (req, res, id) => req.session.regenerate(() => { req.session.userId = id; res.redirect('/'); });

exports.showLogin = (req, res) => page(res, 'login');
exports.showRegister = (req, res) => page(res, 'register');

exports.register = async (req, res) => {
  const name = String(req.body.name || '').trim().slice(0, 100);
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const fail = (m) => page(res, 'register', m, { name, email });
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return fail('Vui lòng nhập họ tên và email hợp lệ.');
  if (password.length < 6) return fail('Mật khẩu cần ít nhất 6 ký tự.');
  if (await User.findByEmail(email)) return fail('Email này đã được đăng ký.');
  login(req, res, await User.create(name, email, await bcrypt.hash(password, 10)));
};

exports.login = async (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = await User.findByEmail(email);
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password_hash))) {
    return page(res, 'login', 'Sai email hoặc mật khẩu.', { email });
  }
  login(req, res, user.id);
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/login'));
