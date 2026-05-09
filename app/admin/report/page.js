"use client";

import { useMemo, useState } from "react";
import styles from "./report.module.css";
import AdminSidebar from "../../components/AdminSidebar";
import {
  FaBell,
  FaCalendarAlt,
  FaCheck,
  FaChevronDown,
  FaChevronRight,
  FaClock,
  FaDownload,
  FaFileAlt,
  FaFilter,
  FaHome,
  FaRegFileAlt,
  FaTimes,
  FaArrowUp,
  FaArrowDown,
} from "react-icons/fa";

const permitRows = [
  { type: "Construction Permit", total: 468, approved: 341, pending: 85, rejected: 42, rate: "72.9%", tone: "orange" },
  { type: "Business Permit", total: 321, approved: 231, pending: 65, rejected: 25, rate: "72.0%", tone: "blue" },
  { type: "Event Permit", total: 189, approved: 146, pending: 30, rejected: 13, rate: "77.2%", tone: "indigo" },
  { type: "Signage Permit", total: 143, approved: 96, pending: 28, rejected: 19, rate: "67.1%", tone: "indigo" },
  { type: "Other Permits", total: 127, approved: 82, pending: 37, rejected: 8, rate: "64.6%", tone: "gray" },
];

const recentReports = [
  ["Monthly Permit Summary - May 2024", "Permit Report", "May 31, 2024"],
  ["User Activity Report - May 2024", "User Report", "May 31, 2024"],
  ["Staff Performance Report - May 2024", "Staff Report", "May 30, 2024"],
  ["Permit Status Report - May 2024", "Permit Report", "May 30, 2024"],
  ["Daily Activity Log - May 30, 2024", "Activity Log", "May 30, 2024"],
];

const bars = [
  ["Construction Permit", 468, 100],
  ["Business Permit", 321, 69],
  ["Event Permit", 189, 40],
  ["Signage Permit", 143, 31],
  ["Other Permits", 127, 27],
];

