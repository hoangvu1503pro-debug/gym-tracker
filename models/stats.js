const Workout = require('./Workout');
const Progress = require('./Progress');
const { today, addDays, weekStart, vn } = require('./dates');

// Số liệu 8 tuần gần nhất
exports.weekly = async (userId) => {
  const first = addDays(weekStart(today()), -49);
  const sessions = await Workout.history(userId, first, today());
  return Array.from({ length: 8 }, (_, i) => {
    const from = addDays(first, i * 7);
    const rows = sessions.filter((s) => weekStart(s.started_at.slice(0, 10)) === from);
    return {
      label: vn(from).slice(0, 5),
      sessions: rows.length,
      minutes: rows.reduce((a, s) => a + s.minutes, 0),
      volume: Math.round(rows.reduce((a, s) => a + Number(s.volume), 0)),
    };
  });
};

// Chuỗi ngày tập liên tiếp (tính đến hôm nay hoặc hôm qua)
exports.streak = async (userId) => {
  const dates = new Set(await Progress.sessionDates(userId));
  let day = dates.has(today()) ? today() : addDays(today(), -1);
  let count = 0;
  while (dates.has(day)) { count++; day = addDays(day, -1); }
  return count;
};
