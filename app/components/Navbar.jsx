'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import styles from './Navbar.module.css';
import Image from 'next/image';

export default function Navbar({ hideMainLinks = false, hideAccount = false }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [staff, setStaff] = useState(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    const staffData = localStorage.getItem('staff');
    if (userData) setUser(JSON.parse(userData));
    if (staffData) setStaff(JSON.parse(staffData));
  }, []);

  const handleLogout = () => {
    (async () => {
      try {
        // if staff session exists, call staff logout endpoint
        if (localStorage.getItem('staff')) {
          await fetch('/api/staff/auth/logout', { method: 'POST' });
        }
      } catch (e) {
        // ignore
      }
      localStorage.removeItem('user');
      localStorage.removeItem('staff');
      setUser(null);
      setStaff(null);
      setShowMenu(false);
      router.push('/');
    })();
  };

  return (
    <header className={styles.navbar}>
      <div className={styles.logo}>
        <Image 
          src="/logo.avif" 
          alt="Logo"
          width={90}
          height={90}
        />
        <h2>Divisional Secretariat Permit System</h2>
      </div>
      <nav>
        <ul>
          {!hideMainLinks && (
            <>
              <li><Link href="/">Home</Link></li>
              <li><Link href="/User/About">About</Link></li>
              <li><Link href="/User/Contact">Contact</Link></li>
            </>
          )}
          {/* Staff and Admin links removed as requested */}
          
          {!hideAccount && (user || staff) ? (
            <>
              {/* When a regular user is logged in show user links */}
              {user && user.role !== 'STAFF' && (
                <>
                  <li><Link href="/User/select-permit">New Application</Link></li>
                  <li><Link href="/User/my-applications">My Applications</Link></li>
                </>
              )}

              <li className={styles.userMenu}>
                <button 
                  className={styles.userBtn}
                  onClick={() => setShowMenu(!showMenu)}
                >
                  {(staff && (staff.fullName || staff.name)) ? (staff.fullName || staff.name).split(' ')[0] : (user && user.fullName ? user.fullName.split(' ')[0] : 'Account')} ▼
                </button>
                {showMenu && (
                  <div className={styles.dropdown}>
                    {user && (
                      <Link href="/User/Profile" onClick={() => setShowMenu(false)}>
                        My Profile
                      </Link>
                    )}
                    {staff && (
                      <Link href="/staff/dashboard" onClick={() => setShowMenu(false)}>
                        Staff Dashboard
                      </Link>
                    )}
                    <button 
                      className={styles.logoutLink}
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </li>
            </>
          ) : (!hideAccount ? (
            <>
              <li><Link href="/User/Login">Login</Link></li>
              <li><Link href="/User/register" className={styles.registerBtn}>Register</Link></li>
            </>
          ) : null)}
        </ul>
      </nav>
    </header>
  );
}
