'use client';

import Link from 'next/link';
import styles from './AdminSidebar.module.css';

export default function AdminSidebar({ active = 'dashboard' }) {
  return (
    <aside className={styles.sidebar}>
      <h2>Admin Portal</h2>
      <ul>
        <li className={active === 'dashboard' ? styles.active : ''}><Link href="/admin/dashboard">Dashboard</Link></li>
        <li className={active === 'users' ? styles.active : ''}><Link href="/admin/user-management">User Management</Link></li>
        <li className={active === 'staff' ? styles.active : ''}><Link href="/admin/staff-management">Staff Management</Link></li>
        <li className={active === 'reports' ? styles.active : ''}><Link href="/admin/report">Reports & Analytics</Link></li>
        <li className={active === 'settings' ? styles.active : ''}><Link href="/admin/settings">Settings</Link></li>
        <li style={{ marginTop: '30px' }}><Link href="/">Logout</Link></li>
      </ul>
    </aside>
  );
}
