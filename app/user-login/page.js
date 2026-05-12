"use client";

import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { parseJsonResponse } from "@/lib/api";
import styles from "./userLogin.module.css";
import {
  FaBell,
  FaCheck,
  FaClipboardCheck,
  FaFileSignature,
  FaHome,
  FaIdBadge,
  FaLock,
  FaRegClock,
  FaShieldAlt,
  FaSignInAlt,
  FaUser,
} from "react-icons/fa";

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
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await parseJsonResponse(res);

      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/User/select-permit";
    } catch (err) {
      console.error("Login error", err);
      setError(err.message || "Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse) => {
    setError("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: credentialResponse.credential }),
      });
      const data = await parseJsonResponse(res);

      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/User/select-permit";
    } catch (err) {
      console.error("Google login error", err);
      setError(err.message || "Google login failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <section className={styles.loginPanel}>
        <button
          type="button"
          className={styles.homeButton}
          onClick={() => { window.location.href = "/"; }}
        >
          <FaHome />
          Home
        </button>

        <div className={styles.brand}>
          <span className={styles.brandIcon}>
            <FaShieldAlt />
          </span>
          <div>
            <h1>Divisional Secretariat Permit System</h1>
            <p>Citizen account access</p>
          </div>
        </div>

        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <span className={styles.headerIcon}>
              <FaIdBadge />
            </span>
            <h2>Welcome Back</h2>
            <p>Sign in to apply for permits, track requests, and manage payments.</p>
          </div>

          <div className={styles.serviceStrip} aria-label="Permit services">
            <span><FaFileSignature /> Apply</span>
            <span><FaRegClock /> Track</span>
            <span><FaShieldAlt /> Secure</span>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {error && <div className={styles.errorAlert}>{error}</div>}

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <FaUser />
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@example.com"
                  className={styles.input}
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>
              <div className={styles.inputWrapper}>
                <FaLock />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={styles.input}
                  disabled={isLoading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className={styles.showPasswordBtn}
                  onClick={() => setShowPassword((current) => !current)}
                  disabled={isLoading}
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
                onClick={() => { window.location.href = "/User/forgot-password"; }}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={isLoading}>
              <FaSignInAlt />
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className={styles.divider}>
            <span>or continue with</span>
          </div>

          <div className={styles.googleButton}>
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => setError("Google login failed. Please try again.")}
              width="100%"
            />
          </div>

          <p className={styles.registerPrompt}>
            New to the permit system?{" "}
            <button
              type="button"
              className={styles.registerLink}
              onClick={() => { window.location.href = "/User/register"; }}
            >
              Create an account
            </button>
          </p>
        </div>

        <p className={styles.secureNote}>
          <FaLock /> Protected access for citizen permit services
        </p>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            <p>Online Permit Management</p>
            <h2>Apply, review, and track every permit request in one place.</h2>
          </div>

          <div className={styles.workflowPreview} aria-hidden="true">
            <div className={styles.previewTop}>
              <span />
              <span />
              <span />
            </div>
            <div className={styles.previewBody}>
              <div className={styles.previewStatus}>
                <FaClipboardCheck />
                <div>
                  <strong>Application Review</strong>
                  <small>Documents verified</small>
                </div>
                <b>Active</b>
              </div>
              <div className={styles.progressTrack}>
                <span />
              </div>
              <div className={styles.previewGrid}>
                <div><FaFileSignature /><span>Submit</span></div>
                <div><FaRegClock /><span>Track</span></div>
                <div><FaCheck /><span>Approve</span></div>
              </div>
            </div>
          </div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <span><FaFileSignature /></span>
              <div>
                <h3>Fast applications</h3>
                <p>Submit permit requests and required details online.</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span><FaRegClock /></span>
              <div>
                <h3>Status tracking</h3>
                <p>Follow each application from submission to approval.</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span><FaBell /></span>
              <div>
                <h3>Timely updates</h3>
                <p>View important notifications from the secretariat office.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default UserLogin;
