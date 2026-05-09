import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { findStaffById } from '@/lib/db';

export const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

export const verifyPassword = (password, hash) => {
  return hashPassword(password) === hash;
};

export const generateToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

// --------- Simple session store (file-backed) ---------
const sessionsFile = path.join(process.cwd(), 'data', 'staff-sessions.json');

function ensureSessionsFile() {
  const dir = path.dirname(sessionsFile);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(sessionsFile)) fs.writeFileSync(sessionsFile, JSON.stringify({}));
}

function readSessions() {
  ensureSessionsFile();
  try {
    const raw = fs.readFileSync(sessionsFile, 'utf8');
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

function writeSessions(sessions) {
  ensureSessionsFile();
  fs.writeFileSync(sessionsFile, JSON.stringify(sessions, null, 2));
}

export const createStaffSession = (staffId) => {
  const token = generateToken();
  const sessions = readSessions();
  sessions[token] = { staffId, createdAt: new Date().toISOString() };
  writeSessions(sessions);
  return token;
};

export const getStaffIdFromToken = (token) => {
  if (!token) return null;
  const sessions = readSessions();
  return sessions[token] ? sessions[token].staffId : null;
};

export const destroyStaffSession = (token) => {
  if (!token) return false;
  const sessions = readSessions();
  if (sessions[token]) {
    delete sessions[token];
    writeSessions(sessions);
    return true;
  }
  return false;
};

export async function getStaffFromRequest(request) {
  try {
    const cookie = request.headers.get('cookie') || '';
    const match = cookie.match(/(?:^|; )staff_token=([^;]+)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    if (!token) return null;
    const staffId = getStaffIdFromToken(token);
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
