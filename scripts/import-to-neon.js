#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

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

function readJson(fileName, fallback) {
  const filePath = path.join(process.cwd(), 'data', fileName);
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, 'utf8') || JSON.stringify(fallback));
}

function toNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function getPermitCategory(permit) {
  if (permit.category) return permit.category;
  const description = String(permit.description || '');
  const match = description.match(/Category:\s*([^.]+)/i);
  return match ? match[1].trim() : null;
}

function getApplicationPermitType(application) {
  return application.permitType || application.permit_type || application.type || null;
}

function getApplicationCreatedAt(application) {
  return application.createdAt || application.created_at || new Date().toISOString();
}

async function applySchema(pool) {
  const schemaPath = path.join(process.cwd(), 'db-schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(schema);
}

async function importData() {
  loadEnvFile('.env.local');
  loadEnvFile('.env');

  const connectionString = process.env.NEON_DATABASE_URL;
  if (!connectionString) {
    console.error('NEON_DATABASE_URL is required. Add it to .env.local first.');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: normalizeDatabaseUrl(connectionString),
    ssl: { rejectUnauthorized: false },
  });

  try {
    console.log('Connecting to Neon database...');
    await applySchema(pool);
    console.log('Schema is ready.');

    const users = readJson('users.json', []);
    const staff = readJson('staff.json', []);
    const admins = readJson('admins.json', []);
    const permits = readJson('permits.json', []);
    const applications = readJson('applications.json', []);
    const contacts = readJson('contacts.json', []);
    const payments = readJson('payments.json', []);
    const settings = readJson('system-settings.json', null);

    const userIdMap = new Map();
    const importedUserNics = new Set();
    for (const user of users) {
      if (!user.email || !user.password) continue;
      const normalizedNic = String(user.nic || '').trim();
      const nic = normalizedNic && !importedUserNics.has(normalizedNic) ? normalizedNic : null;
      if (nic) importedUserNics.add(nic);

      const { rows } = await pool.query(
        `INSERT INTO users (email, name, full_name, nic, phone, password, role, status, verified, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (email) DO UPDATE SET
           name = EXCLUDED.name,
           full_name = EXCLUDED.full_name,
           nic = EXCLUDED.nic,
           phone = EXCLUDED.phone,
           password = EXCLUDED.password,
           role = EXCLUDED.role,
           status = EXCLUDED.status,
           verified = EXCLUDED.verified,
           updated_at = NOW()
         RETURNING id`,
        [
          user.email,
          user.name || user.fullName || null,
          user.fullName || user.name || null,
          nic,
          user.phone || null,
          user.password,
          user.role || 'citizen',
          user.status || 'ACTIVE',
          Boolean(user.verified),
          user.createdAt || user.created_at || new Date().toISOString(),
          user.updatedAt || user.updated_at || null,
        ]
      );
      userIdMap.set(String(user.id), rows[0].id);
      userIdMap.set(String(user.email).toLowerCase(), rows[0].id);
    }
    console.log(`Imported/updated ${users.length} users.`);

    const adminRecords = [
      ...admins,
      ...staff.filter((member) => String(member.role || '').toLowerCase() === 'admin'),
    ];

    for (const admin of adminRecords) {
      if (!admin.email || !admin.password) continue;
      await pool.query(
        `INSERT INTO admins (email, name, nic, phone, password, role, department, designation, status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (email) DO UPDATE SET
           name = EXCLUDED.name,
           nic = EXCLUDED.nic,
           phone = EXCLUDED.phone,
           password = EXCLUDED.password,
           role = EXCLUDED.role,
           department = EXCLUDED.department,
           designation = EXCLUDED.designation,
           status = EXCLUDED.status,
           updated_at = NOW()`,
        [
          admin.email,
          admin.name || admin.fullName || admin.email,
          admin.nic || null,
          admin.phone || null,
          admin.password,
          'admin',
          admin.department || 'Administration',
          admin.designation || 'System Administrator',
          admin.status || 'active',
          admin.createdAt || admin.created_at || new Date().toISOString(),
          admin.updatedAt || admin.updated_at || null,
        ]
      );
    }
    console.log(`Imported/updated ${adminRecords.length} admin accounts.`);

    const staffRecords = staff.filter((member) => String(member.role || '').toLowerCase() !== 'admin');
    for (const member of staffRecords) {
      if (!member.email || !member.password) continue;
      await pool.query(
        `INSERT INTO staff (email, name, nic, phone, password, role, department, designation, status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (email) DO UPDATE SET
           name = EXCLUDED.name,
           nic = EXCLUDED.nic,
           phone = EXCLUDED.phone,
           password = EXCLUDED.password,
           role = EXCLUDED.role,
           department = EXCLUDED.department,
           designation = EXCLUDED.designation,
           status = EXCLUDED.status,
           updated_at = NOW()`,
        [
          member.email,
          member.name || member.fullName || member.email,
          member.nic || null,
          member.phone || null,
          member.password,
          member.role || 'staff',
          member.department || null,
          member.designation || null,
          member.status || 'active',
          member.createdAt || member.created_at || new Date().toISOString(),
          member.updatedAt || member.updated_at || null,
        ]
      );
    }
    console.log(`Imported/updated ${staffRecords.length} staff accounts.`);

    const permitIdMap = new Map();
    for (const permit of permits) {
      if (!permit.name) continue;
      const { rows } = await pool.query(
        `INSERT INTO permits (name, description, category, required_documents, fee, is_active, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,NOW())
         ON CONFLICT (name) DO UPDATE SET
           description = EXCLUDED.description,
           category = EXCLUDED.category,
           required_documents = EXCLUDED.required_documents,
           fee = EXCLUDED.fee,
           is_active = EXCLUDED.is_active,
           updated_at = NOW()
         RETURNING id`,
        [
          permit.name,
          permit.description || null,
          getPermitCategory(permit),
          JSON.stringify(permit.required_documents || permit.requiredDocuments || []),
          toNumber(permit.fee, 0),
          permit.is_active !== false && permit.isActive !== false,
        ]
      );
      permitIdMap.set(String(permit.id), rows[0].id);
      permitIdMap.set(String(permit.name).toLowerCase(), rows[0].id);
    }
    console.log(`Imported/updated ${permits.length} permits.`);

    for (const application of applications) {
      const legacyUserId = application.userId || application.user_id;
      const userId = userIdMap.get(String(legacyUserId)) || legacyUserId || null;
      if (!userId) continue;

      const permitType = getApplicationPermitType(application);
      const permitId = permitIdMap.get(String(application.permitId || application.permit_id)) ||
        permitIdMap.get(String(permitType || '').toLowerCase()) ||
        null;

      await pool.query(
        `INSERT INTO applications (user_id, permit_type, permit_id, location, description, documents, status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          userId,
          permitType,
          permitId,
          application.location || '',
          application.description || '',
          JSON.stringify(application.documents || []),
          application.status || 'PENDING',
          getApplicationCreatedAt(application),
          application.updatedAt || application.updated_at || null,
        ]
      );
    }
    console.log(`Imported ${applications.length} applications.`);

    for (const payment of payments) {
      const userId = userIdMap.get(String(payment.userId || payment.user_id)) || payment.userId || payment.user_id || null;
      if (!userId || !(payment.applicationId || payment.application_id)) continue;

      await pool.query(
        `INSERT INTO payments (application_id, user_id, amount, payment_method, transaction_id, receipt_url, receipt_name, receipt_type, status, paid_at, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [
          payment.applicationId || payment.application_id,
          userId,
          toNumber(payment.amount, 0),
          payment.paymentMethod || payment.payment_method || 'Cash Deposit',
          payment.transactionId || payment.transaction_id || null,
          payment.receiptUrl || payment.receipt_url || payment.receipt || null,
          payment.receiptName || payment.receipt_name || null,
          payment.receiptType || payment.receipt_type || null,
          payment.status || 'PENDING',
          payment.paidAt || payment.paid_at || null,
          payment.createdAt || payment.created_at || new Date().toISOString(),
          payment.updatedAt || payment.updated_at || null,
        ]
      );
    }
    console.log(`Imported ${payments.length} payments.`);

    for (const contact of contacts) {
      await pool.query(
        `INSERT INTO contacts (name, email, phone, message, status, created_at, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          contact.name || 'Unknown',
          contact.email || null,
          contact.phone || null,
          contact.message || null,
          contact.status || 'pending',
          contact.createdAt || contact.created_at || new Date().toISOString(),
          contact.updatedAt || contact.updated_at || null,
        ]
      );
    }
    console.log(`Imported ${contacts.length} contact messages.`);

    if (settings) {
      await pool.query(
        `INSERT INTO system_settings (id, settings, updated_at)
         VALUES ($1,$2,NOW())
         ON CONFLICT (id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()`,
        ['global', settings]
      );
      console.log('Imported system settings.');
    }

    console.log('Neon import complete.');
  } catch (error) {
    console.error('Import failed:', error.stack || error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

importData();
