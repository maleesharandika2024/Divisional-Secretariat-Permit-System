#!/usr/bin/env node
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

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || 'Admin User';

  const staffEmail = process.env.STAFF_EMAIL;
  const staffPassword = process.env.STAFF_PASSWORD;
  const staffName = process.env.STAFF_NAME || 'Staff User';

  if (!adminEmail || !adminPassword) {
    console.error('Please provide ADMIN_EMAIL and ADMIN_PASSWORD environment variables');
    process.exit(1);
  }

  if (!staffEmail || !staffPassword) {
    console.error('Please provide STAFF_EMAIL and STAFF_PASSWORD environment variables');
    process.exit(1);
  }

  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log('Connected to DB');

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

    // Admin
    const adminHashed = sha256(adminPassword);
    const existingAdmin = await client.query('SELECT id FROM staff WHERE lower(email)=lower($1) LIMIT 1', [adminEmail]);
    if (existingAdmin.rowCount) {
      await client.query('UPDATE staff SET password=$1, name=$2, role=$3, status=$4 WHERE id=$5', [adminHashed, adminName, 'admin', 'active', existingAdmin.rows[0].id]);
      console.log(`Updated admin: ${adminEmail}`);
    } else {
      await client.query('INSERT INTO staff (email, name, password, role, status, created_at) VALUES ($1,$2,$3,$4,$5,NOW())', [adminEmail, adminName, adminHashed, 'admin', 'active']);
      console.log(`Inserted admin: ${adminEmail}`);
    }

    // Staff
    const staffHashed = sha256(staffPassword);
    const existingStaff = await client.query('SELECT id FROM staff WHERE lower(email)=lower($1) LIMIT 1', [staffEmail]);
    if (existingStaff.rowCount) {
      await client.query('UPDATE staff SET password=$1, name=$2, role=$3, status=$4 WHERE id=$5', [staffHashed, staffName, 'staff', 'active', existingStaff.rows[0].id]);
      console.log(`Updated staff: ${staffEmail}`);
    } else {
      await client.query('INSERT INTO staff (email, name, password, role, status, created_at) VALUES ($1,$2,$3,$4,$5,NOW())', [staffEmail, staffName, staffHashed, 'staff', 'active']);
      console.log(`Inserted staff: ${staffEmail}`);
    }

    await client.end();
    console.log('Done');
    process.exit(0);
  } catch (err) {
    console.error('Failed:', err.message || err);
    try { await client.end(); } catch (e) {}
    process.exit(1);
  }
}

run();
