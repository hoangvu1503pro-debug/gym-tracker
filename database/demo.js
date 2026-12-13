// Tạo tài khoản mẫu demo@gym.vn / 123456 với dữ liệu 4 tuần
const bcrypt = require('bcryptjs');
const db = require('../config/database');
const { addDays, today } = require('../models/dates');

(async () => {
  await db.query('DELETE FROM users WHERE email = ?', ['demo@gym.vn']);
  const [u] = await db.query(
    'INSERT INTO users (name,email,password_hash,age,height_cm,weight_kg,target_weight_kg) VALUES (?,?,?,?,?,?,?)',
    ['Bạn Demo', 'demo@gym.vn', await bcrypt.hash('123456', 10), 22, 170, 65, 68]
  );
  const [ex] = await db.query('SELECT id,name FROM exercises WHERE user_id IS NULL');
  const id = (n) => ex.find((e) => e.name === n).id;
  const plan = [
    [0, 'Pull – Lưng, tay trước', 'Lưng', ['Barbell Row', 'Lat Pulldown', 'Bicep Curl']],
    [1, 'Push – Ngực, vai, tay sau', 'Ngực', ['Bench Press', 'Overhead Press', 'Tricep Pushdown']],
    [3, 'Armwrestling', 'Cẳng tay', ['Wrist Curl', 'Pronation (Armwrestling)', 'Hammer Curl']],
    [4, 'Legs – Chân', 'Chân', ['Squat', 'Romanian Deadlift', 'Leg Press']],
    [5, 'Calisthenics', 'Lưng', ['Pull Up', 'Dips', 'Push Up']],
  ];
  const now = today();
  const monday = addDays(now, -((new Date(now + 'T00:00').getDay() + 6) % 7));
  for (let week = -3; week <= 0; week++) {
    for (const [day, title, group, names] of plan) {
      const date = addDays(monday, week * 7 + day);
      const past = date < now;
      const [s] = await db.query(
        'INSERT INTO workout_schedules (user_id,title,muscle_group,workout_date,start_time,end_time,status) VALUES (?,?,?,?,?,?,?)',
        [u.insertId, title, group, date, '18:00', '19:15', past ? 'done' : 'planned']
      );
      for (const n of names) await db.query('INSERT INTO schedule_exercises (schedule_id,exercise_id,sets,reps) VALUES (?,?,3,10)', [s.insertId, id(n)]);
      if (!past) continue;
      const [w] = await db.query(
        'INSERT INTO workout_sessions (user_id,schedule_id,title,started_at,ended_at) VALUES (?,?,?,?,?)',
        [u.insertId, s.insertId, title, `${date} 18:00:00`, `${date} 19:05:00`]
      );
      for (const n of names) {
        for (let k = 0; k < 3; k++) {
          await db.query('INSERT INTO workout_sets (session_id,exercise_id,weight_kg,reps) VALUES (?,?,?,?)', [w.insertId, id(n), 30 + (week + 3) * 2.5 + k * 5, 12 - k * 2]);
        }
      }
    }
    await db.query('INSERT IGNORE INTO progress (user_id,recorded_on,weight_kg) VALUES (?,?,?)', [u.insertId, addDays(now, week * 7), 65 + week * 0.4]);
  }
  console.log('Đã tạo tài khoản demo@gym.vn / mật khẩu 123456');
  await db.end();
})().catch((e) => { console.error('Lỗi:', e.message || e.code); process.exit(1); });
