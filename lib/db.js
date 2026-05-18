import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

/*
  Runtime data and uploaded document payloads are stored in Neon/PostgreSQL.
  NEON_DATABASE_URL is required; the app should not write application data to
  local JSON files.
*/

// ---------- helper for Postgres ----------
let pool;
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

function getPool() {
  if (!process.env.NEON_DATABASE_URL) {
    throw new Error('NEON_DATABASE_URL is required. Add your Neon connection string to .env.local.');
  }
  if (!pool) {
    pool = new Pool({
      connectionString: normalizeDatabaseUrl(process.env.NEON_DATABASE_URL),
      ssl: { rejectUnauthorized: false },
    });
  }
  return pool;
}

async function query(text, params) {
  const p = getPool();
  if (!p) {
    throw new Error('Postgres pool not initialized');
  }
  const res = await p.query(text, params);
  return res;
}

// Legacy JSON helpers are retained only for old import/development paths. Runtime
// calls require Neon because getPool() throws when NEON_DATABASE_URL is missing.
const usersFile = 'users.json';
const applicationsFile = 'applications.json';
const permitsFile = 'permits.json';
const staffFile = 'staff.json';
const adminsFile = 'admins.json';
const contactsFile = 'contacts.json';
const notificationsFile = 'notifications.json';
const paymentsFile = 'payments.json';
const systemSettingsFile = 'system-settings.json';

function readJson(file) {
  const filePath = path.join(process.cwd(), 'data', file);
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}
function writeJson(file, data) {
  const dataDir = path.join(process.cwd(), 'data');
  const filePath = path.join(dataDir, file);
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function idsEqual(left, right) {
  return String(left ?? '') === String(right ?? '');
}

function normalizeUserRecord(user) {
  if (!user) return user;
  return {
    ...user,
    fullName: user.fullName || user.full_name || user.name || '',
    dateOfBirth: user.dateOfBirth || user.dob || '',
  };
}

function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(value || ''));
}

function buildUpdate(updates, allowedColumns) {
  const sets = [];
  const values = [];
  let idx = 1;

  for (const [key, rawValue] of Object.entries(updates || {})) {
    if (rawValue === undefined) continue;

    const config = allowedColumns[key];
    if (!config) continue;

    const column = typeof config === 'string' ? config : config.column;
    const value = typeof config === 'object' && config.serialize
      ? config.serialize(rawValue)
      : rawValue;

    sets.push(`${column} = $${idx}`);
    values.push(value);
    idx++;
  }

  return { sets, values, nextIndex: idx };
}

// ==================== USERS ====================
export const getUsers = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM users ORDER BY created_at DESC');
    return rows.map(normalizeUserRecord);
  }
  return readJson(usersFile);
};

export const findUserByEmail = async (email) => {
  const target = String(email || '').trim().toLowerCase();
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM users WHERE LOWER(email) = $1 LIMIT 1', [target]);
    return normalizeUserRecord(rows[0] || null);
  }
  return getUsers().then(users => {
    return users.find(u => String(u.email || '').trim().toLowerCase() === target) || null;
  });
};

export const findUserByNic = async (nic) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM users WHERE nic = $1 LIMIT 1', [nic]);
    return normalizeUserRecord(rows[0] || null);
  }

  return getUsers().then(users => {
    const target = String(nic || '').trim().toLowerCase();
    return users.find(u => String(u.nic || '').trim().toLowerCase() === target) || null;
  });
};

export const findUserById = async (id) => {
  const p = getPool();
  if (p) {
    if (!isUuid(id)) return null;
    const { rows } = await query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
    return normalizeUserRecord(rows[0] || null);
  }
  return getUsers().then(users => users.find(u => u.id === id || u.id === id.toString()));
};

