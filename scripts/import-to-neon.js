#!/usr/bin/env node
const path = require('path');
const fs = require('fs');

// Load lib/db using CommonJS require
const db = require(path.join(__dirname, '..', 'lib', 'db.js'));

async function importData() {
  try {
    console.log('Starting import to Postgres (NEON_DATABASE_URL must be set)');

    const dataDir = path.join(process.cwd(), 'data');

    // Users
    const usersFile = path.join(dataDir, 'users.json');
    if (fs.existsSync(usersFile)) {
      const raw = fs.readFileSync(usersFile, 'utf8');
      const users = JSON.parse(raw || '[]');
      console.log(`Found ${users.length} users in ${usersFile}`);
      for (const u of users) {
        const existing = await db.findUserByEmail(u.email).catch(() => null);
        if (existing) {
          console.log(`- user exists, skipping: ${u.email}`);
          continue;
        }
        await db.createUser({
          id: u.id,
          email: u.email,
          fullName: u.fullName || u.name,
          nic: u.nic,
          phone: u.phone || null,
          password: u.password,
          role: u.role || 'citizen',
          // keep user status uppercase to match legacy checks in auth route
          status: (u.status || 'ACTIVE').toUpperCase(),
          verified: !!u.verified
        });
        console.log(`- imported user: ${u.email}`);
      }
    } else console.log('No users.json found, skipping users import');

    // Staff
    const staffFile = path.join(dataDir, 'staff.json');
    if (fs.existsSync(staffFile)) {
      const raw = fs.readFileSync(staffFile, 'utf8');
      const staff = JSON.parse(raw || '[]');
      console.log(`Found ${staff.length} staff records in ${staffFile}`);
      for (const s of staff) {
        const existing = await db.findStaffByEmail(s.email).catch(() => null);
        if (existing) {
          console.log(`- staff exists, skipping: ${s.email}`);
          continue;
        }
        await db.createStaff({
          id: s.id,
          email: s.email,
          name: s.name || s.fullName,
          nic: s.nic,
          phone: s.phone || null,
          password: s.password,
          role: s.role || 'staff',
          department: s.department || null,
          designation: s.designation || null,
          status: (s.status || 'active').toLowerCase()
        });
        console.log(`- imported staff: ${s.email}`);
      }
    } else console.log('No staff.json found, skipping staff import');

    console.log('Import complete');
    process.exit(0);
  } catch (err) {
    console.error('Import failed:', err);
    process.exit(1);
  }
}

importData();
