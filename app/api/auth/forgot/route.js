import { findUserByEmail, updateUser } from '@/lib/db';
import { generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = findUserByEmail(email);
    // Always return success to avoid leaking which emails exist
    if (!user) {
      return Response.json({ success: true, message: 'If the email exists we sent reset instructions.' }, { status: 200 });
    }

    const token = generateToken();
    const expiry = Date.now() + 1000 * 60 * 60; // 1 hour

    updateUser(user.id, { resetToken: token, resetTokenExpiry: expiry });

    // In a real app we'd email the token. For dev return token in response.
    return Response.json({ success: true, message: 'Reset token generated', token }, { status: 200 });
  } catch (err) {
    console.error('Forgot password error', err);
    return Response.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
