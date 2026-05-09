const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

const permitAliases = {
  tree: 'Tree Felling',
  animal: 'Animal Transport',
  business: 'Business Registration',
  liquor: 'Liquor Sales',
  mining: 'Mining Permit',
  gunpowder: 'Gun Powder',
};

async function run() {
  const conn = process.env.NEON_DATABASE_URL;
  if (!conn) {
    console.error('NEON_DATABASE_URL not set');
    process.exit(1);
  }

  const dataDir = path.join(process.cwd(), 'data');
  const client = new Client({ connectionString: conn, ssl: { rejectUnauthorized: false } });

  try {
    await client.connect();

    const users = JSON.parse(fs.readFileSync(path.join(dataDir, 'users.json'), 'utf8') || '[]');
    const userMap = {};
    for (const user of users) {
      const found = await client.query('SELECT id FROM users WHERE lower(email)=lower($1) LIMIT 1', [user.email]);
      if (found.rowCount) userMap[user.id] = found.rows[0].id;
    }

    const permitsFile = path.join(dataDir, 'permits.json');
    if (fs.existsSync(permitsFile)) {
      const permits = JSON.parse(fs.readFileSync(permitsFile, 'utf8') || '[]');
      for (const permit of permits) {
        if (!permit.name) continue;
        await client.query(
          `INSERT INTO permits (name, description, category, required_documents, fee, is_active, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,NOW())
           ON CONFLICT (name) DO UPDATE SET
            description = EXCLUDED.description,
            updated_at = NOW()`,
          [permit.name, permit.description || null, permit.category || null, JSON.stringify(permit.required_documents || []), permit.fee || 0, permit.is_active !== false]
        );
        console.log(`imported/updated permit: ${permit.name}`);
      }
    }

    const appsFile = path.join(dataDir, 'applications.json');
    if (fs.existsSync(appsFile)) {
      const apps = JSON.parse(fs.readFileSync(appsFile, 'utf8') || '[]');
      for (const app of apps) {
        const mappedUserId = userMap[app.userId] || null;
        if (!mappedUserId) {
          console.log(`skipped application ${app.id}: user not found in Neon`);
          continue;
        }

        const permitType = permitAliases[app.permitType] || app.permitType || null;
        const duplicate = await client.query(
          `SELECT id FROM applications
           WHERE user_id=$1 AND permit_type=$2 AND location=$3 AND created_at=$4
           LIMIT 1`,
          [mappedUserId, permitType, app.location || null, app.createdAt ? new Date(app.createdAt) : null]
        );
        if (duplicate.rowCount) {
          console.log(`skipped existing application: ${app.id}`);
          continue;
        }

        await client.query(
          `INSERT INTO applications (user_id, permit_type, location, description, documents, status, created_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [
            mappedUserId,
            permitType,
            app.location || null,
            app.description || '',
            JSON.stringify(app.documents || []),
            app.status || 'PENDING',
            app.createdAt ? new Date(app.createdAt) : new Date(),
          ]
        );
        console.log(`imported application: ${app.id}`);
      }
    }

    await client.end();
    console.log('Permit/application import complete');
  } catch (error) {
    console.error('Import failed:', error.message || error);
    try { await client.end(); } catch (e) {}
    process.exit(1);
  }
}

run();
