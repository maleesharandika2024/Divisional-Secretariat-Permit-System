"use client";

import { useState } from "react";
import AdminSidebar from "../../components/AdminSidebar";
import styles from "./adminDashboard.module.css";
import {
  FaBell,
  FaChevronDown,
  FaChevronRight,
  FaClock,
  FaEllipsisV,
  FaIdBadge,
  FaSearch,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";

const overviewCards = [
  { label: "Total Users", value: "1,248", change: "12.5%", direction: "up", icon: FaUsers, tone: "blue" },
  { label: "Staff Members", value: "142", change: "8.2%", direction: "up", icon: FaUserTie, tone: "green" },
  { label: "Active Permits", value: "568", change: "15.3%", direction: "up", icon: FaIdBadge, tone: "purple" },
  { label: "Pending Requests", value: "74", change: "5.4%", direction: "down", icon: FaClock, tone: "orange" },
];

const userGrowthData = {
  thisYear: [260, 320, 500, 800, 980, 700, 870, 840, 950, 1110, 1280, 1370],
  lastYear: [180, 250, 380, 540, 690, 640, 720, 790, 830, 910, 1040, 1160],
};
const approvalData = {
  thisYear: [175, 248, 181, 241, 284, 247, 300, 265, 330, 301, 398, 472],
  lastYear: [132, 190, 155, 210, 238, 221, 248, 232, 276, 260, 335, 382],
};
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const activities = [
  { name: "John Doe", email: "john.doe@email.com", action: "Applied for Permit", permit: "Construction Permit", date: "May 20, 2024 - 10:30 AM", status: "Pending", avatar: "JD" },
  { name: "Jane Smith", email: "jane.smith@email.com", action: "Permit Approved", permit: "Business Permit", date: "May 20, 2024 - 09:15 AM", status: "Approved", avatar: "JS" },
  { name: "Robert Brown", email: "robert.brown@email.com", action: "Submitted Documents", permit: "Event Permit", date: "May 19, 2024 - 04:45 PM", status: "Pending", avatar: "RB" },
  { name: "Emily Davis", email: "emily.davis@email.com", action: "Permit Rejected", permit: "Signage Permit", date: "May 19, 2024 - 02:20 PM", status: "Rejected", avatar: "ED" },
];

function linePoints(values, width = 640, height = 220) {
  const max = 1500;
  const step = width / (values.length - 1);
  return values.map((value, index) => {
    const x = Math.round(index * step);
    const y = Math.round(height - (value / max) * (height - 10));
    return `${x},${y}`;
  }).join(" ");
}

export default function AdminDashboard() {
  const [growthRange, setGrowthRange] = useState("thisYear");
  const [approvalRange, setApprovalRange] = useState("thisYear");
  const activeGrowth = userGrowthData[growthRange];
  const points = linePoints(activeGrowth);
  const activeApprovals = approvalData[approvalRange];
  const maxApprovals = Math.max(...activeApprovals, 500);

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="dashboard" />
      <main className={styles.mainContent}>
      
        
        <section className={styles.overviewGrid}>
          {overviewCards.map((card) => {
            const Icon = card.icon;
            return (
              <article className={styles.overviewCard} key={card.label}>
                <div className={`${styles.overviewIcon} ${styles[card.tone]}`}>
                  <Icon />
                </div>
                <div>
                  <p>{card.label}</p>
                  <strong>{card.value}</strong>
                  <span className={card.direction === "up" ? styles.positive : styles.negative}>
                    {card.direction === "up" ? "↑" : "↓"} {card.change} <small>from last month</small>
                  </span>
                </div>
              </article>
            );
          })}
        </section>

        <section className={styles.chartGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>User Growth</h2>
                <p>Total users registered per month</p>
              </div>
              <label className={styles.chartSelectLabel}>
                <select
                  value={growthRange}
                  onChange={(event) => setGrowthRange(event.target.value)}
                  aria-label="User growth period"
                >
                  <option value="thisYear">This Year</option>
                  <option value="lastYear">Last Year</option>
                </select>
                <FaChevronDown />
              </label>
            </div>
            <div className={styles.lineChart}>
              <svg viewBox="0 0 680 260" preserveAspectRatio="none" aria-label="User growth chart">
                <defs>
                  <linearGradient id="userGrowthFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[38, 86, 134, 182, 230].map((y) => <line key={y} x1="45" x2="665" y1={y} y2={y} className={styles.gridLine} />)}
                <text x="0" y="236" className={styles.yLabel}>0</text>
                <text x="0" y="188" className={styles.yLabel}>300</text>
                <text x="0" y="140" className={styles.yLabel}>600</text>
                <text x="0" y="92" className={styles.yLabel}>900</text>
                <text x="0" y="44" className={styles.yLabel}>1,500</text>
                <polyline points={`45,230 ${points.split(" ").map((point) => {
                  const [x, y] = point.split(",").map(Number);
                  return `${x + 45},${y + 10}`;
                }).join(" ")} 665,230`} fill="url(#userGrowthFill)" />
                <polyline points={points.split(" ").map((point) => {
                  const [x, y] = point.split(",").map(Number);
                  return `${x + 45},${y + 10}`;
                }).join(" ")} className={styles.growthLine} />
                {points.split(" ").map((point, index) => {
                  const [x, y] = point.split(",").map(Number);
                  return <circle key={months[index]} cx={x + 45} cy={y + 10} r="5" className={styles.linePoint} />;
                })}
              </svg>
              <div className={styles.monthLabels}>{months.map((month) => <span key={month}>{month}</span>)}</div>
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permit Approvals</h2>
                <p>Monthly permit approval statistics</p>
              </div>
              <label className={styles.chartSelectLabel}>
                <select
                  value={approvalRange}
                  onChange={(event) => setApprovalRange(event.target.value)}
                  aria-label="Permit approvals period"
                >
                  <option value="thisYear">This Year</option>
                  <option value="lastYear">Last Year</option>
                </select>
                <FaChevronDown />
              </label>
            </div>
            <div className={styles.barChart}>
              <svg viewBox="0 0 680 260" preserveAspectRatio="none" aria-label="Permit approvals chart">
                <defs>
                  <linearGradient id="permitBarFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#185de8" />
                  </linearGradient>
                </defs>
                {[38, 86, 134, 182, 230].map((y) => <line key={y} x1="45" x2="665" y1={y} y2={y} className={styles.gridLine} />)}
                {[0, 100, 200, 300, 400, 500].map((label, index) => <text key={label} x="0" y={235 - index * 48} className={styles.yLabel}>{label}</text>)}
                {activeApprovals.map((value, index) => {
                  const barHeight = Math.round((value / maxApprovals) * 190);
                  const x = 66 + index * 50;
                  const y = 230 - barHeight;
                  return <rect key={months[index]} x={x} y={y} width="22" height={barHeight} rx="3" className={styles.bar} />;
                })}
              </svg>
              <div className={styles.monthLabels}>{months.map((month) => <span key={month}>{month}</span>)}</div>
            </div>
          </article>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2>Recent Activities</h2>
            <button>View All <FaChevronRight /></button>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.activityTable}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Action</th>
                  <th>Permit Type</th>
                  <th>Date &amp; Time</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr key={activity.email}>
                    <td>
                      <div className={styles.userCell}>
                        <span>{activity.avatar}</span>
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
                    <td><button className={styles.moreButton} aria-label={`More actions for ${activity.name}`}><FaEllipsisV /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
