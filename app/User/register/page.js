"use client";

import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { parseJsonResponse } from "@/lib/api";
import styles from "./register.module.css";
import {
  FaCheck,
  FaEnvelope,
  FaEye,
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

  const handleLogin = () => {
    window.location.href = "/user-login";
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
    <div className={styles.container}>
      <section className={styles.registerPanel}>
        <div className={styles.registerCard}>
          <div className={styles.brand}>
            
            <div>
              <h1>Divisional Secretariat Permit System</h1>
              
            </div>
          </div>

          <div className={styles.registerHeader}>
            <h2>Create Account</h2>
            <p>Join our permit management system and simplify your applications</p>
          </div>

          {success && (
            <div className={styles.successAlert}>
              <FaCheck /> Registration successful! Opening your account...
            </div>
          )}

          <form onSubmit={handleSubmit} className={styles.form}>
            {error && <div className={styles.errorAlert}>{error}</div>}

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
                    placeholder="Enter your email address"
                    className={styles.input}
                    disabled={isLoading}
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
                    placeholder="Enter your NIC (e.g., 123456789V)"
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
                  />
                  <button
                    type="button"
                    className={styles.showPasswordBtn}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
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
                  />
                  <button
                    type="button"
                    className={styles.showPasswordBtn}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label="Toggle confirm password visibility"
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
            <span>OR</span>
          </div>

          <div className={styles.googleButton}>
            <GoogleLogin
              onSuccess={handleGoogleRegister}
              onError={() => setError("Google sign in failed. Please try again.")}
              width="100%"
            />
          </div>

          <div className={styles.loginPrompt}>
            <p>
              Already have an account?{" "}
              <button type="button" className={styles.loginLink} onClick={handleLogin}>
                Login here
              </button>
            </p>
          </div>
        </div>
      </section>

      <section className={styles.infoPanel}>
        <div className={styles.infoContent}>
          <div className={styles.heroArt} aria-hidden="true">
            <div className={styles.clipboard}>
              <span />
              <span />
              <span />
            </div>
            <div className={styles.profileBubble}>
              <FaUser />
            </div>
            <div className={styles.shieldCheck}>
              <FaCheck />
            </div>
          </div>

          <div className={styles.infoHeader}>
            <h2>Get Started</h2>
            <p>Create an account to apply for permits</p>
          </div>

          <div className={styles.steps}>
            {[
              ["Register your account", "Create your profile in a few easy steps"],
              ["Browse available permits", "Explore and choose the right permit"],
              ["Submit applications", "Fill in details and upload documents"],
              ["Track your status", "Monitor your application in real-time"],
            ].map(([title, text], index) => (
              <div className={styles.step} key={title}>
                <span className={styles.stepNumber}>{index + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </div>
            ))}
          </div>

          <div className={styles.benefits}>
            <h3>Why Register?</h3>
            <ul>
              <li><FaCheck /> Fast and secure registration</li>
              <li><FaCheck /> 24/7 access to your account</li>
              <li><FaCheck /> Real-time application tracking</li>
              <li><FaCheck /> Document management</li>
              <li><FaCheck /> Email notifications and updates</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Register;
