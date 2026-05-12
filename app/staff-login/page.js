'use client';

import React, { useState } from 'react';
import { parseJsonResponse } from '@/lib/api';
import { useRouter } from 'next/navigation';
import {
  FaBell,
  FaCheck,
  FaClipboardList,
  FaEnvelope,
  FaEyeSlash,
  FaFileAlt,
  FaHome,
  FaLock,
  FaRegUser,
  FaShieldAlt,
  FaSignInAlt,
  FaUserCheck,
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
    <main className={styles.container}>
      <section className={styles.loginPanel}>
        <button type="button" className={styles.homeButton} onClick={() => router.push('/')}>
          <FaHome />
          Home
        </button>

        <div className={styles.brand}>
          <span className={styles.brandIcon}>
            <FaUserCheck />
          </span>
          <div>
            <h1>Divisional Secretariat Permit System</h1>
            <p>Staff account access</p>
          </div>
        </div>

        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <span className={styles.headerIcon}>
              <FaRegUser />
            </span>
            <h2>Staff Login</h2>
            <p>Sign in to review permit requests, update records, and manage daily office work.</p>
          </div>

          <div className={styles.serviceStrip} aria-label="Staff services">
            <span><FaClipboardList /> Tasks</span>
            <span><FaFileAlt /> Permits</span>
            <span><FaBell /> Updates</span>
          </div>

          <div className={styles.accessNote}>
            <FaLock />
            <span>Authorized staff sign in</span>
          </div>

          <div className={styles.switchLinks}>
            <button className={`${styles.switchBtn} ${styles.activeSwitch}`} type="button">
              <FaRegUser /> Staff
            </button>
            <button className={styles.switchBtn} type="button" onClick={() => router.push('/admin-login')}>
              <FaShieldAlt /> Admin
            </button>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <form onSubmit={handleStaffLogin} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <FaEnvelope />
                <input
                  type="email"
                  id="email"
                  placeholder="staff@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <div className={styles.inputWrapper}>
                <FaLock />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  disabled={loading}
                  required
                />
                <button
                  type="button"
                  className={styles.eyeButton}
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label="Toggle password visibility"
                  disabled={loading}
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
                  onChange={(event) => setRememberMe(event.target.checked)}
                  disabled={loading}
                />
                <span>Remember me</span>
              </label>
              <button type="button" className={styles.forgotButton} onClick={() => router.push('/staff-forgot-password')}>
                Forgot password?
              </button>
            </div>

            <button type="submit" className={styles.loginBtn} disabled={loading}>
              <FaSignInAlt />
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>

        <p className={styles.secureNote}>
          <FaLock /> Protected access for authorized staff members
        </p>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            <p>Staff Workspace</p>
            <h2>Handle permit service work from one focused dashboard.</h2>
          </div>

          <div className={styles.dashboardPreview} aria-hidden="true">
            <div className={styles.previewHeader}>
              <FaUserCheck />
              <div>
                <strong>Daily Work Queue</strong>
                <small>Staff controls ready</small>
              </div>
              <b>Active</b>
            </div>
            <div className={styles.previewGrid}>
              <div><FaClipboardList /><span>Tasks</span></div>
              <div><FaFileAlt /><span>Permits</span></div>
              <div><FaBell /><span>Notices</span></div>
            </div>
            <div className={styles.previewFooter}>
              <span><FaCheck /> Requests tracked</span>
              <span><FaLock /> Staff access</span>
            </div>
          </div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <span><FaCheck /></span>
              <p>Review applications, update statuses, and keep records accurate.</p>
            </div>
            <div className={styles.feature}>
              <span><FaBell /></span>
              <p>Stay aware of pending work, citizen messages, and new updates.</p>
            </div>
            <div className={styles.feature}>
              <span><FaClipboardList /></span>
              <p>Work through assigned tasks with a clear staff dashboard.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
