import { createOtp } from '@/lib/otp-store';
import { sendSmsOTP } from '@/lib/notify-sms';

export async function POST(request) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return Response.json({ error: 'Phone number is required' }, { status: 400 });
    }

    const otp = createOtp(phone);
    const smsResult = await sendSmsOTP(phone, otp);

    if (!smsResult.ok) {
      return Response.json({ error: smsResult.note || 'SMS failed' }, { status: 500 });
    }

    return Response.json({ success: true, message: 'OTP sent' }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to send OTP', details: error.message },
      { status: 500 }
    );
  }
}
