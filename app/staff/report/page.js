'use client';

import { useMemo, useState } from 'react';
import {
  FaCheckCircle,
  FaClock,
  FaDownload,
  FaFileAlt,
  FaFilter,
  FaPrint,
  FaTimesCircle,
} from 'react-icons/fa';
import styles from './report.module.css';

const reportRows = [
  { date: 'May 10, 2026', type: 'Tree Felling', submitted: 18, approved: 12, pending: 4, rejected: 2, revenue: 60000 },
  { date: 'May 09, 2026', type: 'Land Development', submitted: 10, approved: 7, pending: 2, rejected: 1, revenue: 70000 },
  { date: 'May 08, 2026', type: 'Water Usage', submitted: 8, approved: 5, pending: 2, rejected: 1, revenue: 25000 },
  { date: 'May 07, 2026', type: 'Industrial Permit', submitted: 12, approved: 8, pending: 3, rejected: 1, revenue: 80000 },
  { date: 'May 06, 2026', type: 'Mining Permit', submitted: 6, approved: 3, pending: 2, rejected: 1, revenue: 75000 },
];

const reportTypes = ['All Reports', 'Tree Felling', 'Land Development', 'Water Usage', 'Industrial Permit', 'Mining Permit'];

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
  }).format(value).replace('LKR', 'Rs.');

export default function StaffReportPage() {
  const [reportType, setReportType] = useState('All Reports');
  const [fromDate, setFromDate] = useState('2026-05-01');
  const [toDate, setToDate] = useState('2026-05-10');

  const visibleRows = useMemo(() => {
    return reportRows.filter((row) => reportType === 'All Reports' || row.type === reportType);
  }, [reportType]);

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => ({
        submitted: acc.submitted + row.submitted,
        approved: acc.approved + row.approved,
        pending: acc.pending + row.pending,
        rejected: acc.rejected + row.rejected,
        revenue: acc.revenue + row.revenue,
      }),
      { submitted: 0, approved: 0, pending: 0, rejected: 0, revenue: 0 }
    );
  }, [visibleRows]);

  const approvalRate = totals.submitted ? Math.round((totals.approved / totals.submitted) * 100) : 0;

  const handleExport = () => {
    const headers = ['Date', 'Permit Type', 'Submitted', 'Approved', 'Pending', 'Rejected', 'Revenue'];
    const rows = visibleRows.map((row) => [
      row.date,
      row.type,
      row.submitted,
      row.approved,
      row.pending,
      row.rejected,
      formatCurrency(row.revenue),
    ]);
    const csv = [headers, ...rows].map((line) => line.map((cell) => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'staff-report.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <main className={styles.mainContent}>
      <header className={styles.hero}>
        <div>
          <span className={styles.eyebrow}>Staff Workspace</span>
          <h1>Reports</h1>
          <p>Review permit activity, revenue, and application decisions for the selected period.</p>
        </div>
        <div className={styles.heroActions}>
          <button type="button" onClick={() => window.print()}>
            <FaPrint /> Print
          </button>
          <button type="button" onClick={handleExport} className={styles.primaryAction}>
            <FaDownload /> Export CSV
          </button>
        </div>
      </header>

      <section className={styles.filterBar}>
        <label>
          <FaFilter />
          Report Type
          <select value={reportType} onChange={(event) => setReportType(event.target.value)}>
            {reportTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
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

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span className={styles.blueIcon}><FaFileAlt /></span>
          <p>Total Applications</p>
          <strong>{totals.submitted}</strong>
          <small>From {fromDate} to {toDate}</small>
        </article>
        <article className={styles.statCard}>
          <span className={styles.greenIcon}><FaCheckCircle /></span>
          <p>Approved</p>
          <strong>{totals.approved}</strong>
          <small>{approvalRate}% approval rate</small>
        </article>
        <article className={styles.statCard}>
          <span className={styles.goldIcon}><FaClock /></span>
          <p>Pending</p>
          <strong>{totals.pending}</strong>
          <small>Awaiting verification</small>
        </article>
        <article className={styles.statCard}>
          <span className={styles.redIcon}><FaTimesCircle /></span>
          <p>Rejected</p>
          <strong>{totals.rejected}</strong>
          <small>Needs follow-up</small>
        </article>
      </section>

      <section className={styles.reportGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Permit Report Summary</h2>
              <p>{visibleRows.length} report rows available</p>
            </div>
            <strong>{formatCurrency(totals.revenue)}</strong>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.reportTable}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Permit Type</th>
                  <th>Submitted</th>
                  <th>Approved</th>
                  <th>Pending</th>
                  <th>Rejected</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={`${row.date}-${row.type}`}>
                    <td>{row.date}</td>
                    <td>{row.type}</td>
                    <td>{row.submitted}</td>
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

        <aside className={styles.sidePanel}>
          <h2>Quick Summary</h2>
          <div className={styles.summaryItem}>
            <span>Revenue Collected</span>
            <strong>{formatCurrency(totals.revenue)}</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>Most Active Category</span>
            <strong>{visibleRows[0]?.type || 'No records'}</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>Review Load</span>
            <strong>{totals.pending} pending</strong>
          </div>
          <button type="button" onClick={handleExport}>
            <FaDownload /> Download Report
          </button>
        </aside>
      </section>
    </main>
  );
}
