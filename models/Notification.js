const db = require('../config/database');
const { today, addDays, vn } = require('./dates');

const add = (userId, key, message) =>
  db.query('INSERT IGNORE INTO notifications (user_id,ref_key,message) VALUES (?,?,?)', [userId, key, message]);

// Sinh thông báo từ lịch tập mỗi khi người dùng mở trang
exports.refresh = async (userId) => {
  const t = today();
  const [rows] = await db.query(
    "SELECT * FROM workout_schedules WHERE user_id=? AND status='planned' AND workout_date BETWEEN ? AND ?",
    [userId, addDays(t, -7), addDays(t, 1)]);
  for (const s of rows) {
    const at = s.start_time ? ` lúc ${s.start_time.slice(0, 5)}` : '';
    if (s.workout_date === t) await add(userId, `today-${s.id}-${t}`, `Hôm nay có lịch tập "${s.title}"${at}.`);
    else if (s.workout_date > t) await add(userId, `tomorrow-${s.id}-${s.workout_date}`, `Ngày mai có lịch tập "${s.title}"${at}.`);
    else await add(userId, `missed-${s.id}-${s.workout_date}`, `Lịch "${s.title}" ngày ${vn(s.workout_date)} chưa hoàn thành. Hãy đánh dấu hoặc dời lịch.`);
  }
  const [[p]] = await db.query('SELECT MAX(recorded_on) last FROM progress WHERE user_id=?', [userId]);
  if (!p.last || p.last <= addDays(t, -7)) await add(userId, `weigh-${t}`, 'Hãy cập nhật cân nặng và tiến độ của bạn.');
};
exports.list = async (userId) =>
  (await db.query('SELECT * FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 50', [userId]))[0];
exports.unread = async (userId) =>
  (await db.query('SELECT COUNT(*) n FROM notifications WHERE user_id=? AND is_read=0', [userId]))[0][0].n;
exports.readAll = (userId) => db.query('UPDATE notifications SET is_read=1 WHERE user_id=?', [userId]);
