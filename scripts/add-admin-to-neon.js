const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const crypto = require('crypto');

function loadEnvFile(fileName) {
  const envPath = path.join(process.cwd(), fileName);
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const equalIndex = trimmed.indexOf('=');
    if (equalIndex === -1) continue;

    const key = trimmed.slice(0, equalIndex).trim();
    const value = trimmed.slice(equalIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

function normalizeDatabaseUrl(connectionString) {
  try {
    const url = new URL(connectionString);
    const sslMode = url.searchParams.get('sslmode');
    const libpqCompat = url.searchParams.get('uselibpqcompat');

    if (!libpqCompat && ['prefer', 'require', 'verify-ca'].includes(sslMode)) {
      url.searchParams.set('sslmode', 'verify-full');
    }

    return url.toString();
  } catch {
    return connectionString;
  }
}

function sha256(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

async function run() {
  loadEnvFile('.env.local');
  loadEnvFile('.env');

  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL not set. Add it to .env.local first.');
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_LOGIN_EMAIL || process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_LOGIN_PASSWORD || process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_LOGIN_NAME || process.env.ADMIN_NAME || 'Admin User';

  if (!adminEmail || !adminPassword) {
    console.error('Set ADMIN_LOGIN_EMAIL and ADMIN_LOGIN_PASSWORD in .env.local.');
    process.exit(1);
  }

  const schemaPath = path.join(process.cwd(), 'db-schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  const client = new Client({
    connectionString: normalizeDatabaseUrl(conn),
    ssl: { rejectUnauthorized: false },
  });

  try {
    await client.connect();
    await client.query(schema);

    const hashed = sha256(adminPassword);
    const { rows } = await client.query(
      `INSERT INTO admins (email, name, password, role, department, designation, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())
       ON CONFLICT (email) DO UPDATE SET
         name = EXCLUDED.name,
         password = EXCLUDED.password,
         role = EXCLUDED.role,
         department = EXCLUDED.department,
         designation = EXCLUDED.designation,
         status = EXCLUDED.status,
         updated_at = NOW()
       RETURNING id, email, name, role, status`,
      [
        adminEmail,
        adminName,
        hashed,
        'admin',
        'Administration',
        'System Administrator',
        'active',
      ]
    );

    console.log('Admin account stored in Neon admins table:');
    console.log(rows[0]);
  } catch (err) {
    console.error('Failed to add admin:', err.stack || err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

run();
