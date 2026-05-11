const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const connectionString = process.env.NEON_DATABASE_URL;

if (!connectionString) {
  console.error('NEON_DATABASE_URL is required. Add it to .env.local or your shell environment.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

async function setupDatabase() {
  try {
    const schemaPath = path.join(process.cwd(), 'db-schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('Connecting to Neon database...');
    await pool.query(schema);

    console.log('Database tables created successfully.');

    const result = await pool.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    console.log('\nTables in database:');
    result.rows.forEach((row) => console.log(`  - ${row.table_name}`));
  } catch (error) {
    console.error('Error setting up database:', error.stack || error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

setupDatabase();
