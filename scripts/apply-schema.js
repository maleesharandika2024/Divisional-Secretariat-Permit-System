const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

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

async function apply() {
  loadEnvFile('.env.local');
  loadEnvFile('.env');

  const sqlPath = path.join(process.cwd(), 'db-schema.sql');
  if (!fs.existsSync(sqlPath)) {
    console.error('db-schema.sql not found at', sqlPath);
    process.exit(1);
  }

  const sql = fs.readFileSync(sqlPath, 'utf8');
  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL is not set');
    process.exit(1);
  }

  const client = new Client({
    connectionString: conn,
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log('Connecting to', conn.split('@')[1] || 'neon');
    await client.connect();
    console.log('Running schema...');
    await client.query(sql);
    console.log('Schema applied successfully');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Failed to apply schema:', err.message);
    try { await client.end(); } catch(e){}
    process.exit(1);
  }
}

apply();
