// Tạo database, bảng và danh sách bài tập mẫu (không cần MySQL Workbench)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const exercises = require('./exercises');

(async () => {
  const { DB_HOST = '127.0.0.1', DB_PORT = 3306, DB_USER = 'root', DB_PASSWORD = '', DB_NAME = 'gym_tracker' } = process.env;
  const db = await mysql.createConnection({ host: DB_HOST, port: DB_PORT, user: DB_USER, password: DB_PASSWORD, multipleStatements: true,
    allowPublicKeyRetrieval: ['127.0.0.1', 'localhost', '::1'].includes(DB_HOST) });
  const name = mysql.escapeId(DB_NAME);
  await db.query(`CREATE DATABASE IF NOT EXISTS ${name} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE ${name};`);
  await db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
  const [[{ total }]] = await db.query('SELECT COUNT(*) total FROM exercises WHERE user_id IS NULL');
  if (!total) {
    await db.query('INSERT INTO exercises (name, muscle_group, secondary_muscle, equipment, instructions, suggested_sets, suggested_reps) VALUES ?', [exercises]);
  }
  await db.end();
  console.log(`Đã tạo xong database "${DB_NAME}".`);
})().catch((e) => {
  console.error('Lỗi tạo database:', e.message || e.code);
  console.error('Hãy kiểm tra MySQL đang chạy và thông tin trong file .env');
  process.exit(1);
});
