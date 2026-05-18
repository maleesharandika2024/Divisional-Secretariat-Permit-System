import { randomInt } from 'crypto';

const otpStore = globalThis.__dspsOtpStore || new Map();
globalThis.__dspsOtpStore = otpStore;

const OTP_EXPIRY_MS = 5 * 60 * 1000;

export const createOtp = (phone) => {
  const otp = String(randomInt(100000, 1000000));
  otpStore.set(phone, {
    otp,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
  });
  return otp;
};

export const verifyOtp = (phone, otp) => {
  const entry = otpStore.get(phone);
  if (!entry) return false;

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(phone);
    return false;
  }

  const isValid = String(entry.otp) === String(otp);
  if (isValid) otpStore.delete(phone);
  return isValid;
};
