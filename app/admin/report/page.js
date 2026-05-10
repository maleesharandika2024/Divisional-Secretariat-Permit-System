"use client";

import { useEffect, useMemo, useState } from "react";
import {
  FaChartBar,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaFileAlt,
  FaFilter,
  FaHourglassHalf,
  FaUsers,
  FaUserTie,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar";
import styles from "./report.module.css";

const normalizeStatus = (status) => {
  const value = String(status || "PENDING").toUpperCase();
  if (value === "APPROVED") return "Approved";
  if (value === "REJECTED") return "Rejected";
  if (value === "IN_REVIEW" || value === "IN REVIEW") return "In Review";
  if (value === "SUBMITTED") return "Submitted";
  return "Pending";
};

const getPermitType = (app) =>
  app?.permit_type ||
  app?.permitType ||
  app?.permitName ||
  app?.permit_name ||
  app?.permit_id ||
  "Permit Application";

const getApplicantName = (app) =>
  app?.applicantName ||
  app?.applicant ||
  app?.user_full_name ||
  app?.fullName ||
  app?.name ||
  "Unknown Applicant";

const getApplicationDate = (app) => app?.createdAt || app?.created_at || app?.submittedDate || null;

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = parseDate(value);
  if (!date) return "N/A";
  return date.toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 2,
  }).format(Number(value || 0)).replace("LKR", "Rs.");

