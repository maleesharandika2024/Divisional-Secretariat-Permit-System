'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import styles from './UserSidebar.module.css';
import { useState } from 'react';

export default function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const isActive = (path) => pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/User/Login');
  };

  const menuItems = [
    { name: 'My Applications', path: '/User/my-applications', icon: '📝' },
    { name: 'My Permits', path: '/User/my-permits', icon: '✓' },
    { name: 'My Payments', path: '/User/payments', icon: '💳' },
    { name: 'Notifications', path: '/User/notifications', icon: '🔔' },
    { name: 'My Profile', path: '/User/Profile', icon: '👤' },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <h3>Menu</h3>
        <button 
          className={styles.toggleBtn} 
          onClick={() => setShowMenu(!showMenu)}
        >
          ☰
        </button>
      </div>

      <nav className={`${styles.nav} ${showMenu ? styles.open : ''}`}>
        <ul className={styles.menuList}>
          {menuItems.map((item) => (
            <li key={item.path}>
              <Link
                href={item.path}
                className={`${styles.menuItem} ${isActive(item.path) ? styles.active : ''}`}
              >
                <span className={styles.icon}>{item.icon}</span>
                <span className={styles.label}>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.sidebarFooter}>
        <button 
          className={styles.logoutBtn}
          onClick={handleLogout}
        >
          🚪 Logout
        </button>
      </div>
    </aside>
  );
}
