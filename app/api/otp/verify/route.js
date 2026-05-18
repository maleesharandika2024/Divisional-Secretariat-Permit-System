import { verifyOtp } from '@/lib/otp-store';

export async function POST(request) {
  try {
    const { phone, otp } = await request.json();

    if (!phone || !otp) {
      return Response.json(
        { success: false, message: 'Phone number and OTP are required' },
        { status: 400 }
      );
    }

    if (!verifyOtp(phone, otp)) {
      return Response.json(
        { success: false, message: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    return Response.json({ success: true, message: 'Verified' }, { status: 200 });
  } catch (error) {
    return Response.json(
      { success: false, message: 'Failed to verify OTP', details: error.message },
      { status: 500 }
    );
  }
}
