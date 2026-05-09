import { findUserByEmail, updateUser } from '@/lib/db';

export async function POST(request) {
  try {
    const { email, otp } = await request.json();
    if (!email || !otp) {
      return Response.json({ error: 'Email and OTP are required' }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return Response.json({ error: 'Invalid email or otp' }, { status: 400 });
    }

    // Normalize types
    const storedOtp = user.otp;
    const expiry = user.otpExpiry || user.otp_expiry;

    if (!storedOtp || !expiry || Date.now() > Number(expiry)) {
      return Response.json({ error: 'OTP expired or not found' }, { status: 400 });
    }

    if (String(storedOtp) !== String(otp)) {
      return Response.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    // Generate a short-lived reset token for the reset-password flow
    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const tokenExpiry = Date.now() + 1000 * 60 * 15; // 15 minutes

    await updateUser(user.id, {
      reset_token: token,
      reset_token_expiry: tokenExpiry,
      otp: null,
      otp_expiry: null,
    });

    return Response.json({ success: true, token }, { status: 200 });
  } catch (err) {
    console.error('Verify OTP error', err);
    return Response.json({ error: 'Failed to verify OTP' }, { status: 500 });
  }
}
