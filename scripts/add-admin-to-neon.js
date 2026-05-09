const { Client } = require('pg');
const crypto = require('crypto');

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

async function run() {
  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL not set');
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL || 'admin@mail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPass123';
  const adminName = process.env.ADMIN_NAME || 'Admin User';

  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log('Connected to DB');

    // Ensure staff table exists (compatible with import script)
    const createSql = `
      CREATE TABLE IF NOT EXISTS staff (
        id serial PRIMARY KEY,
        email text UNIQUE NOT NULL,
        name text NOT NULL,
        nic text UNIQUE,
        phone text,
        password text NOT NULL,
        role text DEFAULT 'staff',
        department text,
        designation text,
        status text DEFAULT 'active',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    await client.query(createSql);

    // Check existing
    const res = await client.query('SELECT id FROM staff WHERE lower(email)=lower($1) LIMIT 1', [adminEmail]);
    if (res.rowCount) {
      console.log(`Admin user already exists, skipping: ${adminEmail}`);
      await client.end();
      process.exit(0);
    }

    const hashed = sha256(adminPassword);
    await client.query(
      `INSERT INTO staff (email, name, password, role, status, created_at)
       VALUES ($1,$2,$3,$4,$5,NOW())`,
      [adminEmail, adminName, hashed, 'admin', 'active']
    );

    console.log(`Inserted admin: ${adminEmail} (password: ${adminPassword})`);
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Failed to add admin:', err.message || err);
    try { await client.end(); } catch (e) {}
    process.exit(1);
  }
}

run();
