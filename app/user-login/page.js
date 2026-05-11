"use client";

import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { parseJsonResponse } from "@/lib/api";
import styles from "./userLogin.module.css";
import {
  FaBell,
  FaBriefcase,
  FaCheck,
  FaClipboardList,
  FaFileAlt,
  FaLock,
  FaPaperPlane,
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
      let data;
      try {
        data = await parseJsonResponse(res);
      } catch (e) {
        setError(e.message || "Login failed.");
        setIsLoading(false);
        return;
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      window.location.href = "/User/select-permit";
    } catch (err) {
      console.error("Login error", err);
      setError("Login failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleForgotPassword = () => {
    window.location.href = "/User/forgot-password";
  };

  const handleRegister = () => {
    window.location.href = "/User/register";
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
    <div className={styles.container}>
      <section className={styles.loginPanel}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <FaClipboardList />
          </div>
          <div>
            <h1>Divisional Secretariat Permit System</h1>
            
          </div>
        </div>

        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <h2>Welcome Back!</h2>
            <p>Please sign in to your account to continue</p>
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
                  placeholder="staff@example.com"
                  className={styles.input}
                  disabled={isLoading}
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
                  placeholder="Password"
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

            <button type="submit" className={styles.submitBtn} disabled={isLoading}>
              <FaSignInAlt />
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className={styles.divider}>
            <span>OR</span>
          </div>

          <div className={styles.googleButton}>
            <GoogleLogin
              onSuccess={handleGoogleLogin}
              onError={() => setError("Google login failed. Please try again.")}
              width="100%"
            />
          </div>

          <div className={styles.registerPrompt}>
            <p>
              Don&apos;t have an account?{" "}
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

        <p className={styles.secureNote}>
          <FaLock /> Your data is secure with us
        </p>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.dotPatternTop} />
        <div className={styles.dotPatternBottom} />
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            
            
          </div>

          <div className={styles.illustration} aria-hidden="true">
            <div className={styles.windowShell}>
              <div className={styles.windowSidebar}>
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className={styles.windowBody}>
                <div className={styles.windowDots}>
                  <span />
                  <span />
                  <span />
                </div>
                <div className={styles.bigCheck}>
                  <FaCheck />
                </div>
                <div className={styles.windowLineLarge} />
                <div className={styles.windowLineSmall} />
                <div className={styles.windowCards}>
                  <div>
                    <FaFileAlt />
                  </div>
                  <div>
                    <FaRegClock />
                  </div>
                  <div>
                    <FaCheck />
                  </div>
                </div>
                <div className={styles.windowFooter} />
              </div>
            </div>

            <div className={styles.documentCard}>
              <FaShieldAlt />
              <span />
              <span />
              <span />
            </div>

            <div className={styles.plant}>
              <span />
              <span />
              <span />
              <b />
            </div>
          </div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>
                <FaPaperPlane />
              </span>
              <div>
                <h3>Apply for permits in minutes</h3>
                <p>Simple and fast application process</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>
                <FaBriefcase />
              </span>
              <div>
                <h3>Track your applications</h3>
                <p>Monitor the status in real-time</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>
                <FaShieldAlt />
              </span>
              <div>
                <h3>Secure document upload</h3>
                <p>Your documents are always protected</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>
                <FaBell />
              </span>
              <div>
                <h3>Get real-time notifications</h3>
                <p>Stay updated on your application status</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default UserLogin;
