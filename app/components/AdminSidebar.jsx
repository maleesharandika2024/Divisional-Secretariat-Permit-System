'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './AdminSidebar.module.css';
import {
  FaChartBar,
  FaClipboardList,
  FaCog,
  FaEnvelope,
  FaShieldAlt,
  FaSignOutAlt,
  FaTachometerAlt,
  FaUserTie,
  FaUsers,
} from 'react-icons/fa';

const menuItems = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin/dashboard', icon: FaTachometerAlt },
  { key: 'users', label: 'User Management', href: '/admin/user-management', icon: FaUsers },
  { key: 'add-application', label: 'Add Application', href: '/admin/add-application', icon: FaClipboardList },
  { key: 'staff', label: 'Staff Management', href: '/admin/staff-management', icon: FaUserTie },
  { key: 'contacts', label: 'Contact Messages', href: '/admin/contact-messages', icon: FaEnvelope },
  { key: 'reports', label: 'Reports & Analytics', href: '/admin/report', icon: FaChartBar },
  { key: 'settings', label: 'Settings', href: '/admin/settings', icon: FaCog },
];

const activeAliases = {
  'User Management': 'users',
  'Staff Management': 'staff',
  Settings: 'settings',
};

export default function AdminSidebar({ active = 'dashboard' }) {
  const router = useRouter();
  const pathname = usePathname();
  const normalizedActive = activeAliases[active] || active;

  const handleLogout = () => {
    (async () => {
      try {
        await fetch('/api/admin/auth/logout', { method: 'POST' });
      } catch {
        // ignore
      }
      try {
        localStorage.removeItem('user');
      } catch {
        // ignore
      }
      try {
        localStorage.removeItem('staff');
      } catch {
        // ignore
      }
      try {
        localStorage.removeItem('admin');
      } catch {
        // ignore
      }
      router.push('/');
    })();
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>
          <FaShieldAlt />
        </span>
        <h2>Admin Portal</h2>
      </div>

      <nav className={styles.nav} aria-label="Admin navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = normalizedActive === item.key || pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${isActive ? styles.active : ''}`}
            >
              <span className={styles.itemIcon}>
                <Icon />
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <button type="button" className={styles.logoutBtn} onClick={handleLogout}>
        <span className={styles.logoutIcon}>
          <FaSignOutAlt />
        </span>
        <span>Logout</span>
      </button>
    </aside>
  );
}
