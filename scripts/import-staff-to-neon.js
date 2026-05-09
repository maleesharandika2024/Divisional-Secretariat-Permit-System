const fs = require('fs');
const path = require('path');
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
    console.log('Connected to DB');

    // 1) Ensure staff table exists (columns match current app expectations)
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
    console.log('Ensured staff table exists');

    // 2) Read local staff.json
    const staffFile = path.join(process.cwd(), 'data', 'staff.json');
    if (!fs.existsSync(staffFile)) {
      console.log('No staff.json file found; nothing to import');
      await client.end();
      process.exit(0);
    }

    const raw = fs.readFileSync(staffFile, 'utf8');
    const staff = JSON.parse(raw || '[]');
    console.log(`Found ${staff.length} staff records in ${staffFile}`);

    for (const s of staff) {
      const email = s.email;
      if (!email) continue;
      // check existing
      const r = await client.query('SELECT id FROM staff WHERE lower(email)=lower($1) LIMIT 1', [email]);
      if (r.rowCount) {
        console.log(`- staff exists, skipping: ${email}`);
        continue;
      }

      const name = s.name || s.fullName || '';
      const password = s.password || '';
      const role = s.role || 'staff';
      const status = (s.status || 'active').toLowerCase();
      const department = s.department || null;
      const designation = s.designation || null;
      const nic = s.nic || null;
      const phone = s.phone || null;
      const createdAt = s.createdAt ? new Date(s.createdAt) : new Date();

      await client.query(
        `INSERT INTO staff (email, name, nic, phone, password, role, department, designation, status, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [email, name, nic, phone, password, role, department, designation, status, createdAt]
      );
      console.log(`- imported staff: ${email}`);
    }

    console.log('Staff import complete');
    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Import failed:', err.message);
    try { await client.end(); } catch (e) {}
    process.exit(1);
  }
}

run();
