const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: true,
    minVersion: 'TLSv1.2'
  },
  waitForConnections: true,
  connectionLimit: 5, // TiDB Cloud free tier limits
  queueLimit: 0
});

module.exports = { pool };
