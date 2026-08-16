const { pool } = require('../lib/db');

module.exports = async function handler(req, res) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  try {
    if (req.method === 'GET') {
      const [rows] = await pool.query('SELECT * FROM packages');
      res.status(200).json(rows);
    } 
    else if (req.method === 'POST') {
      const pkg = req.body;
      const [result] = await pool.query(
        `INSERT INTO packages (name, dest, days, price, emoji, gc, rating, reviews, description, seats) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [pkg.name, pkg.dest, pkg.days, pkg.price, pkg.emoji, pkg.gc, pkg.rating, pkg.reviews, pkg.description, pkg.seats]
      );
      res.status(201).json({ id: result.insertId, ...pkg });
    }
    else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error('API Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
