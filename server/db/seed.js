const { getDb, closeDb } = require('./database');

function seed() {
  console.log('🌱 Seeding database...');
  const db = getDb();

  // Create a demo user
  const stmt = db.prepare(`
    INSERT OR IGNORE INTO users (mobile, name) VALUES (?, ?)
  `);

  stmt.run('9876543210', 'Demo Farmer');
  stmt.run('9999999999', 'Test User');

  console.log('✅ Demo users created');
  console.log('   📱 Mobile: 9876543210 (Demo Farmer)');
  console.log('   📱 Mobile: 9999999999 (Test User)');
  console.log('   🔑 Use any 6-digit OTP to login');
  console.log('');
  console.log('🌾 Database seeded successfully!');

  closeDb();
}

seed();