export const createUser = async (userData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO users (email, name, full_name, nic, phone, address, dob, avatar, password, role, status, verified, created_at) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,NOW()) RETURNING *`,
      [
        userData.email,
        userData.name || userData.fullName || null,
        userData.fullName || userData.name || null,
        userData.nic || null,
        userData.phone || null,
        userData.address || null,
        userData.dob || userData.dateOfBirth || null,
        userData.avatar || null,
        userData.password,
        userData.role || 'citizen',
        userData.status || 'active',
        userData.verified || false
      ]
    );
    return normalizeUserRecord(rows[0]);
  }
  const users = readJson(usersFile);
  const newUser = { id: Date.now().toString(), ...userData, createdAt: new Date().toISOString() };
  users.push(newUser);
  writeJson(usersFile, users);
  return newUser;
};

export const updateUser = async (id, updates) => {
  const p = getPool();
  if (p) {
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      email: 'email',
      name: 'name',
      fullName: 'full_name',
      full_name: 'full_name',
      nic: 'nic',
      phone: 'phone',
      address: 'address',
      dob: 'dob',
      dateOfBirth: 'dob',
      avatar: 'avatar',
      password: 'password',
      role: 'role',
      status: 'status',
      verified: 'verified',
      otp: 'otp',
      otp_expiry: 'otp_expiry',
      reset_token: 'reset_token',
      reset_token_expiry: 'reset_token_expiry',
      last_contact: 'last_contact',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE users SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return normalizeUserRecord(rows[0] || null);
  }
  const users = readJson(usersFile);
  const index = users.findIndex(u => u.id === id || u.id === id.toString());
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates, updatedAt: new Date().toISOString() };
  writeJson(usersFile, users);
  return users[index];
};

export const updateUserStatus = async (id, status) => {
  return updateUser(id, { status });
};

export const deleteUser = async (id) => {
  const p = getPool();
  if (p) {
    const res = await query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    return res.rows[0] || null;
  }
  const users = readJson(usersFile);
  const index = users.findIndex(u => u.id === id || u.id === id.toString());
  if (index === -1) return null;
  const removed = users.splice(index, 1)[0];
  writeJson(usersFile, users);
  return removed;
};

// ==================== STAFF ====================
export const getStaff = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM staff ORDER BY created_at DESC');
    return rows;
  }
  return readJson(staffFile);
};

export const findStaffByEmail = async (email) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM staff WHERE email = $1 LIMIT 1', [email]);
    return rows[0] || null;
  }
  const staff = readJson(staffFile);
  const target = String(email || '').trim().toLowerCase();
  return staff.find(s => String(s.email || '').trim().toLowerCase() === target) || null;
};

export const findStaffById = async (id) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM staff WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  const staff = readJson(staffFile);
  return staff.find(s => s.id === id || s.id === id.toString()) || null;
};

export const createStaff = async (staffData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO staff (email, name, nic, phone, password, role, department, designation, avatar, status, created_at) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW()) RETURNING *`,
      [
        staffData.email,
        staffData.name,
        staffData.nic || null,
        staffData.phone || null,
        staffData.password,
        staffData.role || 'staff',
        staffData.department || null,
        staffData.designation || null,
        staffData.avatar || null,
        staffData.status || 'active'
      ]
    );
    return rows[0];
  }
  const staff = readJson(staffFile);
  const newStaff = {
    id: Date.now().toString(),
    email: staffData.email,
    name: staffData.name || staffData.fullName || null,
    nic: staffData.nic || null,
    phone: staffData.phone || null,
    password: staffData.password,
    role: staffData.role || 'staff',
    department: staffData.department || null,
    designation: staffData.designation || null,
    status: staffData.status || 'active',
    createdAt: new Date().toISOString(),
  };
  staff.push(newStaff);
  writeJson(staffFile, staff);
  return newStaff;
};

export const updateStaff = async (id, updates) => {
  const p = getPool();
  if (p) {
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      email: 'email',
      name: 'name',
      nic: 'nic',
      phone: 'phone',
      password: 'password',
      role: 'role',
      department: 'department',
      designation: 'designation',
      avatar: 'avatar',
      status: 'status',
      otp: 'otp',
      otp_expiry: 'otp_expiry',
      reset_token: 'reset_token',
      reset_token_expiry: 'reset_token_expiry',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE staff SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const staff = readJson(staffFile);
  const index = staff.findIndex(s => s.id === id || s.id === id.toString());
  if (index === -1) return null;
  staff[index] = { ...staff[index], ...updates, updatedAt: new Date().toISOString() };
  writeJson(staffFile, staff);
  return staff[index];
};

export const deleteStaff = async (id) => {
  const p = getPool();
  if (p) {
    const res = await query('DELETE FROM staff WHERE id = $1 RETURNING *', [id]);
    return res.rows[0] || null;
  }
  const staff = readJson(staffFile);
  const index = staff.findIndex(s => s.id === id || s.id === id.toString());
  if (index === -1) return null;
  const removed = staff.splice(index, 1)[0];
  writeJson(staffFile, staff);
  return removed;
};

// ==================== ADMINS ====================
export const getAdmins = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM admins ORDER BY created_at DESC');
    return rows;
  }
  const admins = readJson(adminsFile);
  if (admins.length) return admins;
  return readJson(staffFile).filter((member) => String(member.role || '').toLowerCase() === 'admin');
};

