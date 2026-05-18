"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "./UserLogin.module.css";

const UserLogin = () => {
  const loginUser = (event) => {
    event.preventDefault();
    // Add login logic here
    console.log("User logged in");
  };

  return (
    <div>
      <header className={styles.navbar}>
        <div className={styles.logo}>
          <Image src="/logo.avif" alt="Logo" width={90} height={90} />
          <h2>Divisional Secretariat Permit System</h2>
        </div>
        <nav>
          <Link href="/">Back to Home</Link>
        </nav>
      </header>

      <main className={styles.loginContainer}>
        <div className={styles.loginCard}>
          <h2>User Login</h2>
          <form onSubmit={loginUser}>
            <div className={styles.formGroup}>
              <label htmlFor="username">Email</label>
              <input
                type="text"
                id="username"
                placeholder="Enter your Email"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Enter password"
                required
              />
            </div>

            <button type="submit" className={styles.loginBtn}>Login</button>
            <Link href="/User/Forget-password" className={styles.forgotPw}>
              Forgot Password?
            </Link>
          </form>

          <div className={styles.registerLink}>
            Don&apos;t have an account? <Link href="/User/register">Register here</Link>
          </div>
        </div>
      </main>

      <footer className={styles.footer}>
        <p>© 2028 Divisional Secretariat Permit System. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default UserLogin;
