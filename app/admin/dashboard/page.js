"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FaArrowRight,
  FaBell,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaEnvelope,
  FaExclamationCircle,
  FaFileAlt,
  FaFolderOpen,
  FaPlus,
  FaShieldAlt,
  FaSpinner,
  FaTimesCircle,
  FaUserCog,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import styles from "./adminDashboard.module.css";

const normalizeStatus = (status) => {
  const value = String(status || "PENDING").toUpperCase();
  if (value === "APPROVED") return "Approved";
  if (value === "REJECTED") return "Rejected";
  if (value === "IN_REVIEW" || value === "IN REVIEW") return "In Review";
  if (value === "SUBMITTED") return "Submitted";
  return "Pending";
};

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getApplicantName = (app) =>
  app?.applicantName ||
  app?.applicant ||
  app?.user_full_name ||
  app?.fullName ||
  app?.name ||
  "Applicant";

const getPermitType = (app) =>
  app?.permit_type ||
  app?.permitType ||
  app?.permitName ||
  app?.permit_id ||
  "Permit Application";

const getInitials = (name) =>
  String(name || "A")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

export default function AdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [usersRes, staffRes, appsRes] = await Promise.all([
          fetch("/api/users", { credentials: "include" }),
          fetch("/api/staff", { credentials: "include" }),
          fetch("/api/applications", { credentials: "include" }),
        ]);

        if (!usersRes.ok || !staffRes.ok || !appsRes.ok) {
          throw new Error("Failed to load one or more dashboard resources");
        }

        const [usersJson, staffJson, appsJson] = await Promise.all([
          usersRes.json(),
          staffRes.json(),
          appsRes.json(),
        ]);

        if (!mounted) return;

        setUsers(Array.isArray(usersJson.users) ? usersJson.users : []);
        setStaff(Array.isArray(staffJson.staff) ? staffJson.staff : []);
        setApplications(Array.isArray(appsJson.data) ? appsJson.data : []);
      } catch (err) {
        if (!mounted) return;
        console.error("Failed to load admin dashboard", err);
        setError("Dashboard data could not be loaded. Showing empty summary.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      mounted = false;
    };
  }, []);

  const dashboardData = useMemo(() => {
    const statusCounts = applications.reduce(
      (acc, app) => {
        const status = normalizeStatus(app.status);
        acc[status] = (acc[status] || 0) + 1;
        return acc;
      },
      { Approved: 0, Pending: 0, "In Review": 0, Rejected: 0, Submitted: 0 }
    );

    const totalApplications = applications.length;
    const activeUsers = users.filter((user) => String(user.status || "ACTIVE").toUpperCase() !== "SUSPENDED").length;
    const pendingWork = statusCounts.Pending + statusCounts["In Review"] + statusCounts.Submitted;
    const approvalRate = totalApplications ? Math.round((statusCounts.Approved / totalApplications) * 100) : 0;

    const recentApplications = [...applications]
      .sort((a, b) => new Date(b.createdAt || b.created_at || 0) - new Date(a.createdAt || a.created_at || 0))
      .slice(0, 5);

    const workloadMap = applications.reduce((acc, app) => {
      const key = getPermitType(app);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const workload = Object.entries(workloadMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count], index) => ({
        name,
        count,
        color: ["#246bfd", "#18a75a", "#e59f13", "#7c57e8", "#e14444"][index],
      }));

    return {
      activeUsers,
      approvalRate,
      pendingWork,
      recentApplications,
      statusCounts,
      totalApplications,
      workload,
    };
  }, [applications, users]);

  const kpiCards = [
    { label: "Registered Users", value: users.length, note: `${dashboardData.activeUsers} active accounts`, icon: FaUsers, tone: "blue" },
    { label: "Staff Members", value: staff.length, note: "Admin and office staff", icon: FaUserTie, tone: "green" },
    { label: "Applications", value: dashboardData.totalApplications, note: `${dashboardData.approvalRate}% approval rate`, icon: FaFileAlt, tone: "purple" },
    { label: "Pending Work", value: dashboardData.pendingWork, note: "Needs review or action", icon: FaClock, tone: "gold" },
  ];

  const statusCards = [
    { label: "Approved", value: dashboardData.statusCounts.Approved, icon: FaCheckCircle, tone: "approved" },
    { label: "Pending", value: dashboardData.statusCounts.Pending + dashboardData.statusCounts.Submitted, icon: FaClock, tone: "pending" },
    { label: "In Review", value: dashboardData.statusCounts["In Review"], icon: FaSpinner, tone: "review" },
    { label: "Rejected", value: dashboardData.statusCounts.Rejected, icon: FaTimesCircle, tone: "rejected" },
  ];

  const quickActions = [
    { label: "Add Application", path: "/admin/add-application", icon: FaPlus },
    { label: "Manage Users", path: "/admin/user-management", icon: FaUserCog },
    { label: "Manage Staff", path: "/admin/staff-management", icon: FaUserTie },
    { label: "Contact Messages", path: "/admin/contact-messages", icon: FaEnvelope },
  ];

  const maxStatusCount = Math.max(...statusCards.map((item) => item.value), 1);
  const maxWorkload = Math.max(...dashboardData.workload.map((item) => item.count), 1);
  const alertCount = dashboardData.pendingWork + (error ? 1 : 0);

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="dashboard" />
      <main className={styles.mainContent}>
        <header className={styles.hero}>
          <div>
            <span className={styles.eyebrow}>Admin Portal</span>
            <h1>Dashboard</h1>
            <p>Track users, staff workload, permit activity, and urgent administrative tasks from one workspace.</p>
          </div>
          <div className={styles.heroMeta}>
            <span><FaBell /> {alertCount} alerts</span>
            <strong>{formatDate(new Date())}</strong>
          </div>
        </header>

        {error ? (
          <div className={styles.alertBar}>
            <FaExclamationCircle />
            <span>{error}</span>
          </div>
        ) : null}

        <section className={styles.kpiGrid}>
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className={styles.kpiCard} key={card.label}>
                <span className={`${styles.kpiIcon} ${styles[card.tone]}`}><Icon /></span>
                <div>
                  <p>{card.label}</p>
                  <strong>{loading ? "..." : card.value}</strong>
                  <small>{card.note}</small>
                </div>
              </article>
            );
          })}
        </section>

        <section className={styles.dashboardGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Application Status</h2>
                <p>Current permit workflow distribution</p>
              </div>
              <FaChartLine />
            </div>
            <div className={styles.statusGrid}>
              {statusCards.map((item) => {
                const Icon = item.icon;
                const percent = Math.round((item.value / maxStatusCount) * 100);
                return (
                  <div className={styles.statusCard} key={item.label}>
                    <div className={styles.statusTop}>
                      <span className={styles[item.tone]}><Icon /></span>
                      <strong>{loading ? "..." : item.value}</strong>
                    </div>
                    <p>{item.label}</p>
                    <div className={styles.progressTrack}>
                      <i className={styles[item.tone]} style={{ width: `${percent}%` }} />
                    </div>
                    <small>{percent}% relative workload</small>
                  </div>
                );
              })}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permit Workload</h2>
                <p>Application volume by permit type</p>
              </div>
              <button type="button" onClick={() => router.push("/admin/report")}>
                Reports <FaArrowRight />
              </button>
            </div>
            <div className={styles.workloadList}>
              {dashboardData.workload.length ? (
                dashboardData.workload.map((item) => (
                  <div className={styles.workloadItem} key={item.name}>
                    <span>{item.name}</span>
                    <div>
                      <b style={{ width: `${Math.round((item.count / maxWorkload) * 100)}%`, background: item.color }} />
                    </div>
                    <em>{item.count}</em>
                  </div>
                ))
              ) : (
                <div className={styles.emptyState}>No permit workload available.</div>
              )}
            </div>
          </article>
        </section>

        <section className={styles.lowerGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Recent Applications</h2>
                <p>Latest submitted permit records</p>
              </div>
              <button type="button" onClick={() => router.push("/admin/report")}>
                View All <FaFolderOpen />
              </button>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.activityTable}>
                <thead>
                  <tr>
                    <th>Applicant</th>
                    <th>Permit Type</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentApplications.length ? (
                    dashboardData.recentApplications.map((activity) => {
                      const status = normalizeStatus(activity.status);
                      const name = getApplicantName(activity);
                      return (
                        <tr key={activity.id || `${name}-${activity.createdAt || activity.created_at}`}>
                          <td>
                            <div className={styles.userCell}>
                              <span>{getInitials(name)}</span>
                              <div>
                                <strong>{name}</strong>
                                <small>{activity.applicantNic || activity.nic || activity.user_nic || "NIC not available"}</small>
                              </div>
                            </div>
                          </td>
                          <td>{getPermitType(activity)}</td>
                          <td>{formatDate(activity.createdAt || activity.created_at)}</td>
                          <td><span className={`${styles.statusPill} ${styles[status.toLowerCase().replace(" ", "")]}`}>{status}</span></td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className={styles.emptyTable}>No recent applications found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <aside className={styles.sidePanel}>
            <h2>Quick Actions</h2>
            <div className={styles.quickActions}>
              {quickActions.map((item) => {
                const Icon = item.icon;
                return (
                  <button type="button" key={item.label} onClick={() => router.push(item.path)}>
                    <Icon />
                    <span>{item.label}</span>
                    <FaArrowRight />
                  </button>
                );
              })}
            </div>
            <div className={styles.systemBox}>
              <FaShieldAlt />
              <div>
                <strong>{error ? "Data Check Needed" : "System Healthy"}</strong>
                <span>{error ? "Some dashboard data could not be loaded." : "All primary admin views are reachable."}</span>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