export default function AdminReports() {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dateRange, setDateRange] = useState("May 1, 2024 - May 31, 2024");
  const [permitType, setPermitType] = useState("All");
  const [status, setStatus] = useState("All");
  const [reportType, setReportType] = useState("All");

  const filteredRows = useMemo(() => {
    return permitRows.filter((row) => permitType === "All" || row.type === permitType);
  }, [permitType]);

  const visibleRows = useMemo(() => {
    return filteredRows.map((row) => {
      const total = status === "Approved" ? row.approved : status === "Pending" ? row.pending : status === "Rejected" ? row.rejected : row.total;
      return { ...row, visibleTotal: total };
    }).filter((row) => row.visibleTotal > 0);
  }, [filteredRows, status]);

  const totals = useMemo(() => {
    const total = filteredRows.reduce((sum, row) => sum + row.total, 0);
    const approved = filteredRows.reduce((sum, row) => sum + row.approved, 0);
    const pending = filteredRows.reduce((sum, row) => sum + row.pending, 0);
    const rejected = filteredRows.reduce((sum, row) => sum + row.rejected, 0);
    const completion = total ? ((approved / total) * 100).toFixed(1) : "0.0";
    return { total, approved, pending, rejected, completion };
  }, [filteredRows]);

  const filteredReports = useMemo(() => {
    return recentReports.filter(([, type]) => reportType === "All" || type === reportType);
  }, [reportType]);

  const maxVisibleTotal = Math.max(...visibleRows.map((row) => row.visibleTotal), 1);
  const approvedPct = totals.total ? (totals.approved / totals.total) * 100 : 0;
  const pendingPct = totals.total ? (totals.pending / totals.total) * 100 : 0;
  const rejectedPct = Math.max(0, 100 - approvedPct - pendingPct);
  const donutStyle = {
    background: `conic-gradient(#54c77f 0 ${approvedPct}%, #ffac22 ${approvedPct}% ${approvedPct + pendingPct}%, #ff4b4b ${approvedPct + pendingPct}% 100%)`,
  };
  const kpis = [
    { label: "Total Permits", value: totals.total.toLocaleString(), icon: FaFileAlt, tone: "blue", delta: "12.5%", direction: "up" },
    { label: "Approved Permits", value: totals.approved.toLocaleString(), icon: FaCheck, tone: "green", delta: "15.3%", direction: "up" },
    { label: "Pending Permits", value: totals.pending.toLocaleString(), icon: FaClock, tone: "orange", delta: "4.8%", direction: "down" },
    { label: "Rejected Permits", value: totals.rejected.toLocaleString(), icon: FaTimes, tone: "red", delta: "8.2%", direction: "down" },
    { label: "Completion Rate", value: `${totals.completion}%`, icon: FaRegFileAlt, tone: "purple", delta: "6.4%", direction: "up" },
  ];

  const resetFilters = () => {
    setDateRange("May 1, 2024 - May 31, 2024");
    setPermitType("All");
    setStatus("All");
    setReportType("All");
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="reports" />
      <main className={styles.mainContent}>
        <header className={styles.topbar}>
          <div className={styles.titleGroup}>
            
            <h1>Reports &amp; Analytics</h1>
          </div>
          <div className={styles.toolbar}>
            <select className={styles.dateButton} value={dateRange} onChange={(event) => setDateRange(event.target.value)} aria-label="Date range">
              <option>May 1, 2024 - May 31, 2024</option>
              <option>May 1, 2024 - May 15, 2024</option>
              <option>May 16, 2024 - May 31, 2024</option>
              <option>April 1, 2024 - April 30, 2024</option>
            </select>
            <button className={`${styles.toolButton} ${filtersOpen ? styles.activeToolButton : ""}`} onClick={() => setFiltersOpen((open) => !open)}><FaFilter /> Filters</button>
            <button className={styles.toolButton}><FaDownload /> Export</button>
           
          </div>
        </header>

        {filtersOpen && (
          <section className={styles.filterPanel}>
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
            <label>
              Recent Report Type
              <select value={reportType} onChange={(event) => setReportType(event.target.value)}>
                <option>All</option>
                <option>Permit Report</option>
                <option>User Report</option>
                <option>Staff Report</option>
                <option>Activity Log</option>
              </select>
            </label>
            <div className={styles.filterActions}>
              <button type="button" onClick={resetFilters}>Reset</button>
              <button type="button" onClick={() => setFiltersOpen(false)}>Apply</button>
            </div>
          </section>
        )}

        <section className={styles.kpiGrid}>
          {kpis.map((item) => {
            const Icon = item.icon;
            const DeltaIcon = item.direction === "up" ? FaArrowUp : FaArrowDown;
            return (
              <article className={styles.kpiCard} key={item.label}>
                <div className={`${styles.kpiIcon} ${styles[item.tone]}`}><Icon /></div>
                <div>
                  <p>{item.label}</p>
                  <strong>{item.value}</strong>
                  <span className={item.direction === "up" ? styles.positive : styles.negative}>
                    <DeltaIcon /> {item.delta} <small>from last month</small>
                  </span>
                </div>
              </article>
            );
          })}
        </section>

        <section className={styles.analyticsGrid}>
          <article className={`${styles.panel} ${styles.trendPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permit Trend</h2>
                <p>Total permits over time</p>
              </div>
              <button className={styles.smallSelect}>Weekly <FaChevronDown /></button>
            </div>
            <div className={styles.lineChart}>
              <svg viewBox="0 0 620 250" preserveAspectRatio="none" aria-label="Permit trend line chart">
                <defs>
                  <linearGradient id="trendFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[40, 90, 140, 190].map((y) => <line key={y} x1="38" x2="606" y1={y} y2={y} className={styles.gridLine} />)}
                <polyline points="54,170 172,145 290,102 408,82 544,120 544,210 54,210" fill="url(#trendFill)" />
                <polyline points="54,170 172,145 290,102 408,82 544,120" fill="none" className={styles.trendLine} />
                {[
                  [54, 170, "180"],
                  [172, 145, "220"],
                  [290, 102, "280"],
                  [408, 82, "310"],
                  [544, 120, "258"],
                ].map(([x, y, label]) => (
                  <g key={label}>
                    <circle cx={x} cy={y} r="5" className={styles.point} />
                    <text x={x} y={y - 18} textAnchor="middle" className={styles.chartLabel}>{label}</text>
                  </g>
                ))}
              </svg>
              <div className={styles.xLabels}><span>May 1-7</span><span>May 8-14</span><span>May 15-21</span><span>May 22-28</span><span>May 29-31</span></div>
            </div>
          </article>

          <article className={`${styles.panel} ${styles.donutPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permit Status Distribution</h2>
                <p>Distribution by status</p>
              </div>
            </div>
            <div className={styles.donutWrap}>
              <div className={styles.donut} style={donutStyle}><span>{totals.total.toLocaleString()}</span><small>Total</small></div>
              <div className={styles.legend}>
                <p><i className={styles.dotGreen}></i>Approved <strong>{totals.approved.toLocaleString()} ({approvedPct.toFixed(1)}%)</strong></p>
                <p><i className={styles.dotOrange}></i>Pending <strong>{totals.pending.toLocaleString()} ({pendingPct.toFixed(1)}%)</strong></p>
                <p><i className={styles.dotRed}></i>Rejected <strong>{totals.rejected.toLocaleString()} ({rejectedPct.toFixed(1)}%)</strong></p>
              </div>
            </div>
          </article>

          <article className={`${styles.panel} ${styles.barPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <h2>Permits by Type</h2>
                <p>Top permit types by count</p>
              </div>
            </div>
            <div className={styles.barChart}>
              {visibleRows.map((row) => (
                <div className={styles.barRow} key={row.type}>
                  <span>{row.type}</span>
                  <div><b style={{ width: `${Math.round((row.visibleTotal / maxVisibleTotal) * 100)}%` }}></b></div>
                  <em>{row.visibleTotal}</em>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className={styles.tableGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>Permit Reports</h2>
              <button className={styles.viewAll}>View All</button>
            </div>
            <table className={styles.reportTable}>
              <thead><tr><th>Permit Type</th><th>Total</th><th>Approved</th><th>Pending</th><th>Rejected</th><th>Approval Rate</th></tr></thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.type}>
                    <td><span className={`${styles.fileBadge} ${styles[row.tone]}`}><FaRegFileAlt /></span>{row.type}</td>
                    <td>{row.visibleTotal}</td>
                    <td className={styles.approvedText}>{row.approved}</td>
                    <td className={styles.pendingText}>{row.pending}</td>
                    <td className={styles.rejectedText}>{row.rejected}</td>
                    <td><span className={styles.rate}>{row.rate}<i style={{ width: row.rate }}></i></span></td>
                  </tr>
                ))}
                <tr className={styles.totalRow}><td>Total</td><td>{totals.total.toLocaleString()}</td><td>{totals.approved.toLocaleString()}</td><td>{totals.pending.toLocaleString()}</td><td>{totals.rejected.toLocaleString()}</td><td>{totals.completion}%</td></tr>
              </tbody>
            </table>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <h2>Recent Reports</h2>
              <button className={styles.viewAll}>View All <FaChevronRight /></button>
            </div>
            <table className={styles.recentTable}>
              <thead><tr><th>Report Name</th><th>Type</th><th>Generated On</th><th>Action</th></tr></thead>
              <tbody>
                {filteredReports.map(([name, type, date]) => (
                  <tr key={name}><td>{name}</td><td>{type}</td><td>{date}</td><td><button aria-label={`Download ${name}`}><FaDownload /></button></td></tr>
                ))}
              </tbody>
            </table>
          </article>
        </section>

        <section className={styles.insightsPanel}>
          <h2>Insights &amp; Analytics</h2>
          <div className={styles.insightsGrid}>
            <article className={styles.insightGreen}><FaArrowUp /><div><strong>Highest Growth</strong><span>Construction Permits</span><small>18.6% vs last month</small></div></article>
            <article className={styles.insightBlue}><FaClock /><div><strong>Most Pending</strong><span>Business Permits</span><small>65 pending</small></div></article>
            <article className={styles.insightGold}><FaHome /><div><strong>Best Performance</strong><span>Event Permits</span><small>77.2% approval rate</small></div></article>
            <article className={styles.insightRed}><FaArrowDown /><div><strong>Needs Attention</strong><span>Signage Permits</span><small>67.1% approval rate</small></div></article>
          </div>
        </section>
      </main>
    </div>
  );
}
