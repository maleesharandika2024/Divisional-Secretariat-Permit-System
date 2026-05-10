"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaArrowRight,
  FaBell,
  FaCheckCircle,
  FaClock,
  FaClipboardList,
  FaCreditCard,
  FaDownload,
  FaFileAlt,
  FaHourglassHalf,
  FaPlus,
  FaRegUser,
  FaTimesCircle,
} from "react-icons/fa";
import UserSidebar from "@/app/components/UserSidebar";
import { fetchApplications } from "@/lib/api";
import styles from "./dashboard.module.css";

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
  return new Date(date).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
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
        .slice(0, 5),
    [applications]
  );

  const completionRate = stats.total ? Math.round((stats.approved / stats.total) * 100) : 0;
  const maxStatusCount = Math.max(stats.total, stats.approved, stats.pending, stats.inReview, stats.rejected, 1);

  if (!user) return null;

  const displayName = user.fullName || user.name || user.email || "User";

  return (
    <>
      <UserSidebar />
      <main className={styles.container}>
        <section className={styles.hero}>
          <div>
            <span className={styles.eyebrow}>User Portal</span>
            <h1>Welcome back, {displayName}</h1>
            <p>Track permit applications, payments, notifications, and approved permits from one organized dashboard.</p>
          </div>
          <button className={styles.primaryAction} onClick={() => router.push("/User/select-permit")}>
            <FaPlus />
            New Application
          </button>
        </section>

        <section className={styles.statsGrid}>
          <article className={styles.statCard}>
            <span className={styles.blueIcon}><FaClipboardList /></span>
            <p>Total Applications</p>
            <strong>{stats.total}</strong>
            <small>All submitted requests</small>
          </article>
          <article className={styles.statCard}>
            <span className={styles.greenIcon}><FaCheckCircle /></span>
            <p>Approved</p>
            <strong>{stats.approved}</strong>
            <small>{completionRate}% completion rate</small>
          </article>
          <article className={styles.statCard}>
            <span className={styles.goldIcon}><FaHourglassHalf /></span>
            <p>Pending</p>
            <strong>{stats.pending}</strong>
            <small>Waiting for staff action</small>
          </article>
          <article className={styles.statCard}>
            <span className={styles.purpleIcon}><FaClock /></span>
            <p>In Review</p>
            <strong>{stats.inReview}</strong>
            <small>Being verified</small>
          </article>
        </section>

        <section className={styles.overviewGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Application Overview</h2>
                <p>Current progress of your permit requests</p>
              </div>
              <strong className={styles.rateText}>{completionRate}% approved</strong>
            </div>
            <div className={styles.progressList}>
              {[
                { label: "Total", value: stats.total, tone: "blueBar" },
                { label: "Approved", value: stats.approved, tone: "greenBar" },
                { label: "Pending", value: stats.pending, tone: "goldBar" },
                { label: "In Review", value: stats.inReview, tone: "purpleBar" },
                { label: "Rejected", value: stats.rejected, tone: "redBar" },
              ].map((item) => (
                <div className={styles.progressRow} key={item.label}>
                  <span>{item.label}</span>
                  <div>
                    <b className={styles[item.tone]} style={{ width: `${Math.round((item.value / maxStatusCount) * 100)}%` }} />
                  </div>
                  <em>{item.value}</em>
                </div>
              ))}
            </div>
          </article>

          <article className={styles.actionPanel}>
            <h2>Next Steps</h2>
            <button onClick={() => router.push("/User/select-permit")}>
              <FaPlus />
              Apply for Permit
              <FaArrowRight />
            </button>
            <button onClick={() => router.push("/User/payments")}>
              <FaCreditCard />
              Check Payments
              <FaArrowRight />
            </button>
            <button onClick={() => router.push("/User/my-permits")}>
              <FaDownload />
              Download Permit
              <FaArrowRight />
            </button>
          </article>
        </section>

        <section className={styles.contentGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Recent Applications</h2>
                <p>{loading ? "Loading latest records..." : `${recentApplications.length} latest application records`}</p>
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
                    <span className={styles.fileIcon}><FaFileAlt /></span>
                    <div>
                      <h3>{app.permitName}</h3>
                      <p>{app.id} | {formatDate(app.submittedDate)}</p>
                    </div>
                    <span className={`${styles.statusBadge} ${styles[`status${app.statusLabel.replace(" ", "")}`]}`}>
                      {app.statusLabel}
                    </span>
                  </article>
                ))
              )}
            </div>
          </article>

          <aside className={styles.sidePanel}>
            <div className={styles.profileSummary}>
              <span><FaRegUser /></span>
              <div>
                <h2>{displayName}</h2>
                <p>{user.email || "No email available"}</p>
              </div>
              <button onClick={() => router.push("/User/Profile")}>View Profile</button>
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
