const { Client } = require('pg');

async function inspect() {
  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL not set');
    process.exit(1);
  }
  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log('Connected. Listing tables and columns...');
    const tablesRes = await client.query(`
      SELECT table_schema, table_name
      FROM information_schema.tables
      WHERE table_schema NOT IN ('pg_catalog','information_schema')
      ORDER BY table_schema, table_name
    `);
    for (const row of tablesRes.rows) {
      console.log(`\nSchema: ${row.table_schema}  Table: ${row.table_name}`);
      const cols = await client.query(
        `SELECT column_name, data_type FROM information_schema.columns WHERE table_schema=$1 AND table_name=$2 ORDER BY ordinal_position`,
        [row.table_schema, row.table_name]
      );
      for (const c of cols.rows) {
        console.log(`  - ${c.column_name} : ${c.data_type}`);
      }
    }

    // Show counts for permits and applications if present
    const check = async (t) => {
      try {
        const res = await client.query(`SELECT count(*) FROM ${t}`);
        console.log(`\n${t} rows: ${res.rows[0].count}`);
      } catch (e) {
        // ignore
      }
    };
    await check('permits');
    await check('applications');

    await client.end();
    process.exit(0);
  } catch (err) {
    console.error('Inspect failed:', err.message);
    try { await client.end(); } catch(e){}
    process.exit(1);
  }
}

inspect();