export const findAdminByEmail = async (email) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM admins WHERE email = $1 LIMIT 1', [email]);
    return rows[0] || null;
  }
  const admins = await getAdmins();
  const target = String(email || '').trim().toLowerCase();
  return admins.find((admin) => String(admin.email || '').trim().toLowerCase() === target) || null;
};

export const findAdminById = async (id) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM admins WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  const admins = await getAdmins();
  return admins.find((admin) => idsEqual(admin.id, id)) || null;
};

export const createAdmin = async (adminData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO admins (email, name, nic, phone, password, role, department, designation, avatar, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,NOW()) RETURNING *`,
      [
        adminData.email,
        adminData.name,
        adminData.nic || null,
        adminData.phone || null,
        adminData.password,
        'admin',
        adminData.department || 'Administration',
        adminData.designation || 'System Administrator',
        adminData.avatar || null,
        adminData.status || 'active',
      ]
    );
    return rows[0];
  }
  const admins = readJson(adminsFile);
  const newAdmin = {
    id: Date.now().toString(),
    email: adminData.email,
    name: adminData.name || adminData.fullName || null,
    nic: adminData.nic || null,
    phone: adminData.phone || null,
    password: adminData.password,
    role: 'admin',
    department: adminData.department || 'Administration',
    designation: adminData.designation || 'System Administrator',
    status: adminData.status || 'active',
    createdAt: new Date().toISOString(),
  };
  admins.push(newAdmin);
  writeJson(adminsFile, admins);
  return newAdmin;
};

export const updateAdmin = async (id, updates) => {
  const p = getPool();
  if (p) {
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      email: 'email',
      name: 'name',
      nic: 'nic',
      phone: 'phone',
      password: 'password',
      department: 'department',
      designation: 'designation',
      avatar: 'avatar',
      status: 'status',
      otp: 'otp',
      otp_expiry: 'otp_expiry',
      reset_token: 'reset_token',
      reset_token_expiry: 'reset_token_expiry',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE admins SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const admins = readJson(adminsFile);
  const index = admins.findIndex((admin) => idsEqual(admin.id, id));
  if (index === -1) {
    const staff = readJson(staffFile);
    const staffIndex = staff.findIndex(
      (member) => idsEqual(member.id, id) && String(member.role || '').toLowerCase() === 'admin'
    );

    if (staffIndex === -1) return null;

    staff[staffIndex] = { ...staff[staffIndex], ...updates, role: 'admin', updatedAt: new Date().toISOString() };
    writeJson(staffFile, staff);
    return staff[staffIndex];
  }

  admins[index] = { ...admins[index], ...updates, role: 'admin', updatedAt: new Date().toISOString() };
  writeJson(adminsFile, admins);
  return admins[index];
};

export const deleteAdmin = async (id) => {
  const p = getPool();
  if (p) {
    const res = await query('DELETE FROM admins WHERE id = $1 RETURNING *', [id]);
    return res.rows[0] || null;
  }
  const admins = readJson(adminsFile);
  const index = admins.findIndex((admin) => idsEqual(admin.id, id));
  if (index === -1) {
    const staff = readJson(staffFile);
    const staffIndex = staff.findIndex(
      (member) => idsEqual(member.id, id) && String(member.role || '').toLowerCase() === 'admin'
    );

    if (staffIndex === -1) return null;

    const removed = staff.splice(staffIndex, 1)[0];
    writeJson(staffFile, staff);
    return removed;
  }

  const removed = admins.splice(index, 1)[0];
  writeJson(adminsFile, admins);
  return removed;
};

// ==================== PERMITS ====================
export const getPermits = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM permits WHERE is_active = true ORDER BY name');
    return rows;
  }
  return readJson(permitsFile);
};

export const getPermitById = async (id) => {
  const p = getPool();
  if (p) {
    if (!isUuid(id)) return null;
    const { rows } = await query('SELECT * FROM permits WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  const permits = await getPermits();
  return permits.find(p => idsEqual(p.id, id)) || null;
};

export const getPermitByName = async (name) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM permits WHERE LOWER(name) = LOWER($1) LIMIT 1', [name]);
    return rows[0] || null;
  }
  const permits = await getPermits();
  return permits.find(p => p.name.toLowerCase() === name.toLowerCase());
};

export const createPermit = async (permitData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO permits (name, description, category, required_documents, fee, is_active, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,NOW())
       ON CONFLICT (name) DO UPDATE SET
        description = EXCLUDED.description,
        category = EXCLUDED.category,
        required_documents = EXCLUDED.required_documents,
        fee = EXCLUDED.fee,
        is_active = EXCLUDED.is_active,
        updated_at = NOW()
       RETURNING *`,
      [
        permitData.name,
        permitData.description || null,
        permitData.category || null,
        JSON.stringify(permitData.required_documents || permitData.requiredDocuments || []),
        permitData.fee || 0,
        permitData.is_active !== false
      ]
    );
    return rows[0];
  }
  const permits = readJson(permitsFile);
  const newPermit = { id: Date.now(), ...permitData };
  permits.push(newPermit);
  writeJson(permitsFile, permits);
  return newPermit;
};

