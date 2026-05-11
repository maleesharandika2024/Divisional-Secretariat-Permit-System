import crypto from 'crypto';
import {
  createStaffSessionRecord,
  deleteStaffSession,
  findStaffById,
  getStaffSession,
} from '@/lib/db';

export const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

export const verifyPassword = (password, hash) => {
  return hashPassword(password) === hash;
};

export const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const devStaffAccounts = {
  'dev-staff': { id: 'dev-staff', email: 'staff@example.com', name: 'Staff Officer', role: 'staff', status: 'active' },
  'dev-admin': { id: 'dev-admin', email: 'admin@example.com', name: 'System Administrator', role: 'admin', status: 'active' },
};

const createDevSessionToken = (staffId) => {
  const nonce = generateToken();
  const payload = `${staffId}.${nonce}`;
  const signature = crypto
    .createHmac('sha256', process.env.AUTH_SECRET || 'local-dev-staff-session')
    .update(payload)
    .digest('hex');

  return `dev.${payload}.${signature}`;
};

const getDevStaffIdFromToken = (token) => {
  if (!token?.startsWith('dev.')) return null;

  const [, staffId, nonce, signature] = token.split('.');
  if (!devStaffAccounts[staffId] || !nonce || !signature) return null;

  const payload = `${staffId}.${nonce}`;
  const expected = crypto
    .createHmac('sha256', process.env.AUTH_SECRET || 'local-dev-staff-session')
    .update(payload)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) ? staffId : null;
  } catch {
    return null;
  }
};

export const createStaffSession = async (staffId) => {
  if (!process.env.NEON_DATABASE_URL && devStaffAccounts[staffId]) {
    return createDevSessionToken(staffId);
  }

  const token = generateToken();
  await createStaffSessionRecord(token, staffId);
  return token;
};

export const getStaffIdFromToken = async (token) => {
  if (!token) return null;
  const devStaffId = getDevStaffIdFromToken(token);
  if (devStaffId) return devStaffId;
  if (!process.env.NEON_DATABASE_URL) return null;

  const session = await getStaffSession(token);
  return session?.staff_id || null;
};

export const destroyStaffSession = async (token) => {
  if (!token) return false;
  if (getDevStaffIdFromToken(token)) return true;
  if (!process.env.NEON_DATABASE_URL) return false;
  return deleteStaffSession(token);
};

export async function getStaffFromRequest(request) {
  try {
    const cookie = request.headers.get('cookie') || '';
    const match = cookie.match(/(?:^|; )staff_token=([^;]+)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    if (!token) return null;
    const staffId = await getStaffIdFromToken(token);
    if (!staffId) return null;
    if (devStaffAccounts[staffId]) return devStaffAccounts[staffId];

    const staff = await findStaffById(staffId);
    return staff || null;
  } catch {
    return null;
  }
}

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateNIC = (nic) => {
  const value = String(nic || '').trim();
  return /^[0-9]{9}[VXvx]$/.test(value) || /^[0-9]{12}$/.test(value);
};

export const validatePhone = (phone) => {
  // Sri Lankan phone number format
  const phoneRegex = /^(?:\+94|0)[0-9]{9}$/;
  return phoneRegex.test(phone);
};
