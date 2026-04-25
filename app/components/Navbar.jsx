'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import styles from './Navbar.module.css';
import Image from 'next/image';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setShowMenu(false);
    router.push('/');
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
          <li><Link href="/">Home</Link></li>
          <li><Link href="/User/About">About</Link></li>
          <li><Link href="/User/Contact">Contact</Link></li>
          
          {user ? (
            <>
              {user.role !== 'STAFF' && (
                <li><Link href="/User/select-permit">New Application</Link></li>
              )}
              {user && user.role !== 'STAFF' && (
                <li><Link href="/User/my-applications">My Applications</Link></li>
              )}
              <li className={styles.userMenu}>
                <button 
                  className={styles.userBtn}
                  onClick={() => setShowMenu(!showMenu)}
                >
                  {user.fullName ? user.fullName.split(' ')[0] : 'User'} ▼
                </button>
                {showMenu && (
                  <div className={styles.dropdown}>
                    <Link href="/User/Profile" onClick={() => setShowMenu(false)}>
                      My Profile
                    </Link>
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
          ) : (
            <>
              <li><Link href="/User/Login">Login</Link></li>
              <li><Link href="/User/register" className={styles.registerBtn}>Register</Link></li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
