"use client";

import React, { useState } from "react";
import styles from "./register.module.css";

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
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Store user info
      localStorage.setItem(
        "user",
        JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          nic: formData.nic,
        })
      );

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

      // Redirect to login after 2 seconds
      setTimeout(() => {
        window.location.href = "/user-login";
      }, 2000);
    } catch (err) {
      setError("Registration failed. Please try again.");
      setIsLoading(false);
    }
  };

  const handleLogin = () => {
    window.location.href = "/user-login";
  };

  return (
    <div className={styles.container}>
      <div className={styles.registerBox}>
        <div className={styles.registerHeader}>
          <h1>Create Account</h1>
          <p>Join our permit management system</p>
        </div>

        {success && (
          <div className={styles.successAlert}>
            ✓ Registration successful! Redirecting to login...
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.errorAlert}>{error}</div>}

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="fullName">Full Name*</label>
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

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address*</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className={styles.input}
                disabled={isLoading}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="phone">Phone Number*</label>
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

            <div className={styles.formGroup}>
              <label htmlFor="nic">NIC Number*</label>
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

            <div className={styles.formGroup}>
              <label htmlFor="password">Password*</label>
              <div className={styles.passwordWrapper}>
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password (min 6 characters)"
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

            <div className={styles.formGroup}>
              <label htmlFor="confirmPassword">Confirm Password*</label>
              <div className={styles.passwordWrapper}>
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
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          </div>

          <div className={styles.termsCheckbox}>
            <input
              type="checkbox"
              id="agreeToTerms"
              name="agreeToTerms"
              checked={formData.agreeToTerms}
              onChange={handleChange}
              disabled={isLoading}
            />
            <label htmlFor="agreeToTerms">
              I agree to the terms and conditions*
            </label>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Register"}
          </button>
        </form>

        <div className={styles.loginPrompt}>
          <p>
            Already have an account?{" "}
            <button
              type="button"
              className={styles.loginLink}
              onClick={handleLogin}
            >
              Login here
            </button>
          </p>
        </div>

        <div className={styles.infoBox}>
          <p className={styles.infoTitle}>Required Information</p>
          <ul className={styles.infoList}>
            <li>Valid email address for account verification</li>
            <li>Phone number for notifications and support</li>
            <li>NIC for document verification</li>
            <li>Secure password (min 6 characters)</li>
          </ul>
        </div>
      </div>

      <div className={styles.sidebar}>
        <div className={styles.sidebarContent}>
          <h2>Get Started</h2>
          <p>Create an account to apply for permits</p>

          <div className={styles.steps}>
            <div className={styles.step}>
              <span className={styles.stepNumber}>1</span>
              <p>Register your account</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNumber}>2</span>
              <p>Browse available permits</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNumber}>3</span>
              <p>Submit applications</p>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNumber}>4</span>
              <p>Track your status</p>
            </div>
          </div>

          <div className={styles.benefits}>
            <h3>Benefits</h3>
            <ul>
              <li>✓ Fast and secure registration</li>
              <li>✓ 24/7 access to your account</li>
              <li>✓ Real-time application tracking</li>
              <li>✓ Document management</li>
              <li>✓ Email notifications</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
