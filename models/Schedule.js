const db = require('../config/database');

exports.between = async (userId, from, to) => (await db.query(
  `SELECT s.*, (SELECT COUNT(*) FROM schedule_exercises WHERE schedule_id=s.id) exercise_count
   FROM workout_schedules s WHERE user_id=? AND workout_date BETWEEN ? AND ? ORDER BY workout_date, start_time`,
  [userId, from, to]))[0];
exports.find = async (id, userId) =>
  (await db.query('SELECT * FROM workout_schedules WHERE id=? AND user_id=?', [id, userId]))[0][0];
exports.create = async (data) => (await db.query('INSERT INTO workout_schedules SET ?', [data]))[0].insertId;
exports.update = (id, userId, data) => db.query('UPDATE workout_schedules SET ? WHERE id=? AND user_id=?', [data, id, userId]);
exports.remove = (id, userId) => db.query('DELETE FROM workout_schedules WHERE id=? AND user_id=?', [id, userId]);
exports.exercises = async (scheduleId) => (await db.query(
  `SELECT se.*, e.name, e.muscle_group FROM schedule_exercises se JOIN exercises e ON e.id=se.exercise_id
   WHERE schedule_id=? ORDER BY se.id`, [scheduleId]))[0];
exports.setExercises = async (scheduleId, rows) => {
  await db.query('DELETE FROM schedule_exercises WHERE schedule_id=?', [scheduleId]);
  if (rows.length) await db.query('INSERT INTO schedule_exercises (schedule_id,exercise_id,sets,reps) VALUES ?', [rows.map((r) => [scheduleId, ...r])]);
};