export const updatePermit = async (id, updates) => {
  const p = getPool();
  if (p) {
    const serializeJson = (value) => JSON.stringify(value || []);
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      name: 'name',
      description: 'description',
      category: 'category',
      required_documents: { column: 'required_documents', serialize: serializeJson },
      requiredDocuments: { column: 'required_documents', serialize: serializeJson },
      fee: 'fee',
      is_active: 'is_active',
      isActive: 'is_active',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE permits SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const permits = readJson(permitsFile);
  const index = permits.findIndex(p => idsEqual(p.id, id));
  if (index === -1) return null;
  permits[index] = { ...permits[index], ...updates };
  writeJson(permitsFile, permits);
  return permits[index];
};

export const deletePermit = async (id) => {
  const p = getPool();
  if (p) {
    const res = await query('DELETE FROM permits WHERE id = $1', [id]);
    return res.rowCount > 0;
  }
  const permits = readJson(permitsFile);
  const filtered = permits.filter(p => !idsEqual(p.id, id));
  if (filtered.length === permits.length) return false;
  writeJson(permitsFile, filtered);
  return true;
};

// ==================== APPLICATIONS ====================
export const getApplications = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM applications ORDER BY created_at DESC');
    return rows;
  }
  return readJson(applicationsFile);
};

export const getApplicationsByUserId = async (userId) => {
  const p = getPool();
  if (p) {
    if (!isUuid(userId)) return [];
    const { rows } = await query('SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows;
  }
  const applications = await getApplications();
  return applications.filter(app => app.userId === userId || app.user_id === userId);
};

export const getApplicationById = async (id) => {
  const p = getPool();
  if (p) {
    if (!isUuid(id)) return null;
    const { rows } = await query('SELECT * FROM applications WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  const applications = await getApplications();
  return applications.find(app => idsEqual(app.id, id));
};

export const getApplicationsByStatus = async (status) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM applications WHERE status = $1 ORDER BY created_at DESC', [status]);
    return rows;
  }
  const applications = await getApplications();
  return applications.filter(app => app.status === status);
};

export const getApplicationsByPermitType = async (permitType) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM applications WHERE permit_type = $1 ORDER BY created_at DESC', [permitType]);
    return rows;
  }
  const applications = await getApplications();
  return applications.filter(app => app.permitType === permitType);
};

