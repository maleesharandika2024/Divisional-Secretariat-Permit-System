'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styles from './StaffSidebar.module.css';
import {
  FaChartBar,
  FaCheckCircle,
  FaClock,
  FaClipboardList,
  FaFileAlt,
  FaMoneyBill,
  FaSignOutAlt,
  FaThLarge,
  FaUsers,
} from 'react-icons/fa';

const menuItems = [
  { key: 'dashboard', label: 'Dashboard', href: '/staff/dashboard', icon: FaThLarge },
  { key: 'all-applications', label: 'All Applications', href: '/staff/all-applications', icon: FaClipboardList },
  { key: 'approved', label: 'Approved Permits', href: '/staff/approved', icon: FaCheckCircle },
  { key: 'reports', label: 'Reports', href: '/staff/report', icon: FaChartBar },
  { key: 'pending', label: 'Pending Application', href: '/staff/pending', icon: FaClock },
  { key: 'docs', label: 'Document Verification', href: '/staff/document-verification', icon: FaFileAlt },
  { key: 'payments', label: 'Payment', href: '/staff/payments', icon: FaMoneyBill },
];

export default function StaffSidebar({ active }) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    // call backend logout and redirect
    (async () => {
      try {
        await fetch('/api/staff/auth/logout', { method: 'POST' });
      } catch {
        // ignore
      }
      localStorage.removeItem('user');
      localStorage.removeItem('staff');
      router.push('/staff-login');
    })();
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandIcon}>
          <FaUsers />
        </span>
        <h2>Staff Portal</h2>
      </div>

      <nav className={styles.nav} aria-label="Staff navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = active ? active === item.key : pathname === item.href;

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
