'use client';

import React, { useState } from 'react';
import { parseJsonResponse } from '@/lib/api';
import { useRouter } from 'next/navigation';
import {
  FaBell,
  FaChartBar,
  FaCheck,
  FaCog,
  FaEnvelope,
  FaEyeSlash,
  FaFileAlt,
  FaHome,
  FaLock,
  FaRegUser,
  FaShieldAlt,
  FaSignInAlt,
  FaUsers,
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
    <main className={styles.container}>
      <section className={styles.loginPanel}>
        <button type="button" className={styles.homeButton} onClick={() => router.push('/')}>
          <FaHome />
          Home
        </button>

        <div className={styles.brand}>
          <span className={styles.brandIcon}>
            <FaShieldAlt />
          </span>
          <div>
            <h1>Divisional Secretariat Permit System</h1>
            <p>Administrator account access</p>
          </div>
        </div>

        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <span className={styles.headerIcon}>
              <FaShieldAlt />
            </span>
            <h2>Admin Login</h2>
            <p>Sign in to manage permits, staff, reports, settings, and system activity.</p>
          </div>

          <div className={styles.serviceStrip} aria-label="Admin services">
            <span><FaUsers /> Users</span>
            <span><FaChartBar /> Reports</span>
            <span><FaCog /> Settings</span>
          </div>

          <div className={styles.accessNote}>
            <FaLock />
            <span>Authorized administrator sign in</span>
          </div>

          <div className={styles.switchLinks}>
            <button className={styles.switchBtn} type="button" onClick={() => router.push('/staff-login')}>
              <FaRegUser /> Staff
            </button>
            <button className={`${styles.switchBtn} ${styles.activeSwitch}`} type="button">
              <FaShieldAlt /> Admin
            </button>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          <form onSubmit={handleAdminLogin} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <FaEnvelope />
                <input
                  type="email"
                  id="email"
                  placeholder="admin@example.com"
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
              <button type="button" className={styles.forgotButton} onClick={() => router.push('/admin-forgot-password')}>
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
          <FaLock /> Protected access for authorized administrators
        </p>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            <p>Admin Workspace</p>
            <h2>Control system operations from one secure dashboard.</h2>
          </div>

          <div className={styles.dashboardPreview} aria-hidden="true">
            <div className={styles.previewHeader}>
              <FaShieldAlt />
              <div>
                <strong>System Overview</strong>
                <small>Administrative controls active</small>
              </div>
              <b>Secure</b>
            </div>
            <div className={styles.previewGrid}>
              <div><FaUsers /><span>Users</span></div>
              <div><FaFileAlt /><span>Permits</span></div>
              <div><FaChartBar /><span>Reports</span></div>
            </div>
            <div className={styles.previewFooter}>
              <span><FaBell /> Alerts monitored</span>
              <span><FaLock /> Access protected</span>
            </div>
          </div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <span><FaCheck /></span>
              <p>Manage citizens, staff records, and administrative permissions.</p>
            </div>
            <div className={styles.feature}>
              <span><FaBell /></span>
              <p>Review urgent updates, contact messages, and pending activity.</p>
            </div>
            <div className={styles.feature}>
              <span><FaCog /></span>
              <p>Configure system settings and monitor permit workflows.</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
