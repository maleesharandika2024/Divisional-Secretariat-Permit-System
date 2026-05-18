const NOTIFY_URL = 'https://app.notify.lk/api/v1/send';

export const sendSmsOTP = async (phone, otp) => {
  const userId = process.env.NOTIFY_LK_USER_ID;
  const apiKey = process.env.NOTIFY_LK_API_KEY;
  const senderId = process.env.NOTIFY_LK_SENDER_ID || 'NotifyDEMO';

  if (!userId || !apiKey) {
    return { ok: false, note: 'Notify.lk SMS credentials are not configured' };
  }

  if (!phone) {
    return { ok: false, note: 'No phone number is registered for this account' };
  }

  const params = new URLSearchParams({
    user_id: userId,
    api_key: apiKey,
    sender_id: senderId,
    to: phone,
    message: `Your OTP is ${otp}`,
  });

  const response = await fetch(`${NOTIFY_URL}?${params.toString()}`, {
    method: 'GET',
    cache: 'no-store',
  });

  if (!response.ok) {
    return { ok: false, note: 'SMS failed' };
  }

  return { ok: true };
};
