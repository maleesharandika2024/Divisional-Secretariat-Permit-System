'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaEnvelope, FaKey, FaLock, FaShieldAlt, FaUserTie } from 'react-icons/fa';
import styles from './staffForgotPassword.module.css';

export default function StaffForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(30);
  const inputsRef = useRef([]);

  useEffect(() => {
    let timer;
    if (step === 2 && resendSeconds > 0) {
      timer = setTimeout(() => setResendSeconds((seconds) => seconds - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [step, resendSeconds]);

  const sendOtp = async () => {
    setMessage('');
    if (!email) return setMessage('Please enter your staff email address');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMessage('Please enter a valid email address');
    setLoading(true);
    try {
      const res = await fetch('/api/staff/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setStep(2);
        setResendSeconds(30);
        setMessage(data.devOtp ? `Development OTP: ${data.devOtp}` : data.message || 'OTP sent to email');
        setTimeout(() => inputsRef.current[0]?.focus(), 150);
      } else {
        setMessage(data.error || 'Failed to send OTP');
      }
    } catch (err) {
      console.error('send staff otp error', err);
      setMessage('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeOtp = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handlePasteOtp = (event) => {
    const paste = event.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (paste.length === 6) {
      setOtp(paste.split(''));
      setTimeout(() => inputsRef.current[5]?.focus(), 0);
    }
  };

  const verifyOtp = async () => {
    setMessage('');
    const code = otp.join('');
    if (code.length !== 6) return setMessage('Please enter the 6-digit OTP');
    setLoading(true);
    try {
      const res = await fetch('/api/staff/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        router.push(`/staff-reset-password?token=${data.token}`);
      } else {
        setMessage(data.error || 'Invalid OTP');
      }
    } catch (err) {
      console.error('verify staff otp error', err);
      setMessage('An error occurred verifying OTP');
    } finally {
      setLoading(false);
    }
  };

  const isError = message.toLowerCase().includes('please') || message.toLowerCase().includes('invalid') || message.toLowerCase().includes('failed');

  return (
    <main className={styles.page}>
      <section className={styles.formPanel}>
        <div className={styles.brand}>
          <span className={styles.brandIcon}><FaUserTie /></span>
          <div>
            <h1>Staff Portal</h1>
            <p>Account recovery</p>
          </div>
        </div>

        <div className={styles.card}>
          <span className={styles.headerIcon}>{step === 1 ? <FaEnvelope /> : <FaKey />}</span>
          <h2>{step === 1 ? 'Reset Staff Password' : 'Enter Staff OTP'}</h2>
          <p className={styles.subtitle}>
            {step === 1
              ? "Enter your staff email address and we'll send you a 6-digit OTP code."
              : `We've sent a 6-digit OTP code to ${email}`}
          </p>

          {message && <div className={`${styles.alert} ${isError ? styles.error : ''}`}>{message}</div>}

          {step === 1 ? (
            <form onSubmit={(event) => { event.preventDefault(); sendOtp(); }} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email">Staff Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="staff@example.com"
                  className={styles.input}
                  disabled={loading}
                />
              </div>
              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
              <button type="button" className={styles.backBtn} onClick={() => router.push('/staff-login')} disabled={loading}>
                Back to Staff Login
              </button>
            </form>
          ) : (
            <div className={styles.form}>
              <div className={styles.formGroup} onPaste={handlePasteOtp}>
                <label>OTP Code</label>
                <div className={styles.otpRow}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(element) => (inputsRef.current[index] = element)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(event) => handleChangeOtp(index, event.target.value)}
                      className={`${styles.input} ${styles.otpInput}`}
                    />
                  ))}
                </div>
              </div>

              {resendSeconds > 0 ? (
                <p className={styles.timerText}>Didn&apos;t receive the code? Resend OTP in <strong>{String(resendSeconds).padStart(2, '0')}</strong></p>
              ) : (
                <button type="button" className={styles.submitBtn} onClick={sendOtp} disabled={loading}>
                  Resend OTP
                </button>
              )}

              <button type="button" className={styles.submitBtn} onClick={verifyOtp} disabled={loading}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button type="button" className={styles.backBtn} onClick={() => { setStep(1); setOtp(['', '', '', '', '', '']); }} disabled={loading}>
                Change Email
              </button>
            </div>
          )}
        </div>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            <p>Secure Staff Recovery</p>
            <h2>Restore access to your staff workspace safely.</h2>
          </div>
          <div className={styles.securityCard}>
            <div className={styles.feature}><span><FaShieldAlt /></span><p>OTP verification protects staff accounts from unauthorized reset attempts.</p></div>
            <div className={styles.feature}><span><FaLock /></span><p>Reset links expire quickly and can only be used after verification.</p></div>
            <div className={styles.feature}><span><FaUserTie /></span><p>Use the email address assigned to your staff account.</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}
