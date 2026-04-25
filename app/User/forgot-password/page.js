'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './forgotPassword.module.css';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    if (!email) {
      setMessage('Please enter your email address');
      setLoading(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage('Please enter a valid email address');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/auth/forgot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        setMessage('Reset link sent! Check your email for instructions.');
        setSubmitted(true);
        setTimeout(() => {
          router.push('/User/Login');
        }, 3000);
      } else {
        setMessage(data.error || 'Failed to process request');
      }
    } catch (err) {
      setMessage('An error occurred. Please try again later.');
      console.error('Forgot password error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.push('/user-login');
  };

  return (
    <div>
      <Navbar />
      <div className={styles.container}>
        <div className={styles.formBox}>
          <h1>Reset Your Password</h1>
          <p className={styles.subtitle}>
            Enter your email address and we'll send you a link to reset your password
          </p>

          {!submitted ? (
            <form onSubmit={handleSubmit} className={styles.form}>
              {message && (
                <div className={`${styles.alert} ${message.includes('error') || message.includes('Please') ? styles.error : ''}`}>
                  {message}
                </div>
              )}

              <div className={styles.formGroup}>
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className={styles.input}
                  disabled={loading}
                />
              </div>

              <button
                type="submit"
                className={styles.submitBtn}
                disabled={loading}
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>

              <button
                type="button"
                className={styles.backBtn}
                onClick={handleBackToLogin}
                disabled={loading}
              >
                Back to Login
              </button>
            </form>
          ) : (
            <div className={styles.successMessage}>
              <div className={styles.successIcon}>✓</div>
              <h2>Check Your Email</h2>
              <p>We've sent a password reset link to <strong>{email}</strong></p>
              <p>Please check your email and follow the instructions to reset your password.</p>
              <p className={styles.redirectText}>Redirecting to login...</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}