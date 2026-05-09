import { getUsers, updateUser } from '@/lib/db';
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

    const users = await getUsers();
    const user = users.find(u => (u.resetToken || u.reset_token) === token);
    if (!user) {
      return Response.json({ error: 'Invalid or expired token' }, { status: 400 });
    }

    const tokenExpiry = user.resetTokenExpiry || user.reset_token_expiry;
    if (!tokenExpiry || Date.now() > Number(tokenExpiry)) {
      return Response.json({ error: 'Token expired' }, { status: 400 });
    }

    // Update password and clear reset token
    const hashed = hashPassword(password);
    await updateUser(user.id, { password: hashed, reset_token: null, reset_token_expiry: null });

    return Response.json({ success: true, message: 'Password has been reset' }, { status: 200 });
  } catch (err) {
    console.error('Reset password error', err);
    return Response.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
