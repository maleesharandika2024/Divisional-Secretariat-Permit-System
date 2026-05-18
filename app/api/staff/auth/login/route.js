import { findStaffByEmail } from '@/lib/db';
import { verifyPassword, createStaffSession } from '@/lib/auth';

export async function POST(request) {
  try {
    const raw = await request.text();
    let body;
    try {
      body = JSON.parse(raw || '{}');
    } catch {
      return Response.json({ error: 'Invalid JSON', raw }, { status: 400 });
    }
    let { email, password, loginAs } = body;
    email = String(email || '').trim();
    password = String(password || '');
    loginAs = String(loginAs || '').trim().toLowerCase();

    console.log(`[staff-login] POST received. email=${email}`);

    if (!email || !password) {
      return Response.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const defaultAccounts = {
      'staff@example.com': { id: 'dev-staff', email: 'staff@example.com', name: 'Staff Officer', role: 'staff', status: 'active' },
      'admin@example.com': { id: 'dev-admin', email: 'admin@example.com', name: 'System Administrator', role: 'admin', status: 'active' },
    };

    const isRoleAllowed = (role) => {
      const normalizedRole = String(role || 'staff').trim().toLowerCase();
      if (loginAs === 'admin') return normalizedRole === 'admin';
      if (loginAs === 'staff') return normalizedRole !== 'admin';
      return true;
    };

    const roleError = loginAs === 'admin'
      ? 'Use an administrator account to sign in'
      : 'Use a staff account to sign in';

    const defaultAccount = defaultAccounts[email.toLowerCase()];
    if (!process.env.NEON_DATABASE_URL && defaultAccount && password === 'password') {
      if (!isRoleAllowed(defaultAccount.role)) {
        return Response.json({ error: roleError }, { status: 403 });
      }
      console.log(`[staff-login] applying dev shortcut for ${email}`);
      const token = await createStaffSession(defaultAccount.id);
      const res = Response.json(
        { message: 'Logged in (dev shortcut)', staff: defaultAccount, token },
        { status: 200 }
      );
      res.headers.set('Set-Cookie', `staff_token=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
      return res;
    }

    const staff = await findStaffByEmail(email);
    console.log(`[staff-login] staff record found=${!!staff}`);

    if (!staff) return Response.json({ error: 'Invalid credentials' }, { status: 401 });

    if (!verifyPassword(password, staff.password)) {
      console.log(`[staff-login] password verification failed for email=${email}`);
      return Response.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (staff.status && staff.status.toLowerCase() !== 'active') {
      return Response.json({ error: 'Account inactive' }, { status: 403 });
    }

    if (!isRoleAllowed(staff.role)) {
      return Response.json({ error: roleError }, { status: 403 });
    }

    const token = await createStaffSession(staff.id);
    console.log(`[staff-login] created session token for staffId=${staff.id} tokenPrefix=${token.slice(0,8)}`);

    const staffSafe = { ...staff };
    delete staffSafe.password;

    const res = Response.json({ message: 'Logged in', staff: staffSafe, token }, { status: 200 });
    res.headers.set('Set-Cookie', `staff_token=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=604800; SameSite=Lax`);
    return res;
  } catch (error) {
    return Response.json({ error: 'Login failed', details: error.message, stack: error.stack }, { status: 500 });
  }
}
