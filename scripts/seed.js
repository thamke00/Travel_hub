require('dotenv').config();
const { pool } = require('../lib/db');

async function seed() {
  try {
    console.log('Connecting to TiDB...');
    
    // Create packages table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS packages (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        dest VARCHAR(100) NOT NULL,
        days INT NOT NULL,
        price INT NOT NULL,
        emoji VARCHAR(10),
        gc VARCHAR(10),
        rating DECIMAL(2,1),
        reviews INT,
        description TEXT,
        seats INT,
        booked INT DEFAULT 0
      );
    `);
    console.log('✅ Created "packages" table');

    // Create bookings table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        package_id INT NOT NULL,
        guest_name VARCHAR(100) NOT NULL,
        guest_email VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        travelers INT NOT NULL,
        travel_date DATE NOT NULL,
        special_requests TEXT,
        total_price INT NOT NULL,
        status VARCHAR(20) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (package_id) REFERENCES packages(id)
      );
    `);
    console.log('✅ Created "bookings" table');

    // Seed dummy packages
    const defaultPackages = [
      ['Goa Beach Holiday', 'Goa', 4, 12999, '🏖️', 'gc-1', 4.9, 312, 'Sun, sand, shacks and the best seafood you will ever taste.', 30, 8],
      ['Kashmir Wonderland', 'Srinagar, Kashmir', 6, 24999, '🏔️', 'gc-2', 4.9, 198, 'Dal Lake, Gulmarg valleys and snowcapped Himalayan peaks.', 20, 5],
      ['Kerala Backwaters', 'Alleppey, Kerala', 5, 16999, '🌿', 'gc-5', 4.8, 241, 'Serene houseboat rides through lush green backwaters.', 25, 10],
      ['Rajasthan Royal Tour', 'Jaipur & Jodhpur, Rajasthan', 7, 21999, '🏯', 'gc-3', 4.8, 276, 'Majestic forts, royal palaces and vibrant desert culture.', 35, 14],
      ['Manali Snow Adventure', 'Manali, Himachal Pradesh', 5, 13999, '⛷️', 'gc-4', 4.7, 189, 'Snow-covered peaks, river rafting and cozy mountain stays.', 28, 12],
      ['Andaman Island Escape', 'Port Blair, Andaman', 6, 27999, '🐠', 'gc-6', 5.0, 134, 'Crystal clear waters, coral reefs and pristine beaches.', 18, 6],
    ];

    // Delete existing rows so we can safely re-seed
    await pool.query('DELETE FROM bookings');
    await pool.query('DELETE FROM packages');
    
    for (const pkg of defaultPackages) {
      await pool.query(
        `INSERT INTO packages (name, dest, days, price, emoji, gc, rating, reviews, description, seats, booked) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        pkg
      );
    }
    console.log('✅ Seeded Indian travel packages!');

  } catch (err) {
    console.error('❌ Error during seeding:', err);
  } finally {
    process.exit();
  }
}

seed();
