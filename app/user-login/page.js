"use client";

import React, { useState } from "react";
import styles from "./userLogin.module.css";

const UserLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validate inputs
    if (!email || !password) {
      setError("Please enter both email and password");
      setIsLoading(false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Store user info and redirect
      localStorage.setItem(
        "user",
        JSON.stringify({ email, name: email.split("@")[0] })
      );

      // Redirect to my applications
      window.location.href = "/User/my-applications";
    } catch (err) {
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    window.location.href = "/User/forgot-password";
  };

  const handleRegister = () => {
    window.location.href = "/register";
  };

  return (
    <div className={styles.container}>
      <div className={styles.loginBox}>
        <div className={styles.loginHeader}>
          <h1>User Login</h1>
          <p>Welcome back! Please login to your account</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorAlert}>{error}</div>}

          <div className={styles.formGroup}>
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className={styles.input}
              disabled={isLoading}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <div className={styles.passwordWrapper}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={styles.input}
                disabled={isLoading}
              />
              <button
                type="button"
                className={styles.showPasswordBtn}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className={styles.formOptions}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                disabled={isLoading}
              />
              <span>Remember me</span>
            </label>
            <button
              type="button"
              className={styles.forgotButton}
              onClick={handleForgotPassword}
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className={styles.registerPrompt}>
          <p>
            Don't have an account?{" "}
            <button
              type="button"
              className={styles.registerLink}
              onClick={handleRegister}
            >
              Register here
            </button>
          </p>
        </div>
      </div>

      <div className={styles.sidebar}>
        <div className={styles.sidebarContent}>
          <h2>Manage Your Permits Online</h2>
          <p>Fast and easy permit application process</p>

          <div className={styles.features}>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✓</span>
              <p>Apply for permits in minutes</p>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✓</span>
              <p>Track your applications instantly</p>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✓</span>
              <p>Secure document upload</p>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✓</span>
              <p>Get real-time notifications</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
