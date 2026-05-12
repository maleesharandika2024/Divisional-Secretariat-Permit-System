import { getStaff, updateStaff } from '@/lib/db';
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

    const staffMembers = await getStaff();
    const staff = staffMembers.find((member) => (member.resetToken || member.reset_token) === token);
    if (!staff) {
      return Response.json({ error: 'Invalid or expired token' }, { status: 400 });
    }

    const tokenExpiry = staff.resetTokenExpiry || staff.reset_token_expiry;
    if (!tokenExpiry || Date.now() > Number(tokenExpiry)) {
      return Response.json({ error: 'Token expired' }, { status: 400 });
    }

    await updateStaff(staff.id, {
      password: hashPassword(password),
      reset_token: null,
      reset_token_expiry: null,
    });

    return Response.json({ success: true, message: 'Password has been reset' }, { status: 200 });
  } catch (err) {
    console.error('Staff reset password error', err);
    return Response.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
