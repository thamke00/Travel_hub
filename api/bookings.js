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
      let query = `
        SELECT b.*, p.name as package_name, p.dest as destination
        FROM bookings b 
        JOIN packages p ON b.package_id = p.id
      `;
      let params = [];
      
      const emailObj = new URL(req.url, 'http://localhost').searchParams.get('email');
      
      if (emailObj) {
        query += ` WHERE b.guest_email = ?`;
        params.push(emailObj);
      }
      
      query += ` ORDER BY b.created_at DESC`;
      
      const [rows] = await pool.query(query, params);
      res.status(200).json(rows);
    }  
    else if (req.method === 'POST') {
      const b = req.body;
      
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        
        // Ensure there are enough seats before booking
        const [rows] = await connection.query('SELECT seats, booked FROM packages WHERE id = ? FOR UPDATE', [b.package_id]);
        if (rows.length === 0) throw new Error('Package not found');
        if (rows[0].booked + b.travelers > rows[0].seats) throw new Error('Not enough seats available');

        // Insert booking
        const [result] = await connection.query(
          `INSERT INTO bookings (package_id, guest_name, guest_email, phone, travelers, travel_date, special_requests, total_price) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [b.package_id, b.guest_name, b.guest_email, b.phone, b.travelers, b.travel_date, b.special_requests, b.total_price]
        );
        
        // Update package booked count
        await connection.query(
          'UPDATE packages SET booked = booked + ? WHERE id = ?', 
          [b.travelers, b.package_id]
        );

        await connection.commit();
        res.status(201).json({ id: result.insertId, message: 'Booking successful' });
      } catch (err) {
        await connection.rollback();
        throw err;
      } finally {
        connection.release();
      }
    }
    else {
      res.status(405).json({ error: 'Method not allowed' });
    }
  } catch (err) {
    console.error('API Error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
