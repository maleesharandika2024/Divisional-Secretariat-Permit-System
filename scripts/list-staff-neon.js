const { Client } = require('pg');

async function run() {
  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL not set');
    process.exit(1);
  }
  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    const res = await client.query('SELECT id, email, name, role, status, created_at FROM staff ORDER BY id');
    if (!res.rowCount) {
      console.log('No staff rows found');
    } else {
      console.log('Staff rows:');
      for (const r of res.rows) {
        console.log(`- id=${r.id} email=${r.email} name=${r.name} role=${r.role} status=${r.status} created_at=${r.created_at}`);
      }
    }
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Failed to query staff:', err.message || err);
    try { await client.end(); } catch(e){}
    process.exit(1);
  }
}

run();
