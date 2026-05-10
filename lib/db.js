import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';

/*
  This module provides a PostgreSQL database abstraction layer (e.g. Neon).
  When `NEON_DATABASE_URL` is defined in the environment, it uses Postgres.
  Otherwise, it falls back to the existing JSON file store.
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
    return null;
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

// ---------- JSON fallback helpers ----------
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
const usersFile = path.join(dataDir, 'users.json');
const applicationsFile = path.join(dataDir, 'applications.json');
const permitsFile = path.join(dataDir, 'permits.json');
const staffFile = path.join(dataDir, 'staff.json');
const contactsFile = path.join(dataDir, 'contacts.json');
const notificationsFile = path.join(dataDir, 'notifications.json');
const paymentsFile = path.join(dataDir, 'payments.json');

const initializeFiles = () => {
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(applicationsFile)) {
    fs.writeFileSync(applicationsFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(permitsFile)) {
    const defaultPermits = [
      { id: 1, name: 'Tree Felling', description: 'Request permission for cutting down trees' },
      { id: 2, name: 'Animal Transport', description: 'Obtain legal clearance for transporting livestock' },
      { id: 3, name: 'Business Registration', description: 'Register a new business name' },
      { id: 4, name: 'Liquor Sales', description: 'Apply for or renew permits regarding liquor sale' },
      { id: 5, name: 'Mining Permit', description: 'Permission for sand, soil, or mineral extraction' },
      { id: 6, name: 'Gun Powder', description: 'Permission for storage and use of gun powder' },
    ];
    fs.writeFileSync(permitsFile, JSON.stringify(defaultPermits, null, 2));
  }
  if (!fs.existsSync(staffFile)) {
    fs.writeFileSync(staffFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(contactsFile)) {
    fs.writeFileSync(contactsFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(notificationsFile)) {
    fs.writeFileSync(notificationsFile, JSON.stringify([], null, 2));
  }
  if (!fs.existsSync(paymentsFile)) {
    fs.writeFileSync(paymentsFile, JSON.stringify([], null, 2));
  }
};
initializeFiles();

function readJson(file) {
  const data = fs.readFileSync(file, 'utf-8');
  return JSON.parse(data);
}
function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ==================== USERS ====================
export const getUsers = async () => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM users ORDER BY created_at DESC');
    return rows;
  }
  return readJson(usersFile);
};

export const findUserByEmail = async (email) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM users WHERE email = $1 LIMIT 1', [email]);
    return rows[0] || null;
  }
  return getUsers().then(users => {
    const target = String(email || '').trim().toLowerCase();
    return users.find(u => String(u.email || '').trim().toLowerCase() === target) || null;
  });
};

export const findUserById = async (id) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM users WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  return getUsers().then(users => users.find(u => u.id === id || u.id === id.toString()));
};

export const createUser = async (userData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO users (email, name, full_name, nic, phone, password, role, status, verified, created_at) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW()) RETURNING *`,
      [
        userData.email,
        userData.name || userData.fullName || null,
        userData.fullName || userData.name || null,
        userData.nic || null,
        userData.phone || null,
        userData.password,
        userData.role || 'citizen',
        userData.status || 'active',
        userData.verified || false
      ]
    );
    return rows[0];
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
    const sets = [];
    const values = [];
    let idx = 1;
    for (const key in updates) {
      if (updates[key] !== undefined) {
        sets.push(`${key} = $${idx}`);
        values.push(updates[key]);
        idx++;
      }
    }
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE users SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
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
      `INSERT INTO staff (email, name, nic, phone, password, role, department, designation, status, created_at) 
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW()) RETURNING *`,
      [
        staffData.email,
        staffData.name,
        staffData.nic || null,
        staffData.phone || null,
        staffData.password,
        staffData.role || 'staff',
        staffData.department || null,
        staffData.designation || null,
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
    const sets = [];
    const values = [];
    let idx = 1;
    for (const key in updates) {
      if (updates[key] !== undefined) {
        sets.push(`${key} = $${idx}`);
        values.push(updates[key]);
        idx++;
      }
    }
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
    const { rows } = await query('SELECT * FROM permits WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  const permits = await getPermits();
  return permits.find(p => p.id === id || p.id === id.toString());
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
    const sets = [];
    const values = [];
    let idx = 1;
    for (const key in updates) {
      if (updates[key] !== undefined) {
        sets.push(`${key} = $${idx}`);
        values.push(key === 'required_documents' || key === 'requiredDocuments' 
          ? JSON.stringify(updates[key]) 
          : updates[key]);
        idx++;
      }
    }
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE permits SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const permits = readJson(permitsFile);
  const index = permits.findIndex(p => p.id === id || p.id === id.toString());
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
  const filtered = permits.filter(p => p.id !== id && p.id !== id.toString());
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
    const { rows } = await query('SELECT * FROM applications WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows;
  }
  const applications = await getApplications();
  return applications.filter(app => app.userId === userId || app.user_id === userId);
};

export const getApplicationById = async (id) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM applications WHERE id = $1 LIMIT 1', [id]);
    return rows[0] || null;
  }
  const applications = await getApplications();
  return applications.find(app => app.id === id || app.id === id.toString());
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
      `INSERT INTO applications (user_id, permit_type, permit_id, location, description, documents, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING *`,
      [
        appData.userId || appData.user_id,
        appData.permitType || appData.permit_type,
        appData.permitId || appData.permit_id || null,
        appData.location,
        appData.description || '',
        JSON.stringify(appData.documents || []),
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
    const sets = [];
    const values = [];
    let idx = 1;
    for (const key in updates) {
      if (updates[key] !== undefined) {
        sets.push(`${key} = $${idx}`);
        values.push(key === 'documents' ? JSON.stringify(updates[key]) : updates[key]);
        idx++;
      }
    }
    if (sets.length === 0) return null;
    values.push(id);
    const { rows } = await query(
      `UPDATE applications SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${idx} RETURNING *`,
      values
    );
    return rows[0] || null;
  }
  const applications = readJson(applicationsFile);
  const index = applications.findIndex(app => app.id === id || app.id === id.toString());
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
    const { rows } = await query('SELECT * FROM payments WHERE application_id = $1', [applicationId]);
    return rows;
  }
  const payments = await getPayments();
  return payments.filter(payment => payment.applicationId === applicationId || payment.application_id === applicationId);
};

export const getPaymentsByUserId = async (userId) => {
  const p = getPool();
  if (p) {
    const { rows } = await query('SELECT * FROM payments WHERE user_id = $1 ORDER BY created_at DESC', [userId]);
    return rows;
  }
  const payments = await getPayments();
  return payments.filter(payment => payment.userId === userId || payment.user_id === userId);
};

export const createPayment = async (paymentData) => {
  const p = getPool();
  if (p) {
    const { rows } = await query(
      `INSERT INTO payments (application_id, user_id, amount, payment_method, transaction_id, status, paid_at, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW()) RETURNING *`,
      [
        paymentData.applicationId || paymentData.application_id,
        paymentData.userId || paymentData.user_id,
        paymentData.amount,
        paymentData.paymentMethod || paymentData.payment_method || 'Cash Deposit',
        paymentData.transactionId || paymentData.transaction_id || null,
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
    receipt: paymentData.receipt || null,
    receiptName: paymentData.receiptName || null,
    receiptType: paymentData.receiptType || null,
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
    const sets = [];
    const values = [];
    let idx = 1;
    for (const key in updates) {
      if (updates[key] !== undefined) {
        sets.push(`${key} = $${idx}`);
        values.push(updates[key]);
        idx++;
      }
    }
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
    const sets = [];
    const values = [];
    let idx = 1;
    for (const key in updates) {
      if (updates[key] !== undefined) {
        sets.push(`${key} = $${idx}`);
        values.push(updates[key]);
        idx++;
      }
    }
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