export const createApplication = async (appData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO applications (user_id, permit_type, permit_id, location, description, documents, fee, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW()) RETURNING *`,
      [
        appData.userId || appData.user_id,
        appData.permitType || appData.permit_type,
        appData.permitId || appData.permit_id || null,
        appData.location,
        appData.description || '',
        JSON.stringify(appData.documents || []),
        appData.fee || 0,
        appData.status || 'PENDING'
      ]
    );
    return rows[0];
  }
  const applications = readJson(applicationsFile);
  const newApp = { id: `APP-${Date.now()}`, ...appData, status: 'PENDING', createdAt: new Date().toISOString() };
  applications.push(newApp);
  writeJson(applicationsFile, applications);
  return newApp;
};

export const updateApplication = async (id, updates) => {
  const p = getPool();
  if (p) {
    const serializeJson = (value) => JSON.stringify(value || []);
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      user_id: 'user_id',
      userId: 'user_id',
      staff_id: 'staff_id',
      staffId: 'staff_id',
      permit_type: 'permit_type',
      permitType: 'permit_type',
      permit_id: 'permit_id',
      permitId: 'permit_id',
      location: 'location',
      description: 'description',
      documents: { column: 'documents', serialize: serializeJson },
      fee: 'fee',
      status: 'status',
      assigned_to: 'assigned_to',
      assignedTo: 'assigned_to',
      assigned_at: 'assigned_at',
      assignedAt: 'assigned_at',
      reviewed_by: 'reviewed_by',
      reviewedBy: 'reviewed_by',
      reviewed_at: 'reviewed_at',
      reviewedAt: 'reviewed_at',
      rejection_reason: 'rejection_reason',
      rejectionReason: 'rejection_reason',
      notes: 'notes',
      conditions: 'conditions',
      processing_stats: { column: 'processing_stats', serialize: (value) => JSON.stringify(value || {}) },
      processingStats: { column: 'processing_stats', serialize: (value) => JSON.stringify(value || {}) },
      documents_verified: 'documents_verified',
      documentsVerified: 'documents_verified',
      approved_at: 'approved_at',
      approvedAt: 'approved_at',
      permit_no: 'permit_no',
      permitNo: 'permit_no',
      inspection_assigned_to: 'inspection_assigned_to',
      inspectionAssignedTo: 'inspection_assigned_to',
      inspection_scheduled_at: 'inspection_scheduled_at',
      inspectionScheduledAt: 'inspection_scheduled_at',
      inspection_result: 'inspection_result',
      inspectionResult: 'inspection_result',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE applications SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const applications = readJson(applicationsFile);
  const index = applications.findIndex(app => idsEqual(app.id, id));
  if (index === -1) return null;
  applications[index] = { ...applications[index], ...updates, updatedAt: new Date().toISOString() };
  writeJson(applicationsFile, applications);
  return applications[index];
};

export const assignApplication = async (applicationId, staffId) => {
  return updateApplication(applicationId, {
    assigned_to: staffId,
    assigned_at: new Date()
  });
};

export const reviewApplication = async (applicationId, staffId, status, rejectionReason = null) => {
  return updateApplication(applicationId, {
    reviewed_by: staffId,
    reviewed_at: new Date(),
    status: status,
    rejection_reason: rejectionReason
  });
};

// ==================== APPLICATION HISTORY ====================
export const addApplicationHistory = async (applicationId, status, changedBy, notes = null) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO application_history (application_id, status, changed_by, notes, created_at)
       VALUES ($1,$2,$3,$4,NOW()) RETURNING *`,
      [applicationId, status, changedBy, notes]
    );
    return rows[0];
  }
  return null;
};

export const getApplicationHistory = async (applicationId) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      'SELECT * FROM application_history WHERE application_id = $1 ORDER BY created_at DESC',
      [applicationId]
    );
    return rows;
  }
  return [];
};

// ==================== PAYMENTS ====================
export const getPayments = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM payments ORDER BY created_at DESC');
    return rows;
  }
  return readJson(paymentsFile).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const getPaymentsByApplicationId = async (applicationId) => {
  const p = getPool();
  if (p) {
    if (!isUuid(applicationId)) return [];
    const { rows } = await query('SELECT * FROM payments WHERE application_id = $1', [applicationId]);
    return rows;
  }
  const payments = await getPayments();
  return payments.filter(payment => payment.applicationId === applicationId || payment.application_id === applicationId);
};

