require('dotenv').config();
const mysql = require('mysql2/promise');

const host = process.env.DB_HOST || '127.0.0.1';
// MySQL 8+ yêu cầu khóa công khai khi đăng nhập không TLS: chỉ cho phép với máy của mình
const allowPublicKeyRetrieval = ['127.0.0.1', 'localhost', '::1'].includes(host);

module.exports = mysql.createPool({
  host,
  allowPublicKeyRetrieval,
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gym_tracker',
  dateStrings: true,
  decimalNumbers: true,
});
