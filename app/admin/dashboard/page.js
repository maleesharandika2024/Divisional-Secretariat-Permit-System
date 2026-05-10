"use client";

import {
  FaBell,
  FaChartLine,
  FaCheckCircle,
  FaClock,
  FaFileAlt,
  FaPlus,
  FaShieldAlt,
  FaTimesCircle,
  FaUserCog,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import styles from "./adminDashboard.module.css";

const kpiCards = [
  { label: "Total Users", value: "1,248", note: "+12.5% this month", icon: FaUsers, tone: "blue" },
  { label: "Staff Members", value: "142", note: "8 active departments", icon: FaUserTie, tone: "green" },
  { label: "Total Applications", value: "598", note: "May 2026 records", icon: FaFileAlt, tone: "purple" },
  { label: "Pending Reviews", value: "74", note: "Needs staff action", icon: FaClock, tone: "gold" },
];

const statusCards = [
  { label: "Approved", value: 382, percent: 64, icon: FaCheckCircle, tone: "approved" },
  { label: "Pending", value: 148, percent: 25, icon: FaClock, tone: "pending" },
  { label: "Rejected", value: 68, percent: 11, icon: FaTimesCircle, tone: "rejected" },
];

const activities = [
  { name: "Aruna Shantha", email: "aruna@example.com", action: "Application submitted", permit: "Tree Felling", date: "May 11, 2026", status: "Pending" },
  { name: "Nalin Perera", email: "nalin@example.com", action: "Payment verified", permit: "Land Development", date: "May 10, 2026", status: "Approved" },
  { name: "Saman Silva", email: "saman@example.com", action: "Documents reviewed", permit: "Water Usage", date: "May 10, 2026", status: "Pending" },
  { name: "Kavindi Fernando", email: "kavindi@example.com", action: "Application rejected", permit: "Industrial Permit", date: "May 09, 2026", status: "Rejected" },
];

const staffPerformance = [
  { name: "Document Verification", count: 86, color: "#246bfd" },
  { name: "Payment Review", count: 64, color: "#18a75a" },
  { name: "Permit Approval", count: 52, color: "#e59f13" },
  { name: "Final Dispatch", count: 38, color: "#7c57e8" },
];

const quickActions = [
  { label: "Add Application", icon: FaPlus },
  { label: "Manage Users", icon: FaUserCog },
  { label: "Security Settings", icon: FaShieldAlt },
];

export default function AdminDashboard() {
  const maxStaffCount = Math.max(...staffPerformance.map((item) => item.count));

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="dashboard" />
      <main className={styles.mainContent}>
        <header className={styles.hero}>
          <div>
            <span className={styles.eyebrow}>Admin Portal</span>
            <h1>Dashboard</h1>
            <p>Monitor users, staff work, permit applications, and system activity from one command center.</p>
          </div>
          <div className={styles.heroMeta}>
            <span><FaBell /> 6 alerts</span>
            <strong>May 11, 2026</strong>
          </div>
        </header>

        <section className={styles.kpiGrid}>
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className={styles.kpiCard} key={card.label}>
                <span className={`${styles.kpiIcon} ${styles[card.tone]}`}><Icon /></span>
                <div>
                  <p>{card.label}</p>
                  <strong>{card.value}</strong>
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
                return (
                  <div className={styles.statusCard} key={item.label}>
                    <div className={styles.statusTop}>
                      <span className={styles[item.tone]}><Icon /></span>
                      <strong>{item.value}</strong>
                    </div>
                    <p>{item.label}</p>
                    <div className={styles.progressTrack}>
                      <i className={styles[item.tone]} style={{ width: `${item.percent}%` }} />
                    </div>
                    <small>{item.percent}% of applications</small>
                  </div>
                );
              })}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Staff Workload</h2>
                <p>Completed tasks by section</p>
              </div>
            </div>
            <div className={styles.workloadList}>
              {staffPerformance.map((item) => (
                <div className={styles.workloadItem} key={item.name}>
                  <span>{item.name}</span>
                  <div>
                    <b style={{ width: `${Math.round((item.count / maxStaffCount) * 100)}%`, background: item.color }} />
                  </div>
                  <em>{item.count}</em>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className={styles.lowerGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Recent Activities</h2>
                <p>Latest user and staff actions</p>
              </div>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.activityTable}>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Action</th>
                    <th>Permit Type</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((activity) => (
                    <tr key={`${activity.email}-${activity.action}`}>
                      <td>
                        <div className={styles.userCell}>
                          <span>{activity.name.split(" ").map((part) => part[0]).join("")}</span>
                          <div>
                            <strong>{activity.name}</strong>
                            <small>{activity.email}</small>
                          </div>
                        </div>
                      </td>
                      <td>{activity.action}</td>
                      <td>{activity.permit}</td>
                      <td>{activity.date}</td>
                      <td><span className={`${styles.statusPill} ${styles[activity.status.toLowerCase()]}`}>{activity.status}</span></td>
                    </tr>
                  ))}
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
                  <button type="button" key={item.label}>
                    <Icon />
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className={styles.systemBox}>
              <FaShieldAlt />
              <div>
                <strong>System Healthy</strong>
                <span>All services are running normally.</span>
              </div>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
