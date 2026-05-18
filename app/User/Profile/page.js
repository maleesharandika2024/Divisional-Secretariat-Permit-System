"use client";

import React, { useMemo, useState, useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import styles from "./profile.module.css";
import UserSidebar from "@/app/components/UserSidebar";
import {
  FaChevronRight,
  FaEdit,
  FaEnvelope,
  FaFileAlt,
  FaIdCard,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaRegCalendarAlt,
  FaRegUser,
  FaShieldAlt,
  FaSignOutAlt,
  FaUsers,
} from "react-icons/fa";
import Image from "next/image";

const getStoredUserRaw = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("user");
};

const parseStoredUser = (userData) => {
  if (!userData) return null;
  try {
    return JSON.parse(userData);
  } catch (error) {
    console.error("Failed to parse user data:", error);
    return null;
  }
};

const subscribeToUserStore = (callback) => {
  if (typeof window === "undefined") return () => {};

  window.addEventListener("storage", callback);
  window.addEventListener("local-storage-change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("local-storage-change", callback);
  };
};

const getFormDataFromUser = (storedUser) => ({
  fullName: storedUser?.fullName || "",
  email: storedUser?.email || "",
  phone: storedUser?.phone || "",
  nic: storedUser?.nic || "",
  address: storedUser?.address || "",
  dob: storedUser?.dob || storedUser?.dateOfBirth || "",
  avatar: storedUser?.avatar || "",
});

const UserProfile = () => {
  const router = useRouter();
  const rawUser = useSyncExternalStore(
    subscribeToUserStore,
    getStoredUserRaw,
    () => null
  );
  const user = useMemo(() => parseStoredUser(rawUser), [rawUser]);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState(() => getFormDataFromUser(null));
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
    if (!user) {
      router.push("/User/Login");
    }
  }, [router, user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, avatar: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async () => {
    const updates = {
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      dob: formData.dob,
      avatar: formData.avatar,
    };

    try {
      const res = await fetch("/api/users", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: user.id, ...updates }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.details || "Failed to save profile");

      const updatedProfile = { ...user, ...updates, ...(data.user || {}) };
      setProfileData({ ...profileData, ...formData });
      localStorage.setItem("user", JSON.stringify(updatedProfile));
      window.dispatchEvent(new Event("local-storage-change"));
      setEditMode(false);
    } catch (e) {
      console.error("Failed to save user profile", e);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("local-storage-change"));
    router.push("/");
  };

  if (!user) {
    return <div className={styles.loadingState}>Loading...</div>;
  }

  const displayName = user.fullName || user.name || formData.fullName || "";
  const initialsSource = displayName || user.email || "User";
  const initials = initialsSource
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  const profileAvatar = editMode ? formData.avatar : user.avatar;
  const accountStatus = user.status || "ACTIVE";
  const profileRows = [
    { label: "Full Name", value: displayName || "N/A", icon: FaRegUser },
    { label: "Email", value: user.email || "N/A", icon: FaEnvelope },
    { label: "NIC", value: user.nic || "N/A", icon: FaIdCard },
    { label: "Phone", value: user.phone || profileData.phone || "N/A", icon: FaPhoneAlt },
    { label: "Address", value: user.address || profileData.address || "N/A", icon: FaMapMarkerAlt },
    {
      label: "Date of Birth",
      value: user.dob || profileData.dob || profileData.dateOfBirth || "N/A",
      icon: FaRegCalendarAlt,
    },
    {
      label: "Member Since",
      value: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A",
      icon: FaUsers,
    },
    { label: "Account Status", value: accountStatus, icon: FaShieldAlt, status: true },
  ];

  return (
    <div className={styles.mainContainer}>
      <UserSidebar />
      <div className={styles.content}>
        <div className={styles.profileHero}>
          <div className={styles.heroAvatar}>
            {profileAvatar ? (
              <Image src={profileAvatar} alt="Profile" width={116} height={116} unoptimized />
            ) : (
              <span>{initials || "U"}</span>
            )}
          </div>
          <div>
            <h1>User Profile</h1>
            <p>Manage your account information and preferences</p>
          </div>
        </div>

          <div className={styles.profileCard}>
            <div className={styles.cardHead}>
              <div className={styles.cardTitle}>
                <span className={styles.cardTitleIcon}>
                  <FaRegUser />
                </span>
                <h2>Profile Information</h2>
              </div>
              <button
                className={styles.editToggleBtn}
                onClick={() => {
                  if (!editMode) setFormData(getFormDataFromUser(user));
                  setEditMode(!editMode);
                }}
              >
                <FaEdit />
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
                <div className={styles.formGroup}>
                    <label>Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="e.g. +94 77 123 4567"
                  />
                </div>
                  <div className={styles.formGroup}>
                    <label>Profile Picture</label>
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                  </div>
                <div className={styles.formGroup}>
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Street, City, Postal code"
                    rows={3}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    name="dob"
                    value={formData.dob}
                    onChange={handleChange}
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
                {profileRows.map((row) => {
                  const Icon = row.icon;
                  return (
                    <div className={styles.infoRow} key={row.label}>
                      <div className={styles.infoLabel}>
                        <span className={styles.infoIcon}>
                          <Icon />
                        </span>
                        <label>{row.label}</label>
                      </div>
                      {row.status ? (
                        <span className={`${styles.statusBadge} ${accountStatus === "ACTIVE" ? styles.activeStatus : styles.inactiveStatus}`}>
                          <span />
                          {row.value}
                        </span>
                      ) : (
                        <span>{row.value}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        <div className={styles.actionsSection}>
          <button 
            className={styles.applicationsBtn}
            onClick={() => router.push('/User/my-applications')}
          >
            <FaFileAlt />
            <span>View My Applications</span>
            <FaChevronRight className={styles.actionArrow} />
          </button>
          <button 
            className={styles.logoutBtn}
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Logout</span>
            <FaChevronRight className={styles.actionArrow} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
