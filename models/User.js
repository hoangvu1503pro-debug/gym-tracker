const db = require('../config/database');

exports.findById = async (id) => (await db.query('SELECT * FROM users WHERE id=?', [id]))[0][0];
exports.findByEmail = async (email) => (await db.query('SELECT * FROM users WHERE email=?', [email]))[0][0];
exports.create = async (name, email, hash) =>
  (await db.query('INSERT INTO users (name,email,password_hash) VALUES (?,?,?)', [name, email, hash]))[0].insertId;
exports.update = (id, data) => db.query('UPDATE users SET ? WHERE id=?', [data, id]);
