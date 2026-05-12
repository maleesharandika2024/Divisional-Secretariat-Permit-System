'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaKey, FaLock, FaShieldAlt, FaUserTie } from 'react-icons/fa';
import styles from '@/app/staff-forgot-password/staffForgotPassword.module.css';

function StaffResetPasswordForm() {
  const router = useRouter();
  const search = useSearchParams();
  const token = (search.get('token') || '').trim();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!token) return setMessage('Invalid or missing token');
    if (password.length < 6) return setMessage('Password must be at least 6 characters');
    if (password !== confirmPassword) return setMessage('Passwords do not match');

    setLoading(true);
    try {
      const res = await fetch('/api/staff/auth/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setMessage('Password reset successfully. Redirecting to staff login...');
        setTimeout(() => router.push('/staff-login'), 900);
      } else {
        setMessage(data.error || 'Failed to reset password');
      }
    } catch (err) {
      console.error('staff reset error', err);
      setMessage('An error occurred');
    } finally {
      setLoading(false);
    }
  };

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
          <span className={styles.headerIcon}><FaKey /></span>
          <h2>Set Staff Password</h2>
          <p className={styles.subtitle}>Enter a new password to finish resetting your staff account.</p>

          {message && <div className={`${styles.alert} ${styles.error}`}>{message}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label>New Password</label>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className={styles.input} />
            </div>
            <div className={styles.formGroup}>
              <label>Confirm Password</label>
              <input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={styles.input} />
            </div>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Saving...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            <p>Secure Staff Recovery</p>
            <h2>Create a strong password for your staff workspace.</h2>
          </div>
          <div className={styles.securityCard}>
            <div className={styles.feature}><span><FaShieldAlt /></span><p>Use at least 6 characters and keep your password private.</p></div>
            <div className={styles.feature}><span><FaLock /></span><p>Your new password replaces the previous staff login password.</p></div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function StaffResetPassword() {
  return (
    <Suspense fallback={null}>
      <StaffResetPasswordForm />
    </Suspense>
  );
}
