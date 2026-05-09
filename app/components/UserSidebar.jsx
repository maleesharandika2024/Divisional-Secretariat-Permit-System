'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  FaBell,
  FaChevronDown,
  FaClipboardList,
  FaCreditCard,
  FaChartPie,
  FaFileAlt,
  FaSignOutAlt,
  FaUser,
} from 'react-icons/fa';
import styles from './UserSidebar.module.css';

export default function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const menuItems = [
    { name: 'Dashboard', path: '/User/Dashboard', icon: FaChartPie },
    { name: 'My Applications', path: '/User/my-applications', icon: FaClipboardList, badge: 'Live' },
    { name: 'My Permits', path: '/User/my-permits', icon: FaFileAlt },
    { name: 'My Payments', path: '/User/payments', icon: FaCreditCard },
    { name: 'Notifications', path: '/User/notifications', icon: FaBell },
    { name: 'My Profile', path: '/User/Profile', icon: FaUser },
  ];

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/User/Login');
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        

        <button
          className={`${styles.toggleBtn} ${showMenu ? styles.expanded : ''}`}
          onClick={() => setShowMenu((value) => !value)}
          aria-label="Toggle user menu"
        >
          <FaChevronDown />
        </button>
      </div>

      

      <nav className={`${styles.nav} ${showMenu ? styles.open : ''}`}>
        <ul className={styles.menuList}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;

            return (
              <li key={item.path}>
                <Link
                  href={item.path}
                  className={`${styles.menuItem} ${active ? styles.active : ''}`}
                >
                  <span className={styles.icon}>
                    <Icon />
                  </span>
                  <span className={styles.label}>{item.name}</span>
                  {item.badge && <span className={styles.badge}>{item.badge}</span>}
                  {item.count && <span className={styles.count}>{item.count}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

     

      <div className={styles.sidebarFooter}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
