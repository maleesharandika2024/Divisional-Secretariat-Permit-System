'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import styles from './loginType.module.css';

const LoginType = () => {
  const router = useRouter();

  const handleUserLogin = () => {
    router.push('/user-login');
  };

  const handleStaffLogin = () => {
    router.push('/staff-login');
  };

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1>Welcome to Divisional Secretariat</h1>
          <p className={styles.subtitle}>Choose your login type to continue</p>
        </div>

        <div className={styles.cardContainer}>
          {/* User Card */}
          <div className={styles.card} onClick={handleUserLogin}>
            <div className={styles.icon}>
              👤
            </div>
            <h2>Citizen Login</h2>
            <p>Apply for permits, track applications, and manage your documents</p>
            <button className={styles.loginBtn}>
              Login as Citizen
            </button>
          </div>

          {/* Staff Card */}
          <div className={styles.card} onClick={handleStaffLogin}>
            <div className={styles.icon}>
              🏢
            </div>
            <h2>Staff/ Admin Login</h2>
            <p>Review applications, manage permits, and oversee operations</p>
            <button className={styles.loginBtn}>
              Login as Staff
            </button>
          </div>
        </div>

        <div className={styles.footer}>
          <p>Need help? <a href="/User/Contact">Contact Support</a></p>
        </div>
      </div>
    </div>
  );
};

export default LoginType;