export const getPaymentsByUserId = async (userId) => {
  const p = getPool();
  if (p) {
    if (!isUuid(userId)) return [];
    const { rows } = await query('SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows;
  }
  const payments = await getPayments();
  return payments.filter(payment => payment.userId === userId || payment.user_id === userId);
};

export const createPayment = async (paymentData) => {
  const p = getPool();
  if (p) {
    const receiptPayload = paymentData.receiptData || paymentData.receipt_data || paymentData.receiptUrl || paymentData.receipt_url || paymentData.receipt || null;
    const { rows } = await query(
      `INSERT INTO payments (application_id, user_id, amount, payment_method, transaction_id, receipt_url, receipt_data, receipt_name, receipt_type, status, paid_at, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW()) RETURNING *`,
      [
        paymentData.applicationId || paymentData.application_id,
        paymentData.userId || paymentData.user_id,
        paymentData.amount,
        paymentData.paymentMethod || paymentData.payment_method || 'Cash Deposit',
        paymentData.transactionId || paymentData.transaction_id || null,
        receiptPayload,
        receiptPayload,
        paymentData.receiptName || paymentData.receipt_name || null,
        paymentData.receiptType || paymentData.receipt_type || null,
        paymentData.status || 'PENDING',
        paymentData.paidAt || paymentData.paid_at || null
      ]
    );
    return rows[0];
  }
  const payments = readJson(paymentsFile);
  const newPayment = {
    id: `PAY-${Date.now()}`,
    applicationId: paymentData.applicationId || paymentData.application_id,
    userId: paymentData.userId || paymentData.user_id,
    amount: paymentData.amount,
    paymentMethod: paymentData.paymentMethod || paymentData.payment_method || 'Cash Deposit',
    transactionId: paymentData.transactionId || paymentData.transaction_id || null,
    status: paymentData.status || 'PENDING_VERIFICATION',
    receipt: paymentData.receipt || paymentData.receiptUrl || paymentData.receipt_url || null,
    receiptUrl: paymentData.receiptUrl || paymentData.receipt_url || paymentData.receipt || null,
    receiptName: paymentData.receiptName || paymentData.receipt_name || null,
    receiptType: paymentData.receiptType || paymentData.receipt_type || null,
    paidAt: paymentData.paidAt || paymentData.paid_at || new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  payments.push(newPayment);
  writeJson(paymentsFile, payments);
  return newPayment;
};

export const updatePayment = async (id, updates) => {
  const p = getPool();
  if (p) {
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      application_id: 'application_id',
      applicationId: 'application_id',
      user_id: 'user_id',
      userId: 'user_id',
      amount: 'amount',
      payment_method: 'payment_method',
      paymentMethod: 'payment_method',
      transaction_id: 'transaction_id',
      transactionId: 'transaction_id',
      receipt_url: 'receipt_url',
      receiptUrl: 'receipt_url',
      receipt_data: 'receipt_data',
      receiptData: 'receipt_data',
      receipt_name: 'receipt_name',
      receiptName: 'receipt_name',
      receipt_type: 'receipt_type',
      receiptType: 'receipt_type',
      status: 'status',
      paid_at: 'paid_at',
      paidAt: 'paid_at',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE payments SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const payments = readJson(paymentsFile);
  const index = payments.findIndex(payment => payment.id === id || payment.id === id?.toString());
  if (index === -1) return null;
  payments[index] = { ...payments[index], ...updates, updatedAt: new Date().toISOString() };
  writeJson(paymentsFile, payments);
  return payments[index];
};

// ==================== NOTIFICATIONS ====================
export const getNotifications = async (userId) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  }
  return readJson(notificationsFile)
    .filter(notification => (
      notification.userId?.toString() === userId?.toString() ||
      notification.user_id?.toString() === userId?.toString()
    ))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const createNotification = async (notificationData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO notifications (user_id, title, message, type, is_read, created_at)
       VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING *`,
      [
        notificationData.userId || notificationData.user_id,
        notificationData.title,
        notificationData.message || null,
        notificationData.type || 'info',
        notificationData.is_read !== undefined ? notificationData.is_read : false
      ]
    );
    return rows[0];
  }
  const notifications = readJson(notificationsFile);
  const newNotification = {
    id: `NOT-${Date.now()}`,
    userId: notificationData.userId || notificationData.user_id,
    title: notificationData.title,
    message: notificationData.message || null,
    type: notificationData.type || 'info',
    is_read: notificationData.is_read !== undefined ? notificationData.is_read : false,
    createdAt: new Date().toISOString(),
  };
  notifications.push(newNotification);
  writeJson(notificationsFile, notifications);
  return newNotification;
};

export const markNotificationAsRead = async (id) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('UPDATE notifications SET is_read = true WHERE id = $1 RETURNING *', [id]);
    return rows[0] || null;
  }
  const notifications = readJson(notificationsFile);
  const index = notifications.findIndex(notification => notification.id === id || notification.id === id?.toString());
  if (index === -1) return null;
  notifications[index] = { ...notifications[index], is_read: true, read: true };
  writeJson(notificationsFile, notifications);
  return notifications[index];
};

export const markAllNotificationsAsRead = async (userId) => {
  const p = getPool();
  if (p) {
    await query('UPDATE notifications SET is_read = true WHERE user_id = $1', [userId]);
    return true;
  }
  const notifications = readJson(notificationsFile).map(notification => (
    notification.userId?.toString() === userId?.toString() ||
    notification.user_id?.toString() === userId?.toString()
      ? { ...notification, is_read: true, read: true }
      : notification
  ));
  writeJson(notificationsFile, notifications);
  return true;
};

// ==================== CONTACTS ====================
export const getContacts = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM contacts ORDER BY created_at DESC');
    return rows;
  }
  return readJson(contactsFile).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

export const createContact = async (contactData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO contacts (name, email, phone, message, status, created_at)
       VALUES ($1,$2,$3,$4,$5,NOW()) RETURNING *`,
      [
        contactData.name,
        contactData.email || null,
        contactData.phone || null,
        contactData.message || null,
        contactData.status || 'pending'
      ]
    );
    return rows[0];
  }
  const contacts = readJson(contactsFile);
  const newContact = {
    id: `CON-${Date.now()}`,
    name: contactData.name,
    email: contactData.email || null,
    phone: contactData.phone || null,
    message: contactData.message || null,
    status: contactData.status || 'pending',
    createdAt: new Date().toISOString(),
  };
  contacts.push(newContact);
  writeJson(contactsFile, contacts);
  return newContact;
};

