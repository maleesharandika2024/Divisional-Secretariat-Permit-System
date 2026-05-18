"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaArrowRight,
  FaBell,
  FaCalendarAlt,
  FaCheckCircle,
  FaClipboardCheck,
  FaClipboardList,
  FaCreditCard,
  FaDownload,
  FaExclamationCircle,
  FaFileAlt,
  FaHourglassHalf,
  FaMapMarkerAlt,
  FaPlus,
  FaRegUser,
  FaTimesCircle,
} from "react-icons/fa";
import UserSidebar from "@/app/components/UserSidebar";
import { fetchApplications } from "@/lib/api";
import { formatApplicationId } from "@/lib/application-id";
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
  if (value === "SUBMITTED") return "Submitted";
  return "Pending";
};

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getPermitName = (app) =>
  app?.permitType ||
  app?.permit_name ||
  app?.permitName ||
  app?.permit_id ||
  "Permit Application";

const getApplicationDate = (app) => app?.createdAt || app?.created_at || app?.submittedDate || null;

export default function UserDashboard() {
  const router = useRouter();
  const [user] = useState(() => getStoredUser());
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/User/Login");
      return;
    }

    if (user.role === "STAFF") {
      router.push("/staff/add-application");
      return;
    }

    let mounted = true;

    const loadApplications = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetchApplications(user.id);
        const apps = res?.data || (Array.isArray(res) ? res : res?.applications || []);
        if (!mounted) return;

        setApplications(
          apps.map((app) => ({
            ...app,
            statusLabel: normalizeStatus(app.status),
            permitName: getPermitName(app),
            submittedDate: getApplicationDate(app),
            location: app.location || app.area || "Location not provided",
          }))
        );
      } catch (loadError) {
        if (!mounted) return;
        console.error("Failed to load dashboard applications", loadError);
        setError("Your application records could not be loaded right now.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadApplications();

    return () => {
      mounted = false;
    };
  }, [router, user]);

  const dashboardData = useMemo(() => {
    const stats = applications.reduce(
      (acc, app) => {
        acc.total += 1;
        if (app.statusLabel === "Approved") acc.approved += 1;
        if (app.statusLabel === "Pending" || app.statusLabel === "Submitted") acc.pending += 1;
        if (app.statusLabel === "In Review") acc.inReview += 1;
        if (app.statusLabel === "Rejected") acc.rejected += 1;
        return acc;
      },
      { total: 0, approved: 0, pending: 0, inReview: 0, rejected: 0 }
    );

    const recentApplications = [...applications]
      .sort((a, b) => new Date(b.submittedDate || 0) - new Date(a.submittedDate || 0))
      .slice(0, 5);

    const approvedApplications = applications.filter((app) => app.statusLabel === "Approved");
    const nextApplication = [...applications]
      .filter((app) => app.statusLabel !== "Approved" && app.statusLabel !== "Rejected")
      .sort((a, b) => new Date(b.submittedDate || 0) - new Date(a.submittedDate || 0))[0];

    return {
      approvedApplications,
      nextApplication,
      recentApplications,
      stats,
      approvalRate: stats.total ? Math.round((stats.approved / stats.total) * 100) : 0,
      activeCount: stats.pending + stats.inReview,
    };
  }, [applications]);

  if (!user) return null;

  const displayName = user.fullName || user.name || user.email || "User";
  const maxStatusCount = Math.max(
    dashboardData.stats.total,
    dashboardData.stats.approved,
    dashboardData.stats.pending,
    dashboardData.stats.inReview,
    dashboardData.stats.rejected,
    1
  );

  const statsCards = [
    { label: "Total Applications", value: dashboardData.stats.total, note: "All submitted requests", icon: FaClipboardList, tone: "blueIcon" },
    { label: "Approved", value: dashboardData.stats.approved, note: `${dashboardData.approvalRate}% approval rate`, icon: FaCheckCircle, tone: "greenIcon" },
    { label: "Active Reviews", value: dashboardData.activeCount, note: "Pending or in review", icon: FaHourglassHalf, tone: "goldIcon" },
    { label: "Permits Ready", value: dashboardData.approvedApplications.length, note: "Available to download", icon: FaDownload, tone: "purpleIcon" },
  ];

  const progressRows = [
    { label: "Total", value: dashboardData.stats.total, tone: "blueBar" },
    { label: "Approved", value: dashboardData.stats.approved, tone: "greenBar" },
    { label: "Pending", value: dashboardData.stats.pending, tone: "goldBar" },
    { label: "In Review", value: dashboardData.stats.inReview, tone: "purpleBar" },
    { label: "Rejected", value: dashboardData.stats.rejected, tone: "redBar" },
  ];

  const statusSteps = [
    { label: "Submit", value: dashboardData.stats.total, icon: FaFileAlt },
    { label: "Review", value: dashboardData.stats.inReview, icon: FaClipboardCheck },
    { label: "Payment", value: dashboardData.activeCount, icon: FaCreditCard },
    { label: "Approved", value: dashboardData.stats.approved, icon: FaCheckCircle },
  ];

  return (
    <>
      <UserSidebar />
      <main className={styles.container}>
        <section className={styles.hero}>
          <div>
            <span className={styles.eyebrow}>User Portal</span>
            <h1>Welcome back, {displayName}</h1>
            <p>Manage permit applications, payment steps, notifications, and approved permit downloads from one workspace.</p>
          </div>
          <div className={styles.heroActions}>
            <span><FaBell /> {dashboardData.activeCount} active updates</span>
            <button className={styles.primaryAction} onClick={() => router.push("/User/select-permit")}>
              <FaPlus />
              New Application
            </button>
          </div>
        </section>

        {error ? (
          <div className={styles.alertBar}>
            <FaExclamationCircle />
            <span>{error}</span>
          </div>
        ) : null}

        <section className={styles.statsGrid}>
          {statsCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className={styles.statCard} key={card.label}>
                <span className={styles[card.tone]}><Icon /></span>
                <div>
                  <p>{card.label}</p>
                  <strong>{loading ? "..." : card.value}</strong>
                  <small>{card.note}</small>
                </div>
              </article>
            );
          })}
        </section>

        <section className={styles.overviewGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Application Progress</h2>
                <p>Current status of your permit requests</p>
              </div>
              <strong className={styles.rateText}>{dashboardData.approvalRate}% approved</strong>
            </div>
            <div className={styles.progressList}>
              {progressRows.map((item) => (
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

          <article className={styles.timelinePanel}>
            <h2>Permit Journey</h2>
            <div className={styles.stepList}>
              {statusSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div className={styles.stepItem} key={step.label}>
                    <span><Icon /></span>
                    <div>
                      <p>{step.label}</p>
                      <strong>{step.value}</strong>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        <section className={styles.contentGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Recent Applications</h2>
                <p>{loading ? "Loading latest records..." : `${dashboardData.recentApplications.length} latest application records`}</p>
              </div>
              <button onClick={() => router.push("/User/my-applications")}>
                View All <FaArrowRight />
              </button>
            </div>

            <div className={styles.applicationList}>
              {!loading && dashboardData.recentApplications.length === 0 ? (
                <div className={styles.emptyState}>
                  <FaClipboardList />
                  <p>No applications yet</p>
                  <button onClick={() => router.push("/User/select-permit")}>Start Application</button>
                </div>
              ) : (
                dashboardData.recentApplications.map((app) => (
                  <article className={styles.applicationItem} key={app.id || `${app.permitName}-${app.submittedDate}`}>
                    <span className={styles.fileIcon}><FaFileAlt /></span>
                    <div>
                      <h3>{app.permitName}</h3>
                      <p>{app.id ? formatApplicationId(app.id) : "New application"} | {formatDate(app.submittedDate)}</p>
                      <small><FaMapMarkerAlt /> {app.location}</small>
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

            <div className={styles.nextCard}>
              <span><FaCalendarAlt /></span>
              <div>
                <p>Next Application</p>
                <strong>{dashboardData.nextApplication?.permitName || "No active review"}</strong>
                <small>{dashboardData.nextApplication ? normalizeStatus(dashboardData.nextApplication.status) : "Start a new permit request when ready"}</small>
              </div>
            </div>

            <div className={styles.quickActions}>
              <button onClick={() => router.push("/User/select-permit")}>
                <FaPlus />
                Apply for Permit
                <FaArrowRight />
              </button>
              <button onClick={() => router.push("/User/payments")}>
                <FaCreditCard />
                Payments
                <FaArrowRight />
              </button>
              <button onClick={() => router.push("/User/my-permits")}>
                <FaDownload />
                Download Permits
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
                <strong>{dashboardData.stats.rejected}</strong>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </>
  );
}
