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

export const createStaffSession = async (staffId) => {
  const token = generateToken();
  await createStaffSessionRecord(token, staffId);
  return token;
};

export const getStaffIdFromToken = async (token) => {
  if (!token) return null;
  const session = await getStaffSession(token);
  return session?.staff_id || null;
};

export const destroyStaffSession = async (token) => {
  if (!token) return false;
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
    if (staffId === 'dev-staff') {
      return { id: 'dev-staff', email: 'staff@example.com', name: 'Staff Officer', role: 'staff', status: 'active' };
    }
    if (staffId === 'dev-admin') {
      return { id: 'dev-admin', email: 'admin@example.com', name: 'System Administrator', role: 'admin', status: 'active' };
    }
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