const getFee = (app) => {
  const raw = app?.fee || app?.amount || app?.paymentAmount || app?.payment_amount || 0;
  const parsed = Number(String(raw).replace(/[^\d.]/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
};

const toDateInputValue = (date) => date.toISOString().slice(0, 10);

export default function AdminReports() {
  const [permitType, setPermitType] = useState("All");
  const [status, setStatus] = useState("All");
  const [fromDate, setFromDate] = useState("2026-05-01");
  const [toDate, setToDate] = useState(toDateInputValue(new Date()));
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadReports = async () => {
      setLoading(true);
      setError("");

      try {
        const [appsRes, usersRes, staffRes] = await Promise.all([
          fetch("/api/applications", { credentials: "include" }),
          fetch("/api/users", { credentials: "include" }),
          fetch("/api/staff", { credentials: "include" }),
        ]);

        if (!appsRes.ok || !usersRes.ok || !staffRes.ok) {
          throw new Error("Failed to load report resources");
        }

        const [appsJson, usersJson, staffJson] = await Promise.all([
          appsRes.json(),
          usersRes.json(),
          staffRes.json(),
        ]);

        if (!mounted) return;

        const appRows = Array.isArray(appsJson.data) ? appsJson.data : [];
        setApplications(
          appRows.map((app) => ({
            id: app.id,
            applicant: getApplicantName(app),
            nic: app.applicantNic || app.nic || app.user_nic || "N/A",
            type: getPermitType(app),
            status: normalizeStatus(app.status),
            submittedDate: getApplicationDate(app),
            location: app.location || "N/A",
            revenue: getFee(app),
          }))
        );
        setUsers(Array.isArray(usersJson.users) ? usersJson.users : []);
        setStaff(Array.isArray(staffJson.staff) ? staffJson.staff : []);
      } catch (loadError) {
        if (!mounted) return;
        console.error("Failed to load admin reports", loadError);
        setError("Report data could not be loaded.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadReports();

    return () => {
      mounted = false;
    };
  }, []);

  const permitTypes = useMemo(() => {
    const uniqueTypes = [...new Set(applications.map((app) => app.type).filter(Boolean))].sort();
    return ["All", ...uniqueTypes];
  }, [applications]);

  const visibleRows = useMemo(() => {
    const from = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
    const to = toDate ? new Date(`${toDate}T23:59:59`) : null;

    return applications.filter((row) => {
      const rowDate = parseDate(row.submittedDate);
      const matchesType = permitType === "All" || row.type === permitType;
      const matchesStatus = status === "All" || row.status === status;
      const matchesFrom = !from || !rowDate || rowDate >= from;
      const matchesTo = !to || !rowDate || rowDate <= to;
      return matchesType && matchesStatus && matchesFrom && matchesTo;
    });
  }, [applications, fromDate, permitType, status, toDate]);

  const permitRows = useMemo(() => {
    const grouped = visibleRows.reduce((acc, row) => {
      if (!acc[row.type]) {
        acc[row.type] = {
          type: row.type,
          total: 0,
          approved: 0,
          pending: 0,
          inReview: 0,
          rejected: 0,
          revenue: 0,
        };
      }

      acc[row.type].total += 1;
      acc[row.type].revenue += row.revenue;
      if (row.status === "Approved") acc[row.type].approved += 1;
      if (row.status === "Pending" || row.status === "Submitted") acc[row.type].pending += 1;
      if (row.status === "In Review") acc[row.type].inReview += 1;
      if (row.status === "Rejected") acc[row.type].rejected += 1;
      return acc;
    }, {});

    return Object.values(grouped).sort((a, b) => b.total - a.total);
  }, [visibleRows]);

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        acc.total += 1;
        acc.revenue += row.revenue;
        if (row.status === "Approved") acc.approved += 1;
        if (row.status === "Pending" || row.status === "Submitted") acc.pending += 1;
        if (row.status === "In Review") acc.inReview += 1;
        if (row.status === "Rejected") acc.rejected += 1;
        return acc;
      },
      { total: 0, approved: 0, pending: 0, inReview: 0, rejected: 0, revenue: 0 }
    );
  }, [visibleRows]);

  const staffRows = useMemo(() => {
    const departments = staff.reduce((acc, member) => {
      const key = member.department || member.role || member.designation || "General Staff";
      if (!acc[key]) acc[key] = { name: key, count: 0 };
      acc[key].count += 1;
      return acc;
    }, {});

    return Object.values(departments).sort((a, b) => b.count - a.count);
  }, [staff]);

  const recentReports = useMemo(
    () =>
      [...visibleRows]
        .sort((a, b) => new Date(b.submittedDate || 0) - new Date(a.submittedDate || 0))
        .slice(0, 5),
    [visibleRows]
  );

  const approvalRate = totals.total ? Math.round((totals.approved / totals.total) * 100) : 0;
  const reviewLoad = totals.pending + totals.inReview;
  const maxTotal = Math.max(...permitRows.map((row) => row.total), 1);
  const maxStaffCount = Math.max(...staffRows.map((row) => row.count), 1);

  const handleExport = () => {
    const headers = ["Application ID", "Applicant", "NIC", "Permit Type", "Location", "Submitted", "Status", "Revenue"];
    const rows = visibleRows.map((row) => [
      row.id || "",
      row.applicant,
      row.nic,
      row.type,
      row.location,
      formatDate(row.submittedDate),
      row.status,
      formatCurrency(row.revenue),
    ]);
    const csv = [headers, ...rows].map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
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
            <p>Monitor permit activity, staff capacity, users, application decisions, and revenue across the permit system.</p>
          </div>
          <div className={styles.heroActions}>
            <span><FaChartBar /> {visibleRows.length} records</span>
            <button type="button" onClick={handleExport} className={styles.primaryAction}><FaDownload /> Export</button>
          </div>
        </header>

        {error ? (
          <div className={styles.alertBar}>
            <FaExclamationCircle />
            <span>{error}</span>
          </div>
        ) : null}

        <section className={styles.filterBar}>
          <label>
            <FaFilter />
            Permit Type
            <select value={permitType} onChange={(event) => setPermitType(event.target.value)}>
              {permitTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label>
            Status
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              <option>All</option>
              <option>Approved</option>
              <option>Pending</option>
              <option>In Review</option>
              <option>Rejected</option>
            </select>
          </label>
          <label>
            From Date
            <input type="date" value={fromDate} onChange={(event) => setFromDate(event.target.value)} />
          </label>
          <label>
            To Date
            <input type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </label>
        </section>

        <section className={styles.kpiGrid}>
          <article className={styles.kpiCard}>
            <span className={styles.blueIcon}><FaFileAlt /></span>
            <div>
              <p>Total Applications</p>
              <strong>{loading ? "..." : totals.total}</strong>
              <small>Filtered permits</small>
            </div>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.greenIcon}><FaCheckCircle /></span>
            <div>
              <p>Approved</p>
              <strong>{loading ? "..." : totals.approved}</strong>
              <small>{approvalRate}% approval rate</small>
            </div>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.goldIcon}><FaHourglassHalf /></span>
            <div>
              <p>Review Load</p>
              <strong>{loading ? "..." : reviewLoad}</strong>
              <small>Pending and in review</small>
            </div>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.purpleIcon}><FaUsers /></span>
            <div>
              <p>Registered Users</p>
              <strong>{loading ? "..." : users.length}</strong>
              <small>User accounts</small>
            </div>
          </article>
          <article className={styles.kpiCard}>
            <span className={styles.redIcon}><FaChartBar /></span>
            <div>
              <p>Total Revenue</p>
              <strong>{loading ? "..." : formatCurrency(totals.revenue)}</strong>
              <small>Collected fees</small>
            </div>
          </article>
        </section>

        <section className={styles.dashboardGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permits by Type</h2>
                <p>Application volume under current filters</p>
              </div>
            </div>
            <div className={styles.barList}>
              {permitRows.length ? (
                permitRows.map((row) => (
                  <div className={styles.barRow} key={row.type}>
                    <span>{row.type}</span>
                    <div><b style={{ width: `${Math.round((row.total / maxTotal) * 100)}%` }} /></div>
                    <em>{row.total}</em>
                  </div>
                ))
              ) : (
                <div className={styles.emptyState}>No permit records match the selected filters.</div>
              )}
            </div>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Staff Capacity</h2>
                <p>Staff accounts grouped by role or department</p>
              </div>
            </div>
            <div className={styles.staffList}>
              {staffRows.length ? (
                staffRows.map((row) => (
                  <div className={styles.staffItem} key={row.name}>
                    <span><FaUserTie /></span>
                    <div>
                      <strong>{row.name}</strong>
                      <small>{row.count} staff member(s)</small>
                      <i><b style={{ width: `${Math.round((row.count / maxStaffCount) * 100)}%` }} /></i>
                    </div>
                    <em>{row.count}</em>
                  </div>
                ))
              ) : (
                <div className={styles.emptyState}>No staff records available.</div>
              )}
            </div>
          </article>
        </section>

        <section className={styles.tableGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permit Report</h2>
                <p>{permitRows.length} permit categories</p>
              </div>
              <strong>{formatCurrency(totals.revenue)}</strong>
            </div>
            <div className={styles.tableWrap}>
              <table className={styles.reportTable}>
                <thead>
                  <tr>
                    <th>Permit Type</th>
                    <th>Total</th>
                    <th>Approved</th>
                    <th>Pending</th>
                    <th>In Review</th>
                    <th>Rejected</th>
                    <th>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {permitRows.map((row) => (
                    <tr key={row.type}>
                      <td>{row.type}</td>
                      <td>{row.total}</td>
                      <td><span className={styles.approvedBadge}>{row.approved}</span></td>
                      <td><span className={styles.pendingBadge}>{row.pending}</span></td>
                      <td><span className={styles.reviewBadge}>{row.inReview}</span></td>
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
                <h2>Recent Activity</h2>
                <p>Latest report records</p>
              </div>
            </div>
            <div className={styles.recentList}>
              {recentReports.length ? (
                recentReports.map((report) => (
                  <div className={styles.recentItem} key={report.id || `${report.type}-${report.submittedDate}`}>
                    <span><FaFileAlt /></span>
                    <div>
                      <strong>{report.type}</strong>
                      <small>{report.applicant} | {formatDate(report.submittedDate)}</small>
                    </div>
                    <span className={`${styles.statusPill} ${styles[report.status.toLowerCase().replace(" ", "")]}`}>
                      {report.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className={styles.emptyState}>No recent report records.</div>
              )}
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}
