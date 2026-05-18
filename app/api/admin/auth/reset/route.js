import { getAdmins, updateAdmin } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(request) {
  try {
    const { token, password, confirmPassword } = await request.json();
    if (!token || !password || !confirmPassword) {
      return Response.json({ error: 'Token and passwords are required' }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return Response.json({ error: 'Passwords do not match' }, { status: 400 });
    }
    if (password.length < 6) {
      return Response.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const admins = await getAdmins();
    const admin = admins.find((member) => (member.resetToken || member.reset_token) === token);
    if (!admin) return Response.json({ error: 'Invalid or expired token' }, { status: 400 });

    const tokenExpiry = admin.resetTokenExpiry || admin.reset_token_expiry;
    if (!tokenExpiry || Date.now() > Number(tokenExpiry)) {
      return Response.json({ error: 'Token expired' }, { status: 400 });
    }

    await updateAdmin(admin.id, {
      password: hashPassword(password),
      reset_token: null,
      reset_token_expiry: null,
    });

    return Response.json({ success: true, message: 'Password has been reset' }, { status: 200 });
  } catch (err) {
    console.error('Admin reset password error', err);
    return Response.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
