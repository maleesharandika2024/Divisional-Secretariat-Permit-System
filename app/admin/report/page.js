"use client";

import { useMemo, useState } from "react";
import {
  FaChartBar,
  FaCheckCircle,
  FaClock,
  FaDownload,
  FaFileAlt,
  FaFilter,
  FaPrint,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import styles from "./report.module.css";

const permitRows = [
  { type: "Tree Felling", total: 248, approved: 184, pending: 42, rejected: 22, revenue: 920000 },
  { type: "Land Development", total: 136, approved: 94, pending: 28, rejected: 14, revenue: 1410000 },
  { type: "Water Usage", total: 92, approved: 66, pending: 18, rejected: 8, revenue: 330000 },
  { type: "Industrial Permit", total: 78, approved: 52, pending: 17, rejected: 9, revenue: 780000 },
  { type: "Mining Permit", total: 44, approved: 28, pending: 10, rejected: 6, revenue: 700000 },
];

const staffRows = [
  { name: "S. Fernando", role: "Document Officer", completed: 86, pending: 14, rate: 86 },
  { name: "N. Perera", role: "Payment Officer", completed: 72, pending: 10, rate: 88 },
  { name: "A. Silva", role: "Permit Officer", completed: 64, pending: 18, rate: 78 },
  { name: "M. Jayawardena", role: "Supervisor", completed: 51, pending: 8, rate: 86 },
];

const recentReports = [
  { name: "Monthly Permit Summary", type: "Permit Report", date: "May 10, 2026" },
  { name: "Staff Performance Summary", type: "Staff Report", date: "May 09, 2026" },
  { name: "Payment Collection Summary", type: "Revenue Report", date: "May 08, 2026" },
  { name: "Application Status Summary", type: "Application Report", date: "May 07, 2026" },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
  }).format(value).replace("LKR", "Rs.");

export default function AdminReports() {
  const [permitType, setPermitType] = useState("All");
  const [status, setStatus] = useState("All");
  const [range, setRange] = useState("May 2026");

  const visibleRows = useMemo(() => {
    return permitRows
      .filter((row) => permitType === "All" || row.type === permitType)
      .map((row) => {
        const visibleTotal =
          status === "Approved" ? row.approved :
          status === "Pending" ? row.pending :
          status === "Rejected" ? row.rejected :
          row.total;
        return { ...row, visibleTotal };
      });
  }, [permitType, status]);

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => ({
        total: acc.total + row.total,
        approved: acc.approved + row.approved,
        pending: acc.pending + row.pending,
        rejected: acc.rejected + row.rejected,
        revenue: acc.revenue + row.revenue,
      }),
      { total: 0, approved: 0, pending: 0, rejected: 0, revenue: 0 }
    );
  }, [visibleRows]);

  const approvalRate = totals.total ? Math.round((totals.approved / totals.total) * 100) : 0;
  const maxTotal = Math.max(...visibleRows.map((row) => row.visibleTotal), 1);

  const handleExport = () => {
    const headers = ["Permit Type", "Total", "Approved", "Pending", "Rejected", "Revenue"];
    const rows = visibleRows.map((row) => [
      row.type,
      row.total,
      row.approved,
      row.pending,
      row.rejected,
      formatCurrency(row.revenue),
    ]);
    const csv = [headers, ...rows].map((line) => line.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "admin-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="reports" />
      <main className={styles.mainContent}>
        <header className={styles.hero}>
          <div>
            <span className={styles.eyebrow}>Admin Portal</span>
            <h1>Reports &amp; Analytics</h1>
            <p>Monitor permit activity, staff performance, and revenue across the Divisional Secretariat permit system.</p>
          </div>
          <div className={styles.heroActions}>
            <button type="button" onClick={() => window.print()}><FaPrint /> Print</button>
            <button type="button" onClick={handleExport} className={styles.primaryAction}><FaDownload /> Export</button>
          </div>
        </header>

        <section className={styles.filterBar}>
          <label>
            <FaFilter />
            Month
            <select value={range} onChange={(event) => setRange(event.target.value)}>
              <option>May 2026</option>
              <option>April 2026</option>
              <option>March 2026</option>
            </select>
          </label>
          <label>
            Permit Type
            <select value={permitType} onChange={(event) => setPermitType(event.target.value)}>
              <option>All</option>
              {permitRows.map((row) => <option key={row.type}>{row.type}</option>)}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>All</option>
              <option>Approved</option>
              <option>Pending</option>
              <option>Rejected</option>
            </select>
          </label>
        </section>

        <section className={styles.kpiGrid}>
          <article className={styles.kpiCard}>
            <span className={styles.blueIcon}><FaFileAlt /></span>
            <p>Total Permits</p>
            <strong>{totals.total}</strong>
            <small>{range}</small>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.greenIcon}><FaCheckCircle /></span>
            <p>Approved</p>
            <strong>{totals.approved}</strong>
            <small>{approvalRate}% approval rate</small>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.goldIcon}><FaClock /></span>
            <p>Pending</p>
            <strong>{totals.pending}</strong>
            <small>Awaiting staff action</small>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.purpleIcon}><FaUsers /></span>
            <p>Active Staff</p>
            <strong>{staffRows.length}</strong>
            <small>Assigned officers</small>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.redIcon}><FaChartBar /></span>
            <p>Total Revenue</p>
            <strong>{formatCurrency(totals.revenue)}</strong>
            <small>Collected fees</small>
          </article>
        </section>

        <section className={styles.dashboardGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permits by Type</h2>
                <p>Filtered by {status.toLowerCase()} status</p>
              </div>
            </div>
            <div className={styles.barList}>
              {visibleRows.map((row) => (
                <div className={styles.barRow} key={row.type}>
                  <span>{row.type}</span>
                  <div><b style={{ width: `${Math.round((row.visibleTotal / maxTotal) * 100)}%` }} /></div>
                  <em>{row.visibleTotal}</em>
                </div>
              ))}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Staff Performance</h2>
                <p>Completed work by officer</p>
              </div>
            </div>
            <div className={styles.staffList}>
              {staffRows.map((staff) => (
                <div className={styles.staffItem} key={staff.name}>
                  <span><FaUserTie /></span>
                  <div>
                    <strong>{staff.name}</strong>
                    <small>{staff.role}</small>
                    <i><b style={{ width: `${staff.rate}%` }} /></i>
                  </div>
                  <em>{staff.completed}</em>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className={styles.tableGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permit Report</h2>
                <p>{visibleRows.length} permit categories</p>
              </div>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.reportTable}>
                <thead>
                  <tr>
                    <th>Permit Type</th>
                    <th>Total</th>
                    <th>Approved</th>
                    <th>Pending</th>
                    <th>Rejected</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => (
                    <tr key={row.type}>
                      <td>{row.type}</td>
                      <td>{row.total}</td>
                      <td><span className={styles.approvedBadge}>{row.approved}</span></td>
                      <td><span className={styles.pendingBadge}>{row.pending}</span></td>
                      <td><span className={styles.rejectedBadge}>{row.rejected}</span></td>
                      <td className={styles.amount}>{formatCurrency(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Recent Reports</h2>
                <p>Generated report files</p>
              </div>
            </div>
            <div className={styles.recentList}>
              {recentReports.map((report) => (
                <div className={styles.recentItem} key={report.name}>
                  <span><FaFileAlt /></span>
                  <div>
                    <strong>{report.name}</strong>
                    <small>{report.type} | {report.date}</small>
                  </div>
                  <button type="button" aria-label={`Download ${report.name}`}><FaDownload /></button>
                </div>
              ))}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
