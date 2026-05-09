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

    // 1) Add column if not exists
    console.log('Ensuring column permit_id exists...');
    await client.query(`ALTER TABLE applications ADD COLUMN IF NOT EXISTS permit_id integer`);

    // 2) Mapping from application.permit_type codes to permit names
    const codeToName = {
      tree: 'Tree Felling',
      animal: 'Animal Transport',
      business: 'Business Registration',
      liquor: 'Liquor Sales',
      mining: 'Mining Permit',
      gunpowder: 'Gun Powder',
      'gun-powder': 'Gun Powder',
      'gun powder': 'Gun Powder'
    };

    // 3) Fetch applications
    const appsRes = await client.query('SELECT id, permit_type FROM applications');
    console.log(`Found ${appsRes.rowCount} applications to map`);

    for (const row of appsRes.rows) {
      const { id, permit_type } = row;
      let permitId = null;

      if (permit_type == null) {
        console.log(`- app ${id} has no permit_type, skipping`);
        continue;
      }

      // If permit_type is numeric, try direct match
      if (!isNaN(Number(permit_type))) {
        const r = await client.query('SELECT id FROM permits WHERE id = $1 LIMIT 1', [Number(permit_type)]);
        if (r.rowCount) {
          permitId = r.rows[0].id;
        }
      }

      // Try mapping by code
      if (!permitId) {
        const code = String(permit_type).toLowerCase().trim();
        const name = codeToName[code];
        if (name) {
          const r = await client.query('SELECT id FROM permits WHERE lower(name) = lower($1) LIMIT 1', [name]);
          if (r.rowCount) permitId = r.rows[0].id;
        }
      }

      // Try matching by name directly
      if (!permitId) {
        const r = await client.query('SELECT id FROM permits WHERE lower(name) = lower($1) LIMIT 1', [permit_type]);
        if (r.rowCount) permitId = r.rows[0].id;
      }

      // Last resort: try searching name contains code
      if (!permitId) {
        const r = await client.query("SELECT id FROM permits WHERE lower(name) LIKE '%' || lower($1) || '%' LIMIT 1", [String(permit_type)]);
        if (r.rowCount) permitId = r.rows[0].id;
      }

      if (permitId) {
        await client.query('UPDATE applications SET permit_id = $1 WHERE id = $2', [permitId, id]);
        console.log(`- app ${id}: set permit_id = ${permitId}`);
      } else {
        console.log(`- app ${id}: could not map permit_type='${permit_type}'`);
      }
    }

    // 4) Add foreign key constraint if not exists
    console.log('Adding foreign key constraint (if not exists)...');
    // Create constraint name
    const constraintName = 'applications_permit_id_fkey';
    // Check if constraint exists
    const c = await client.query(
      `SELECT constraint_name FROM information_schema.table_constraints WHERE table_name='applications' AND constraint_type='FOREIGN KEY' AND constraint_name=$1`,
      [constraintName]
    );
    if (c.rowCount === 0) {
      // Ensure permits.id is indexed/primary (it is)
      try {
        await client.query(`ALTER TABLE applications ADD CONSTRAINT ${constraintName} FOREIGN KEY (permit_id) REFERENCES permits(id)`);
        console.log('Foreign key constraint added');
      } catch (err) {
        console.error('Failed to add foreign key constraint:', err.message);
      }
    } else {
      console.log('Foreign key constraint already exists');
    }

    await client.end();
    console.log('Migration complete');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err.message);
    try { await client.end(); } catch (e) {}
    process.exit(1);
  }
}

run();
