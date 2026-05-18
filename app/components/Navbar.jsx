'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState, useSyncExternalStore } from 'react';
import styles from './Navbar.module.css';
import Image from 'next/image';

const getStoredValue = (key) => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const subscribeToStorage = (callback) => {
  if (typeof window === 'undefined') return () => {};

  window.addEventListener('storage', callback);
  window.addEventListener('local-storage-change', callback);

  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('local-storage-change', callback);
  };
};

const useStoredJson = (key) => {
  const storedValue = useSyncExternalStore(
    subscribeToStorage,
    () => getStoredValue(key),
    () => null
  );

  return useMemo(() => {
    if (!storedValue) return null;

    try {
      return JSON.parse(storedValue);
    } catch {
      return null;
    }
  }, [storedValue]);
};

export default function Navbar({ hideMainLinks = false, hideAccount = false }) {
  const router = useRouter();
  const user = useStoredJson('user');
  const staff = useStoredJson('staff');
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    (async () => {
      try {
        // if staff session exists, call staff logout endpoint
        if (localStorage.getItem('staff')) {
          await fetch('/api/staff/auth/logout', { method: 'POST' });
        }
      } catch {
        // ignore
      }
      localStorage.removeItem('user');
      localStorage.removeItem('staff');
      localStorage.removeItem('admin');
      window.dispatchEvent(new Event('local-storage-change'));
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
                  <li><Link href="/User/my-applications">My Profile</Link></li>
                </>
              )}

              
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
