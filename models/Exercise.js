const db = require('../config/database');

// Bài tập chung (user_id NULL) + bài tập riêng của người dùng
exports.list = async (userId, q = '', muscle = '') => (await db.query(
  `SELECT * FROM exercises WHERE (user_id IS NULL OR user_id=?) AND name LIKE ? AND (?='' OR muscle_group=?)
   ORDER BY muscle_group, name`, [userId, `%${q}%`, muscle, muscle]))[0];
exports.find = async (id, userId) =>
  (await db.query('SELECT * FROM exercises WHERE id=? AND (user_id IS NULL OR user_id=?)', [id, userId]))[0][0];
exports.create = (data) => db.query('INSERT INTO exercises SET ?', [data]);
exports.update = (id, userId, data) => db.query('UPDATE exercises SET ? WHERE id=? AND user_id=?', [data, id, userId]);
exports.remove = (id, userId) => db.query('DELETE FROM exercises WHERE id=? AND user_id=?', [id, userId]);