export const updateContact = async (id, updates) => {
  const p = getPool();
  if (p) {
    const { sets, values, nextIndex: idx } = buildUpdate(updates, {
      name: 'name',
      email: 'email',
      phone: 'phone',
      message: 'message',
      status: 'status',
    });
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE contacts SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const contacts = readJson(contactsFile);
  const index = contacts.findIndex(contact => contact.id === id || contact.id === id?.toString());
  if (index === -1) return null;
  contacts[index] = { ...contacts[index], ...updates, updatedAt: new Date().toISOString() };
  writeJson(contactsFile, contacts);
  return contacts[index];
};

// ==================== SETTINGS ====================
export const defaultSystemSettings = {
  systemName: 'Divisional Secretariat Permit System',
  supportEmail: 'support@permits.gov.lk',
  phoneNumber: '+94 11 2 123456',
  timezone: 'Asia/Colombo',
  language: 'English',
  dateFormat: 'DD/MM/YYYY',
  autoBackupEnabled: true,
  backupFrequency: 'Daily',
  notificationsEnabled: true,
  emailNotifications: true,
  smsNotifications: false,
  applicationFee: 5000,
  inspectionFee: 2000,
  renewalFee: 3000,
  lateFee: 1000,
};

export const getSystemSettings = async () => {
  const p = getPool();
  if (!p) {
    const settings = readJson(systemSettingsFile);
    return { ...defaultSystemSettings, ...(settings || {}) };
  }

  const { rows } = await query(
    'SELECT settings FROM system_settings WHERE id = $1 LIMIT 1',
    ['global']
  );
  return { ...defaultSystemSettings, ...(rows[0]?.settings || {}) };
};

export const updateSystemSettings = async (settings) => {
  const next = { ...defaultSystemSettings, ...settings };
  const p = getPool();
  if (!p) {
    writeJson(systemSettingsFile, next);
    return next;
  }

  const { rows } = await query(
    `INSERT INTO system_settings (id, settings, updated_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (id) DO UPDATE SET settings = EXCLUDED.settings, updated_at = NOW()
     RETURNING settings`,
    ['global', next]
  );
  return { ...defaultSystemSettings, ...(rows[0]?.settings || {}) };
};

// ==================== STAFF SESSIONS ====================
export const createStaffSessionRecord = async (token, staffId) => {
  const p = getPool();
  if (!p) {
    const sessions = readJson('staff-sessions.json');
    const session = {
      token,
      staff_id: staffId,
      staffId,
      createdAt: new Date().toISOString(),
    };

    const nextSessions = Array.isArray(sessions)
      ? Object.fromEntries(sessions.map((savedSession) => [savedSession.token, savedSession]))
      : { ...sessions };

    nextSessions[token] = session;
    writeJson('staff-sessions.json', nextSessions);

    return session;
  }

  const { rows } = await query(
    `INSERT INTO staff_sessions (token, staff_id, created_at)
     VALUES ($1, $2, NOW())
     RETURNING *`,
    [token, staffId]
  );
  return rows[0];
};

export const getStaffSession = async (token) => {
  const p = getPool();
  if (!p) {
    const sessions = readJson('staff-sessions.json');
    if (Array.isArray(sessions)) {
      return sessions.find((session) => session.token === token) || null;
    }

    const session = sessions[token];
    return session ? { token, ...session } : null;
  }

  const { rows } = await query(
    'SELECT * FROM staff_sessions WHERE token = $1 LIMIT 1',
    [token]
  );
  return rows[0] || null;
};

export const deleteStaffSession = async (token) => {
  const p = getPool();
  if (!p) {
    const sessions = readJson('staff-sessions.json');
    if (Array.isArray(sessions)) {
      const nextSessions = sessions.filter((session) => session.token !== token);
      writeJson('staff-sessions.json', nextSessions);
      return nextSessions.length !== sessions.length;
    }

    if (!sessions[token]) return false;
    const nextSessions = { ...sessions };
    delete nextSessions[token];
    writeJson('staff-sessions.json', nextSessions);
    return true;
  }

  const result = await query('DELETE FROM staff_sessions WHERE token = $1', [token]);
  return result.rowCount > 0;
};

// ==================== ADMIN SESSIONS ====================
export const createAdminSessionRecord = async (token, adminId) => {
  const p = getPool();
  if (!p) {
    const sessions = readJson('admin-sessions.json');
    const session = {
      token,
      admin_id: adminId,
      adminId,
      createdAt: new Date().toISOString(),
    };

    const nextSessions = Array.isArray(sessions)
      ? Object.fromEntries(sessions.map((savedSession) => [savedSession.token, savedSession]))
      : { ...sessions };

    nextSessions[token] = session;
    writeJson('admin-sessions.json', nextSessions);

    return session;
  }

  const { rows } = await query(
    `INSERT INTO admin_sessions (token, admin_id, created_at)
     VALUES ($1, $2, NOW())
     RETURNING *`,
    [token, adminId]
  );
  return rows[0];
};

export const getAdminSession = async (token) => {
  const p = getPool();
  if (!p) {
    const sessions = readJson('admin-sessions.json');
    if (Array.isArray(sessions)) {
      return sessions.find((session) => session.token === token) || null;
    }

    const session = sessions[token];
    return session ? { token, ...session } : null;
  }

  const { rows } = await query(
    'SELECT * FROM admin_sessions WHERE token = $1 LIMIT 1',
    [token]
  );
  return rows[0] || null;
};

export const deleteAdminSession = async (token) => {
  const p = getPool();
  if (!p) {
    const sessions = readJson('admin-sessions.json');
    if (Array.isArray(sessions)) {
      const nextSessions = sessions.filter((session) => session.token !== token);
      writeJson('admin-sessions.json', nextSessions);
      return nextSessions.length !== sessions.length;
    }

    if (!sessions[token]) return false;
    const nextSessions = { ...sessions };
    delete nextSessions[token];
    writeJson('admin-sessions.json', nextSessions);
    return true;
  }

  const result = await query('DELETE FROM admin_sessions WHERE token = $1', [token]);
  return result.rowCount > 0;
};

// ==================== UTILITY FUNCTIONS ====================
export const isPostgresEnabled = () => {
  return !!process.env.NEON_DATABASE_URL;
};

export const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = null;
  }
};
