"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./profile.module.css";
import UserSidebar from "@/app/components/UserSidebar";

const UserProfile = () => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    nic: "",
  });
  const [profileData, setProfileData] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+94 77 123 4567",
    nic: "123456789V",
    dob: "1990-05-15",
    address: "123 Main Street, Colombo",
    city: "Colombo",
    district: "Western Province",
    postalCode: "1000",
    organization: "Demo Organization",
  });

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setFormData({
          fullName: parsedUser.fullName || "",
          email: parsedUser.email || "",
          phone: parsedUser.phone || "",
          nic: parsedUser.nic || "",
        });
      } catch (error) {
        console.error("Failed to parse user data:", error);
      }
    } else {
      router.push("/User/Login");
    }
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveEdit = () => {
    setProfileData({ ...formData });
    setEditMode(false);
    // Here you would typically make an API call to save the changes
  };

  const handleCancel = () => {
    setEditMode(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    router.push("/");
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className={styles.mainContainer}>
      <UserSidebar />
      <div className={styles.content}>
        <div className={styles.pageHeader}>
          <h1>User Profile</h1>
          <p>Manage your account information</p>
        </div>

          <div className={styles.profileCard}>
            <div className={styles.cardHead}>
              <h2>Profile Information</h2>
              <button
                className={styles.editToggleBtn}
                onClick={() => setEditMode(!editMode)}
              >
                {editMode ? 'Cancel' : 'Edit Profile'}
              </button>
            </div>

            {editMode ? (
              <div className={styles.formContent}>
                <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input 
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Email Address</label>
                  <input 
                    type="email"
                    name="email"
                    value={formData.email}
                    disabled
                    style={{ background: '#f0f0f0' }}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>NIC Number</label>
                  <input 
                    type="text"
                    name="nic"
                    value={formData.nic}
                    disabled
                    style={{ background: '#f0f0f0' }}
                  />
                </div>
                <div className={styles.formAction}>
                  <button className={styles.saveBtn} onClick={handleSaveEdit}>
                    Save Changes
                  </button>
                  <button className={styles.cancelBtn} onClick={handleCancel}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.infoContent}>
                <div className={styles.infoRow}>
                  <label>Full Name</label>
                  <span>{user.fullName || "N/A"}</span>
                </div>
                <div className={styles.infoRow}>
                  <label>Email</label>
                  <span>{user.email || "N/A"}</span>
                </div>
                <div className={styles.infoRow}>
                  <label>NIC</label>
                  <span>{user.nic || "N/A"}</span>
                </div>
                <div className={styles.infoRow}>
                  <label>Member Since</label>
                  <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</span>
                </div>
                <div className={styles.infoRow}>
                  <label>Account Status</label>
                  <span style={{ color: user.status === 'ACTIVE' ? '#28a745' : '#dc3545', fontWeight: 'bold' }}>
                    {user.status || "N/A"}
                  </span>
                </div>
              </div>
            )}
          </div>

        <div className={styles.actionsSection}>
          <button 
            className={styles.applicationsBtn}
            onClick={() => router.push('/User/my-applications')}
          >
            View My Applications
          </button>
          <button 
            className={styles.logoutBtn}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
