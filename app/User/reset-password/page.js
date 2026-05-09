'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from '../forgot-password/forgotPassword.module.css';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

function ResetPasswordForm() {
  const router = useRouter();
  const search = useSearchParams();
  const token = (search.get('token') || '').trim();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!token) return setMessage('Invalid or missing token');
    if (password.length < 6) return setMessage('Password must be at least 6 characters');
    if (password !== confirmPassword) return setMessage('Passwords do not match');

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('Password reset successfully. Redirecting to login...');
        setTimeout(() => router.push('/user-login'), 800);
      } else {
        setMessage(data.error || 'Failed to reset password');
      }
    } catch (err) {
      console.error('reset error', err);
      setMessage('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.formBox}>
          <h1>Set New Password</h1>
          <p className={styles.subtitle}>Enter a new password to finish resetting your account.</p>

          {message && <div className={`${styles.alert} ${styles.error}`}>{message}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>New Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className={styles.input} />
            </div>

            <div className={styles.formGroup}>
              <label>Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={styles.input} />
            </div>

            <button type="submit" className={styles.submitBtn} disabled={loading}>{loading ? 'Saving...' : 'Reset Password'}</button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default function ResetPassword() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
