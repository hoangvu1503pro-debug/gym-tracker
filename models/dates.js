// Ngày giờ theo múi giờ của máy chạy web, dạng chuỗi YYYY-MM-DD
const pad = (n) => String(n).padStart(2, '0');
const format = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => new Date(`${s}T00:00:00`);
const today = () => format(new Date());
const now = () => { const d = new Date(); return `${format(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return format(d); };
const weekStart = (s) => addDays(s, -((parse(s).getDay() + 6) % 7));
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(parse(s).getTime()) && format(parse(s)) === s;
const vn = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');
const dayName = (s) => ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][parse(s).getDay()];
module.exports = { format, parse, today, now, addDays, weekStart, isDate, vn, dayName };
