'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  FaChartBar,
  FaCheckCircle,
  FaDownload,
  FaExclamationCircle,
  FaFileAlt,
  FaFilter,
  FaHourglassHalf,
  FaTimesCircle,
} from 'react-icons/fa';
import styles from './report.module.css';

const normalizeStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase();
  if (value === 'APPROVED') return 'Approved';
  if (value === 'REJECTED') return 'Rejected';
  if (value === 'IN_REVIEW' || value === 'IN REVIEW') return 'In Review';
  if (value === 'SUBMITTED') return 'Submitted';
  return 'Pending';
};

const getPermitType = (app) =>
  app?.permit_type ||
  app?.permitType ||
  app?.permitName ||
  app?.permit_name ||
  'Permit Application';

const getApplicantName = (app) =>
  app?.applicantName ||
  app?.user_full_name ||
  app?.fullName ||
  app?.name ||
  'Unknown Applicant';

const getApplicationDate = (app) => app?.createdAt || app?.created_at || app?.submittedDate || null;

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (value) => {
  const date = parseDate(value);
  if (!date) return 'N/A';
  return date.toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 2,
  }).format(Number(value || 0)).replace('LKR', 'Rs.');

const getFee = (app) => {
  const raw = app?.fee || app?.amount || app?.paymentAmount || app?.payment_amount || 0;
  const parsed = Number(String(raw).replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
};

const toDateInputValue = (date) => date.toISOString().slice(0, 10);

export default function StaffReportPage() {
  const [reportType, setReportType] = useState('All Reports');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [fromDate, setFromDate] = useState('2026-05-01');
  const [toDate, setToDate] = useState(toDateInputValue(new Date()));
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadApplications = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch('/api/applications', { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch applications');
        const json = await res.json();
        const rows = Array.isArray(json.data) ? json.data : [];

        if (!mounted) return;
        setApplications(
          rows.map((app) => ({
            id: app.id,
            applicant: getApplicantName(app),
            nic: app.applicantNic || app.nic || app.user_nic || 'N/A',
            type: getPermitType(app),
            status: normalizeStatus(app.status),
            submittedDate: getApplicationDate(app),
            location: app.location || 'N/A',
            revenue: getFee(app),
          }))
        );
      } catch (loadError) {
        if (!mounted) return;
        console.error('Failed to load staff report data', loadError);
        setError('Report data could not be loaded.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadApplications();

    return () => {
      mounted = false;
    };
  }, []);

  const reportTypes = useMemo(() => {
    const uniqueTypes = [...new Set(applications.map((app) => app.type).filter(Boolean))].sort();
    return ['All Reports', ...uniqueTypes];
  }, [applications]);

  const visibleRows = useMemo(() => {
    const from = fromDate ? new Date(`${fromDate}T00:00:00`) : null;
    const to = toDate ? new Date(`${toDate}T23:59:59`) : null;

    return applications.filter((row) => {
      const rowDate = parseDate(row.submittedDate);
      const matchesType = reportType === 'All Reports' || row.type === reportType;
      const matchesStatus = statusFilter === 'All Statuses' || row.status === statusFilter;
      const matchesFrom = !from || !rowDate || rowDate >= from;
      const matchesTo = !to || !rowDate || rowDate <= to;
      return matchesType && matchesStatus && matchesFrom && matchesTo;
    });
  }, [applications, fromDate, reportType, statusFilter, toDate]);

  const reportGroups = useMemo(() => {
    const grouped = visibleRows.reduce((acc, row) => {
      if (!acc[row.type]) {
        acc[row.type] = {
          type: row.type,
          submitted: 0,
          approved: 0,
          pending: 0,
          inReview: 0,
          rejected: 0,
          revenue: 0,
        };
      }

      acc[row.type].submitted += 1;
      acc[row.type].revenue += row.revenue;
      if (row.status === 'Approved') acc[row.type].approved += 1;
      if (row.status === 'Pending' || row.status === 'Submitted') acc[row.type].pending += 1;
      if (row.status === 'In Review') acc[row.type].inReview += 1;
      if (row.status === 'Rejected') acc[row.type].rejected += 1;
      return acc;
    }, {});

    return Object.values(grouped).sort((a, b) => b.submitted - a.submitted);
  }, [visibleRows]);

  const totals = useMemo(() => {
    return visibleRows.reduce(
      (acc, row) => {
        acc.submitted += 1;
        acc.revenue += row.revenue;
        if (row.status === 'Approved') acc.approved += 1;
        if (row.status === 'Pending' || row.status === 'Submitted') acc.pending += 1;
        if (row.status === 'In Review') acc.inReview += 1;
        if (row.status === 'Rejected') acc.rejected += 1;
        return acc;
      },
      { submitted: 0, approved: 0, pending: 0, inReview: 0, rejected: 0, revenue: 0 }
    );
  }, [visibleRows]);

  const approvalRate = totals.submitted ? Math.round((totals.approved / totals.submitted) * 100) : 0;
  const reviewLoad = totals.pending + totals.inReview;
  const maxGroupCount = Math.max(...reportGroups.map((row) => row.submitted), 1);
  const mostActiveCategory = reportGroups[0]?.type || 'No records';

  const handleExport = () => {
    const headers = ['Application ID', 'Applicant', 'NIC', 'Permit Type', 'Location', 'Submitted', 'Status', 'Revenue'];
    const rows = visibleRows.map((row) => [
      row.id || '',
      row.applicant,
      row.nic,
      row.type,
      row.location,
      formatDate(row.submittedDate),
      row.status,
      formatCurrency(row.revenue),
    ]);
    const csv = [headers, ...rows].map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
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
          <p>Review permit activity, staff workload, revenue, and application decisions for the selected period.</p>
        </div>
        <div className={styles.heroActions}>
          <span><FaChartBar /> {visibleRows.length} records</span>
          <button type="button" onClick={handleExport} className={styles.primaryAction}>
            <FaDownload /> Export CSV
          </button>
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
          Report Type
          <select value={reportType} onChange={(event) => setReportType(event.target.value)}>
            {reportTypes.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option>All Statuses</option>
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

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span className={styles.blueIcon}><FaFileAlt /></span>
          <p>Total Applications</p>
          <strong>{loading ? '...' : totals.submitted}</strong>
          <small>Filtered report records</small>
        </article>
        <article className={styles.statCard}>
          <span className={styles.greenIcon}><FaCheckCircle /></span>
          <p>Approved</p>
          <strong>{loading ? '...' : totals.approved}</strong>
          <small>{approvalRate}% approval rate</small>
        </article>
        <article className={styles.statCard}>
          <span className={styles.goldIcon}><FaHourglassHalf /></span>
          <p>Review Load</p>
          <strong>{loading ? '...' : reviewLoad}</strong>
          <small>Pending and in review</small>
        </article>
        <article className={styles.statCard}>
          <span className={styles.redIcon}><FaTimesCircle /></span>
          <p>Rejected</p>
          <strong>{loading ? '...' : totals.rejected}</strong>
          <small>Needs follow-up</small>
        </article>
      </section>

      <section className={styles.reportGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Permit Report Summary</h2>
              <p>{loading ? 'Loading report rows...' : `${reportGroups.length} permit categories available`}</p>
            </div>
            <strong>{formatCurrency(totals.revenue)}</strong>
          </div>

          <div className={styles.barList}>
            {reportGroups.length ? (
              reportGroups.map((row) => (
                <div className={styles.barRow} key={row.type}>
                  <span>{row.type}</span>
                  <div>
                    <b style={{ width: `${Math.round((row.submitted / maxGroupCount) * 100)}%` }} />
                  </div>
                  <em>{row.submitted}</em>
                </div>
              ))
            ) : (
              <div className={styles.emptyState}>No report records match the selected filters.</div>
            )}
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.reportTable}>
              <thead>
                <tr>
                  <th>Permit Type</th>
                  <th>Submitted</th>
                  <th>Approved</th>
                  <th>Pending</th>
                  <th>In Review</th>
                  <th>Rejected</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {reportGroups.map((row) => (
                  <tr key={row.type}>
                    <td>{row.type}</td>
                    <td>{row.submitted}</td>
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

        <aside className={styles.sidePanel}>
          <h2>Quick Summary</h2>
          <div className={styles.summaryItem}>
            <span>Revenue Collected</span>
            <strong>{formatCurrency(totals.revenue)}</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>Most Active Category</span>
            <strong>{mostActiveCategory}</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>Pending Applications</span>
            <strong>{totals.pending}</strong>
          </div>
          <div className={styles.summaryItem}>
            <span>In Review</span>
            <strong>{totals.inReview}</strong>
          </div>
          <button type="button" onClick={handleExport}>
            <FaDownload /> Download Report
          </button>
        </aside>
      </section>
    </main>
  );
}
