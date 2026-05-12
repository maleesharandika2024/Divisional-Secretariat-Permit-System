'use client';

import React, { useState } from 'react';
import { parseJsonResponse } from '@/lib/api';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FaEnvelope,
  FaEyeSlash,
  FaHome,
  FaLock,
  FaRegUser,
  FaShieldAlt,
  FaSignInAlt,
  FaUser,
} from 'react-icons/fa';
import styles from './staffLogin.module.css';

export default function StaffLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('staff@example.com');
  const [password, setPassword] = useState('password');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStaffLogin = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('Please enter email and password');
        setLoading(false);
        return;
      }
      const res = await fetch('/api/staff/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      let json;
      try {
        json = await parseJsonResponse(res);
      } catch (e) {
        setError(e.message || 'Login failed');
        setLoading(false);
        return;
      }
      if (!res.ok) {
        setError(json.error || json.details || 'Login failed');
      } else {
        if (json.token) {
          try {
            document.cookie = `staff_token=${json.token}; path=/;`;
          } catch (e) {
            console.warn('Unable to set staff token cookie', e);
          }
        }
        if (json.staff) localStorage.setItem('user', JSON.stringify(json.staff));
        window.location.href = '/staff/dashboard';
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <header className={styles.navbar}>
        <button className={styles.logo} type="button" onClick={() => router.push('/')}>
          <Image src="/logo.avif" alt="Permit System Logo" width={58} height={58} />
          <span>Divisional Secretariat Permit System</span>
        </button>
        <button className={styles.homeLink} type="button" onClick={() => router.push('/')}>
          <FaHome /> Home
        </button>
      </header>

      <main className={styles.main}>
        <section className={styles.heroPanel}>
          <div className={styles.heroText}>
            <h1>Welcome Back!</h1>
            <p>Please sign in to your account to access the Divisional Secretariat Permit System.</p>
          </div>

          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.dots} />
            <div className={styles.ring} />
            <div className={styles.laptop}>
              <div className={styles.profileCircle}>
                <FaUser />
              </div>
              <span />
              <span />
              <button type="button">
                <FaLock />
              </button>
            </div>
            <div className={styles.securityShield}>
              <FaLock />
            </div>
            <div className={styles.plant}>
              <i />
              <i />
              <b />
            </div>
          </div>
        </section>

        <section className={styles.loginCard}>
          <div className={styles.loginIcon}>
            <FaRegUser />
          </div>
          <h2>Staff Login</h2>
          <div className={styles.titleUnderline} />

          <div className={styles.switchLinks}>
            <button className={`${styles.switchBtn} ${styles.activeSwitch}`} type="button">
              <FaRegUser /> Staff
            </button>
            <button className={styles.switchBtn} type="button" onClick={() => router.push('/admin-login')}>
              <FaShieldAlt /> Admin
            </button>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <form onSubmit={handleStaffLogin}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <span><FaEnvelope /></span>
                <input
                  type="email"
                  id="email"
                  placeholder="staff@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <div className={styles.inputWrapper}>
                <span><FaLock /></span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label="Toggle password visibility"
                >
                  <FaEyeSlash />
                </button>
              </div>
            </div>

            <div className={styles.formOptions}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <button type="button" className={styles.forgotButton} onClick={() => router.push('/staff-forgot-password')}>
                Forgot Password?
              </button>
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              <FaSignInAlt />
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </section>
      </main>

      <footer className={styles.footer}>
        <FaShieldAlt />
        <span>© 2026 Divisional Secretariat Permit System. All rights reserved.</span>
      </footer>
    </div>
  );
}
