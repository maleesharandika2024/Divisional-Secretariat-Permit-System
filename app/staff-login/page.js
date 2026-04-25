'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './staffLogin.module.css';

export default function StaffLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStaffLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      // For demo purposes, allow login with any credentials
      // In production, this should validate against a backend API
      if (email && password) {
        const staffUser = {
          id: Math.random().toString(),
          email: email,
          fullName: 'Staff Officer',
          role: 'STAFF'
        };

        localStorage.setItem('user', JSON.stringify(staffUser));
        router.push('/staff/add-application');
      } else {
        setError('Please enter email and password');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <header className={styles.navbar}>
        <div className={styles.logo}>
          <img src="/logo.avif" alt="Logo" />
          <h2>Divisional Secretariat Permit System</h2>
        </div>
      </header>

      <main className={styles.loginContainer}>
        <div className={styles.loginCard}>
          <h2>Staff Login</h2>
          {error && <div className={styles.errorMessage}>{error}</div>}
          
          <form onSubmit={handleStaffLogin}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                placeholder="Enter your staff email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              {loading ? 'Logging in...' : 'Staff Login'}
            </button>
          </form>

          <div className={styles.footer}>
            <p>© 2028 Divisional Secretariat Permit System. All Rights Reserved.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
