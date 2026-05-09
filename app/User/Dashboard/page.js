"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import UserSidebar from "@/app/components/UserSidebar";
import { fetchApplications } from "@/lib/api";
import styles from "./dashboard.module.css";
import {
  FaArrowRight,
  FaBell,
  FaCheckCircle,
  FaClock,
  FaClipboardList,
  FaCreditCard,
  FaFileAlt,
  FaHourglassHalf,
  FaPlus,
  FaRegUser,
  FaTimesCircle,
} from "react-icons/fa";

const getStoredUser = () => {
  if (typeof window === "undefined") return null;

  const rawUser = localStorage.getItem("user");
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser);
  } catch (error) {
    console.error("Failed to parse user data:", error);
    return null;
  }
};

const normalizeStatus = (status) => {
  const value = String(status || "PENDING").toUpperCase();
  if (value === "APPROVED") return "Approved";
  if (value === "REJECTED") return "Rejected";
  if (value === "IN_REVIEW" || value === "IN REVIEW") return "In Review";
  return "Pending";
};

const formatDate = (date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString();
};

export default function UserDashboard() {
  const router = useRouter();
  const [user] = useState(() => getStoredUser());
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/User/Login");
      return;
    }

    if (user.role === "STAFF") {
      router.push("/staff/add-application");
      return;
    }

    fetchApplications(user.id)
      .then((res) => {
        const apps = res?.data || (Array.isArray(res) ? res : res?.applications || []);
        setApplications(
          apps.map((app) => ({
            ...app,
            statusLabel: normalizeStatus(app.status),
            permitName: app.permitType || app.permit_name || app.permitName || "Permit Application",
            submittedDate: app.createdAt || app.created_at,
          }))
        );
      })
      .catch((error) => {
        console.error("Failed to load dashboard applications", error);
      })
      .finally(() => setLoading(false));
  }, [router, user]);

  const stats = useMemo(() => {
    const total = applications.length;
    const approved = applications.filter((app) => app.statusLabel === "Approved").length;
    const pending = applications.filter((app) => app.statusLabel === "Pending").length;
    const inReview = applications.filter((app) => app.statusLabel === "In Review").length;
    const rejected = applications.filter((app) => app.statusLabel === "Rejected").length;

    return { total, approved, pending, inReview, rejected };
  }, [applications]);

  const recentApplications = useMemo(
    () =>
      [...applications]
        .sort((a, b) => new Date(b.submittedDate || 0) - new Date(a.submittedDate || 0))
        .slice(0, 4),
    [applications]
  );

  if (!user) return null;

  const displayName = user.fullName || user.name || user.email || "User";

  return (
    <>
      <UserSidebar />
      <main className={styles.container}>
        <section className={styles.hero}>
          <div>
            <span className={styles.eyebrow}>Citizen Portal</span>
            <h1>Welcome back, {displayName}</h1>
            <p>Track your permit requests, payments, notifications, and approved permits from one place.</p>
          </div>
          <button className={styles.primaryAction} onClick={() => router.push("/User/select-permit")}>
            <FaPlus />
            New Application
          </button>
        </section>

        <section className={styles.statsGrid}>
          <article className={styles.statCard}>
            <span className={styles.statIcon}><FaClipboardList /></span>
            <div>
              <p>Total Applications</p>
              <strong>{stats.total}</strong>
            </div>
          </article>
          <article className={styles.statCard}>
            <span className={styles.statIcon}><FaCheckCircle /></span>
            <div>
              <p>Approved</p>
              <strong>{stats.approved}</strong>
            </div>
          </article>
          <article className={styles.statCard}>
            <span className={styles.statIcon}><FaHourglassHalf /></span>
            <div>
              <p>Pending</p>
              <strong>{stats.pending}</strong>
            </div>
          </article>
          <article className={styles.statCard}>
            <span className={styles.statIcon}><FaClock /></span>
            <div>
              <p>In Review</p>
              <strong>{stats.inReview}</strong>
            </div>
          </article>
        </section>

        <section className={styles.contentGrid}>
          <div className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Recent Applications</h2>
                <p>{loading ? "Loading your latest activity..." : `${recentApplications.length} latest records`}</p>
              </div>
              <button onClick={() => router.push("/User/my-applications")}>
                View All <FaArrowRight />
              </button>
            </div>

            <div className={styles.applicationList}>
              {!loading && recentApplications.length === 0 ? (
                <div className={styles.emptyState}>
                  <FaClipboardList />
                  <p>No applications yet</p>
                  <button onClick={() => router.push("/User/select-permit")}>Start Application</button>
                </div>
              ) : (
                recentApplications.map((app) => (
                  <article className={styles.applicationItem} key={app.id}>
                    <div>
                      <h3>{app.permitName}</h3>
                      <p>{app.id} • {formatDate(app.submittedDate)}</p>
                    </div>
                    <span className={`${styles.statusBadge} ${styles[`status${app.statusLabel.replace(" ", "")}`]}`}>
                      {app.statusLabel}
                    </span>
                  </article>
                ))
              )}
            </div>
          </div>

          <aside className={styles.sidePanel}>
            <div className={styles.profileSummary}>
              <span><FaRegUser /></span>
              <div>
                <h2>{displayName}</h2>
                <p>{user.email || "No email available"}</p>
              </div>
              <button onClick={() => router.push("/User/Profile")}>Profile</button>
            </div>

            <div className={styles.quickActions}>
              <button onClick={() => router.push("/User/my-permits")}>
                <FaFileAlt />
                My Permits
                <FaArrowRight />
              </button>
              <button onClick={() => router.push("/User/payments")}>
                <FaCreditCard />
                Payments
                <FaArrowRight />
              </button>
              <button onClick={() => router.push("/User/notifications")}>
                <FaBell />
                Notifications
                <FaArrowRight />
              </button>
            </div>

            <div className={styles.reviewBox}>
              <FaTimesCircle />
              <div>
                <p>Rejected Applications</p>
                <strong>{stats.rejected}</strong>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </>
  );
}
