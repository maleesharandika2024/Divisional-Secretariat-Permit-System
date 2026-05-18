import { findAdminByEmail, updateAdmin } from '@/lib/db';
import { generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { email, otp } = await request.json();
    if (!email || !otp) {
      return Response.json({ error: 'Email and OTP are required' }, { status: 400 });
    }

    const admin = await findAdminByEmail(email);
    if (!admin) return Response.json({ error: 'Invalid email or otp' }, { status: 400 });

    const storedOtp = admin.otp;
    const expiry = admin.otpExpiry || admin.otp_expiry;

    if (!storedOtp || !expiry || Date.now() > Number(expiry)) {
      return Response.json({ error: 'OTP expired or not found' }, { status: 400 });
    }

    if (String(storedOtp) !== String(otp)) {
      return Response.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    const token = generateToken();
    const tokenExpiry = Date.now() + 1000 * 60 * 15;

    await updateAdmin(admin.id, {
      reset_token: token,
      reset_token_expiry: tokenExpiry,
      otp: null,
      otp_expiry: null,
    });

    return Response.json({ success: true, token }, { status: 200 });
  } catch (err) {
    console.error('Admin verify otp error', err);
    return Response.json({ error: 'Failed to verify OTP' }, { status: 500 });
  }
}
