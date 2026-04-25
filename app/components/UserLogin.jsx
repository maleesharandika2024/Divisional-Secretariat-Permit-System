"use client";

import React from "react";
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
          <img src="/logo.avif" alt="Logo" />
          <h2>Divisional Secretariat Permit System</h2>
        </div>
        <nav>
          <a href="/">Back to Home</a>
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
            <a href="/User/Forget-password" className={styles.forgotPw}>
              Forgot Password?
            </a>
          </form>

          <div className={styles.registerLink}>
            Don't have an account? <a href="/User/Register">Register here</a>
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