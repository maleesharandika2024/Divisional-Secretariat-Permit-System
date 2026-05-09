import { findUserByEmail, updateUser } from '@/lib/db';
import { sendOTP } from '@/lib/email';

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return Response.json({ error: 'Email is required' }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    // Always return success to avoid leaking which emails exist
    if (!user) {
      return Response.json({ success: true, message: 'If the email exists we sent reset instructions.' }, { status: 200 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000); // Generate 6-digit OTP
    const expiry = Date.now() + 1000 * 60 * 10; // 10 minutes

    await updateUser(user.id, { otp: String(otp), otp_expiry: expiry });

    // Send OTP via email
    const emailResult = await sendOTP(email, otp);

    return Response.json({
      success: true,
      message: emailResult?.note ? 'Email is not configured. Use the development OTP shown below.' : 'OTP sent to email',
      devOtp: emailResult?.note ? String(otp) : undefined,
    }, { status: 200 });
  } catch (err) {
    console.error('Forgot password error', err);
    return Response.json({ error: 'Failed to process request' }, { status: 500 });
  }
}
