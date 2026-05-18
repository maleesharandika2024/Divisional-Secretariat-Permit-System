import { findAdminByEmail } from '@/lib/db';
import { createAdminSession, verifyPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const { email: rawEmail, password: rawPassword } = await request.json();
    const email = String(rawEmail || '').trim();
    const password = String(rawPassword || '');

    if (!email || !password) {
      return Response.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const admin = await findAdminByEmail(email);
    if (!admin || !verifyPassword(password, admin.password)) {
      return Response.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (admin.status && String(admin.status).toLowerCase() !== 'active') {
      return Response.json({ error: 'Account inactive' }, { status: 403 });
    }

    const token = await createAdminSession(admin.id);
    const safeAdmin = { ...admin, role: 'admin' };
    delete safeAdmin.password;

    const res = Response.json({ message: 'Logged in', admin: safeAdmin, token }, { status: 200 });
    res.headers.set('Set-Cookie', `admin_token=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
    return res;
  } catch (error) {
    return Response.json({ error: 'Login failed', details: error.message }, { status: 500 });
  }
}
