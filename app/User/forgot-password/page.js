'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './forgotPassword.module.css';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function ForgotPassword() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1 = enter email, 2 = enter otp
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendSeconds, setResendSeconds] = useState(30);
  const inputsRef = useRef([]);

  useEffect(() => {
    let t;
    if (step === 2 && resendSeconds > 0) {
      t = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    }
    return () => clearTimeout(t);
  }, [step, resendSeconds]);

  const startResendTimer = () => setResendSeconds(30);

  const sendOtp = async () => {
    setMessage('');
    if (!email) return setMessage('Please enter your email address');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMessage('Please enter a valid email address');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) {
        setStep(2);
        setMessage(data.devOtp ? `Development OTP: ${data.devOtp}` : data.message || 'OTP sent to email');
        startResendTimer();
        // focus first otp input after small delay
        setTimeout(() => inputsRef.current[0]?.focus(), 150);
      } else {
        setMessage(data.error || 'Failed to send OTP');
      }
    } catch (err) {
      console.error('sendOtp error', err);
      setMessage('An error occurred. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    sendOtp();
  };

  const handleResend = async () => {
    if (resendSeconds > 0) return;
    await sendOtp();
  };

  const handleChangeOtp = (index, value) => {
    if (!/^[0-9]?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePasteOtp = (e) => {
    const paste = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '');
    if (paste.length === 6) {
      const arr = paste.split('');
      setOtp(arr);
      setTimeout(() => inputsRef.current[5]?.focus(), 0);
    }
  };

  const verifyOtp = async () => {
    setMessage('');
    const code = otp.join('');
    if (code.length !== 6) return setMessage('Please enter the 6-digit OTP');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const data = await res.json();
      if (data.success && data.token) {
        router.push(`/User/reset-password?token=${data.token}`);
      } else {
        setMessage(data.error || 'Invalid OTP');
      }
    } catch (err) {
      console.error('verifyOtp error', err);
      setMessage('An error occurred verifying OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => router.push('/User/Login');
  const handleChangeEmail = () => {
    setStep(1);
    setOtp(['', '', '', '', '', '']);
    setMessage('');
  };

  return (
    <div>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.formBox}>
          <h1>{step === 1 ? 'Verify Your Email' : 'Enter OTP'}</h1>
          <p className={styles.subtitle}>
            {step === 1
              ? "Enter your email address and we'll send you a 6-digit OTP code."
              : `We've sent a 6-digit OTP code to ${email}`}
          </p>

          {message && (
            <div className={`${styles.alert} ${message.toLowerCase().includes('please') || message.toLowerCase().includes('invalid') ? styles.error : ''}`}>
              {message}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleEmailSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={styles.input}
                  disabled={loading}
                />
              </div>

              <button type="submit" className={styles.submitBtn} disabled={loading}>
                {loading ? 'Sending...' : 'Send OTP'}
              </button>

              <button type="button" className={styles.backBtn} onClick={handleBackToLogin} disabled={loading}>
                Back to Login
              </button>
            </form>
          ) : (
            <div className={styles.form}>
              <div className={styles.formGroup} onPaste={handlePasteOtp}>
                <label>OTP Code</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (inputsRef.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleChangeOtp(i, e.target.value)}
                      className={styles.input}
                      style={{ width: 48, textAlign: 'center' }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ marginTop: 10 }}>
                {resendSeconds > 0 ? (
                  <p style={{ color: '#666' }}>Didn&apos;t receive the code? Resend OTP in <strong>{String(resendSeconds).padStart(2, '0')}</strong></p>
                ) : (
                  <button type="button" className={styles.submitBtn} onClick={handleResend} disabled={loading}>
                    Resend OTP
                  </button>
                )}
              </div>

              <button type="button" className={styles.submitBtn} onClick={verifyOtp} disabled={loading} style={{ marginTop: 16 }}>
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>

              <button type="button" className={styles.backBtn} onClick={handleChangeEmail} disabled={loading} style={{ marginTop: 8 }}>
                Change Email
              </button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
