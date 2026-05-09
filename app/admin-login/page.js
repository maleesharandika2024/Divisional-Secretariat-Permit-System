'use client';

import React, { useState } from 'react';
import { parseJsonResponse } from '@/lib/api';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  FaChartBar,
  FaEnvelope,
  FaEyeSlash,
  FaHome,
  FaLock,
  FaRegUser,
  FaShieldAlt,
  FaSignInAlt,
  FaUsers,
  FaCog,
} from 'react-icons/fa';
import styles from './adminLogin.module.css';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('password');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (event) => {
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
        const role = json.staff && json.staff.role ? String(json.staff.role).toLowerCase() : 'staff';
        if (role === 'admin') {
          router.push('/admin/dashboard');
        } else {
          setError('User is not an administrator');
        }
      }
    } catch (err) {
      console.error('Admin login error:', err);
      setError('Login failed. Please try again.');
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
          <div className={styles.dotsLeft} />
          <div className={styles.dotsRight} />

          <div className={styles.heroText}>
            <h1>Welcome Back, Admin!</h1>
            <p>
              Securely access the Divisional Secretariat Permit System and manage permits,
              staff, and system activities.
            </p>
            <span className={styles.heroLine} />
          </div>

          <div className={styles.capabilities}>
            <article>
              <span><FaShieldAlt /></span>
              <div>
                <h3>Secure Access</h3>
                <p>Advanced security to protect sensitive information.</p>
              </div>
            </article>
            <article>
              <span><FaChartBar /></span>
              <div>
                <h3>Manage & Monitor</h3>
                <p>Manage permits, staff, and system activities in one place.</p>
              </div>
            </article>
            <article>
              <span><FaUsers /></span>
              <div>
                <h3>Reports & Analytics</h3>
                <p>Generate reports and gain insights with real-time analytics.</p>
              </div>
            </article>
            <article>
              <span><FaCog /></span>
              <div>
                <h3>System Control</h3>
                <p>Configure system settings and manage user roles.</p>
              </div>
            </article>
          </div>

          <div className={styles.adminArt} aria-hidden="true">
            <div className={styles.plant}>
              <i />
              <i />
              <i />
              <b />
            </div>
            <div className={styles.monitor}>
              <aside>
                <span />
                <span />
                <span />
                <span />
              </aside>
              <section>
                <div className={styles.topBar} />
                <div className={styles.chartBars}>
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <div className={styles.dashboardCards}>
                  <span />
                  <span />
                  <span />
                </div>
              </section>
            </div>
            <div className={styles.lockShield}>
              <FaLock />
            </div>
          </div>
        </section>

        <section className={styles.loginCard}>
          <div className={styles.loginIcon}>
            <FaShieldAlt />
          </div>
          <h2>Admin Login</h2>
          <div className={styles.titleUnderline} />

          <div className={styles.switchLinks}>
            <button className={styles.switchBtn} type="button" onClick={() => router.push('/staff-login')}>
              <FaRegUser /> Staff
            </button>
            <button className={`${styles.switchBtn} ${styles.activeSwitch}`} type="button">
              <FaShieldAlt /> Admin
            </button>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <form onSubmit={handleAdminLogin}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <span><FaEnvelope /></span>
                <input
                  type="email"
                  id="email"
                  placeholder="admin@example.com"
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
              <button type="button" className={styles.forgotButton}>
                Forgot Password?
              </button>
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              <FaSignInAlt />
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <div className={styles.divider}>
              <span>or</span>
            </div>

            <button type="button" className={styles.secureAccess}>
              <FaShieldAlt /> Secure Government Access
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
