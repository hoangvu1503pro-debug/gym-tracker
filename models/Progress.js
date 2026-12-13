const db = require('../config/database');

exports.list = async (userId) => (await db.query('SELECT * FROM progress WHERE user_id=? ORDER BY recorded_on', [userId]))[0];
exports.save = (userId, date, weight, fat, waist) => db.query(
  `INSERT INTO progress (user_id,recorded_on,weight_kg,body_fat,waist_cm) VALUES (?,?,?,?,?)
   ON DUPLICATE KEY UPDATE weight_kg=VALUES(weight_kg), body_fat=VALUES(body_fat), waist_cm=VALUES(waist_cm)`,
  [userId, date, weight, fat, waist]);
exports.remove = (id, userId) => db.query('DELETE FROM progress WHERE id=? AND user_id=?', [id, userId]);
exports.records = async (userId) => (await db.query(
  `SELECT e.name, MAX(w.weight_kg) max_weight, MAX(w.reps) max_reps, MAX(w.weight_kg*(1+w.reps/30)) est_1rm
   FROM workout_sets w JOIN workout_sessions s ON s.id=w.session_id JOIN exercises e ON e.id=w.exercise_id
   WHERE s.user_id=? AND s.ended_at IS NOT NULL GROUP BY e.id, e.name ORDER BY e.name`, [userId]))[0];
exports.recovery = async (userId) => (await db.query(
  `SELECT e.muscle_group, TIMESTAMPDIFF(HOUR, MAX(s.started_at), ?) hours
   FROM workout_sets w JOIN workout_sessions s ON s.id=w.session_id JOIN exercises e ON e.id=w.exercise_id
   WHERE s.user_id=? GROUP BY e.muscle_group ORDER BY hours`, [require('./dates').now(), userId]))[0];
exports.sessionDates = async (userId) => (await db.query(
  'SELECT DISTINCT DATE(started_at) d FROM workout_sessions WHERE user_id=? AND ended_at IS NOT NULL ORDER BY d DESC', [userId]))[0].map((r) => r.d);
