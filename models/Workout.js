const db = require('../config/database');

exports.active = async (userId) => (await db.query(
  'SELECT * FROM workout_sessions WHERE user_id=? AND ended_at IS NULL ORDER BY id DESC LIMIT 1', [userId]))[0][0];
exports.find = async (id, userId) =>
  (await db.query('SELECT * FROM workout_sessions WHERE id=? AND user_id=?', [id, userId]))[0][0];
exports.create = async (data) => (await db.query('INSERT INTO workout_sessions SET ?', [data]))[0].insertId;
exports.sets = async (sessionId) => (await db.query(
  `SELECT ws.*, e.name, e.muscle_group FROM workout_sets ws JOIN exercises e ON e.id=ws.exercise_id
   WHERE session_id=? ORDER BY ws.id`, [sessionId]))[0];
exports.addSet = (data) => db.query('INSERT INTO workout_sets SET ?', [data]);
exports.removeSet = (setId, sessionId) => db.query('DELETE FROM workout_sets WHERE id=? AND session_id=?', [setId, sessionId]);
exports.finish = (id, endedAt, note) => db.query('UPDATE workout_sessions SET ended_at=?, note=? WHERE id=?', [endedAt, note, id]);
exports.remove = (id, userId) => db.query('DELETE FROM workout_sessions WHERE id=? AND user_id=?', [id, userId]);

// Các hiệp của lần tập gần nhất (đã kết thúc) cho một bài
exports.lastSets = async (userId, exerciseId) => (await db.query(
  `SELECT weight_kg, reps FROM workout_sets WHERE exercise_id=? AND session_id=(
     SELECT s.id FROM workout_sessions s JOIN workout_sets x ON x.session_id=s.id
     WHERE s.user_id=? AND s.ended_at IS NOT NULL AND x.exercise_id=? ORDER BY s.started_at DESC LIMIT 1)
   ORDER BY id`, [exerciseId, userId, exerciseId]))[0];

exports.history = async (userId, from, to) => (await db.query(
  `SELECT s.*, TIMESTAMPDIFF(MINUTE, s.started_at, s.ended_at) minutes,
     COUNT(w.id) set_count, COALESCE(SUM(w.weight_kg*w.reps),0) volume
   FROM workout_sessions s LEFT JOIN workout_sets w ON w.session_id=s.id
   WHERE s.user_id=? AND s.ended_at IS NOT NULL AND DATE(s.started_at) BETWEEN ? AND ?
   GROUP BY s.id ORDER BY s.started_at DESC`, [userId, from, to]))[0];
