"use client";

import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { parseJsonResponse } from "@/lib/api";
import styles from "./register.module.css";
import {
  FaBell,
  FaCheck,
  FaClipboardCheck,
  FaEnvelope,
  FaEye,
  FaFileSignature,
  FaHome,
  FaIdCard,
  FaInfoCircle,
  FaLock,
  FaPhone,
  FaShieldAlt,
  FaUser,
  FaUserPlus,
} from "react-icons/fa";

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    nic: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const validateForm = () => {
    if (!formData.fullName.trim()) {
      setError("Full name is required");
      return false;
    }
    if (!formData.email.includes("@")) {
      setError("Please enter a valid email address");
      return false;
    }
    if (!formData.phone.trim()) {
      setError("Phone number is required");
      return false;
    }
    if (!formData.nic.trim()) {
      setError("NIC is required");
      return false;
    }
    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    if (!formData.agreeToTerms) {
      setError("You must agree to the terms and conditions");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Registration failed");
      }

      localStorage.setItem("user", JSON.stringify(data.user));
      setSuccess(true);
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        nic: "",
        password: "",
        confirmPassword: "",
        agreeToTerms: false,
      });

      setTimeout(() => {
        window.location.href = "/User/select-permit";
      }, 1500);
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleGoogleRegister = async (credentialResponse) => {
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
      console.error("Google register error", err);
      setError(err.message || "Google sign in failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      <section className={styles.registerPanel}>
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
            <p>Citizen registration</p>
          </div>
        </div>

        <div className={styles.registerCard}>
          <div className={styles.registerHeader}>
            <span className={styles.headerIcon}>
              <FaUserPlus />
            </span>
            <div>
              <h2>Create Account</h2>
              <p>Register once to apply, track, and manage your permit applications online.</p>
            </div>
          </div>

          <div className={styles.serviceStrip} aria-label="Registration benefits">
            <span><FaUser /> Profile</span>
            <span><FaFileSignature /> Applications</span>
            <span><FaBell /> Updates</span>
          </div>

          {success && (
            <div className={styles.successAlert}>
              <FaCheck /> Registration successful! Opening your account...
            </div>
          )}

          {error && <div className={styles.errorAlert}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="fullName">Full Name <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <FaUser />
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    className={styles.input}
                    disabled={isLoading}
                    autoComplete="name"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="email">Email Address <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <FaEnvelope />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="yourname@example.com"
                    className={styles.input}
                    disabled={isLoading}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="phone">Phone Number <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <FaPhone />
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                    className={styles.input}
                    disabled={isLoading}
                    autoComplete="tel"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="nic">NIC Number <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <FaIdCard />
                  <input
                    type="text"
                    id="nic"
                    name="nic"
                    value={formData.nic}
                    onChange={handleChange}
                    placeholder="Enter your NIC"
                    className={styles.input}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="password">Password <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <FaLock />
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className={styles.input}
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={styles.showPasswordBtn}
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label="Toggle password visibility"
                    disabled={isLoading}
                  >
                    <FaEye />
                  </button>
                </div>
                <small><FaInfoCircle /> Must be at least 6 characters</small>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="confirmPassword">Confirm Password <span>*</span></label>
                <div className={styles.inputWrapper}>
                  <FaLock />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    className={styles.input}
                    disabled={isLoading}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className={styles.showPasswordBtn}
                    onClick={() => setShowConfirmPassword((current) => !current)}
                    aria-label="Toggle confirm password visibility"
                    disabled={isLoading}
                  >
                    <FaEye />
                  </button>
                </div>
              </div>
            </div>

            <label className={styles.termsCheckbox} htmlFor="agreeToTerms">
              <input
                type="checkbox"
                id="agreeToTerms"
                name="agreeToTerms"
                checked={formData.agreeToTerms}
                onChange={handleChange}
                disabled={isLoading}
              />
              <span>I agree to the <a href="#">terms and conditions</a> <b>*</b></span>
            </label>

            <button type="submit" className={styles.submitBtn} disabled={isLoading}>
              <FaUserPlus />
              {isLoading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className={styles.divider}>
            <span>or continue with</span>
          </div>

          <div className={styles.googleButton}>
            <GoogleLogin
              onSuccess={handleGoogleRegister}
              onError={() => setError("Google sign in failed. Please try again.")}
              width="100%"
            />
          </div>

          <p className={styles.loginPrompt}>
            Already have an account?{" "}
            <button
              type="button"
              className={styles.loginLink}
              onClick={() => { window.location.href = "/user-login"; }}
            >
              Login here
            </button>
          </p>
        </div>

        <p className={styles.secureNote}>
          <FaLock /> Protected registration for citizen permit services
        </p>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.infoHeader}>
            <p>Citizen Services</p>
            <h2>Start your permit application with a secure citizen account.</h2>
          </div>

          <div className={styles.portalPreview} aria-hidden="true">
            <div className={styles.previewHeader}>
              <FaClipboardCheck />
              <div>
                <strong>Registration Progress</strong>
                <small>Profile details ready for review</small>
              </div>
            </div>
            <div className={styles.previewSteps}>
              <span className={styles.activeStep}>1</span>
              <span>2</span>
              <span>3</span>
            </div>
            <div className={styles.previewCards}>
              <div><FaUser /><span>Profile</span></div>
              <div><FaFileSignature /><span>Apply</span></div>
              <div><FaBell /><span>Updates</span></div>
            </div>
          </div>

          <div className={styles.benefits}>
            <div>
              <span><FaCheck /></span>
              <p>Submit permit applications online</p>
            </div>
            <div>
              <span><FaCheck /></span>
              <p>Track status and office notifications</p>
            </div>
            <div>
              <span><FaCheck /></span>
              <p>Keep your citizen profile ready for future requests</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Register;
