const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: node scripts/test-staff-login.js <email> <password>');
  process.exit(2);
}
const [email, password] = args;

const staffFile = path.join(process.cwd(), 'data', 'staff.json');
if (!fs.existsSync(staffFile)) {
  console.error('staff.json not found at', staffFile);
  process.exit(2);
}

const staff = JSON.parse(fs.readFileSync(staffFile, 'utf8') || '[]');
const target = String(email || '').trim().toLowerCase();
const user = staff.find(s => String(s.email || '').trim().toLowerCase() === target);
if (!user) {
  console.log('No staff found for', email);
  process.exit(1);
}

const hash = crypto.createHash('sha256').update(String(password)).digest('hex');
if (hash === user.password) {
  console.log('OK: credentials valid for', email);
  process.exit(0);
} else {
  console.log('FAIL: invalid password for', email);
  console.log('expected hash:', user.password);
  console.log('computed hash:', hash);
  process.exit(1);
}
