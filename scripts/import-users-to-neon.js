const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function run() {
  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL not set');
    process.exit(1);
  }

  const usersFile = path.join(process.cwd(), 'data', 'users.json');
  const users = JSON.parse(fs.readFileSync(usersFile, 'utf8') || '[]');
  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });

  try {
    await client.connect();
    for (const user of users) {
      if (!user.email || !user.password) continue;
      await client.query(
        `INSERT INTO users (email, name, full_name, nic, phone, password, role, status, verified, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
         ON CONFLICT (email) DO UPDATE SET
          password = EXCLUDED.password,
          name = EXCLUDED.name,
          full_name = EXCLUDED.full_name,
          status = EXCLUDED.status,
          verified = EXCLUDED.verified`,
        [
          user.email,
          user.name || user.fullName || null,
          user.fullName || user.name || null,
          user.nic || null,
          user.phone || null,
          user.password,
          user.role || 'citizen',
          user.status || 'ACTIVE',
          !!user.verified,
        ]
      );
      console.log(`imported/updated user: ${user.email}`);
    }
    await client.end();
    console.log('User import complete');
  } catch (error) {
    console.error('User import failed:', error.message || error);
    try { await client.end(); } catch (e) {}
    process.exit(1);
  }
}

run();
