'use client';

import { useState } from 'react';
import styles from './report.module.css';

export default function Report(){
  const [reportType, setReportType] = useState('revenue');
  const [fromDate, setFromDate] = useState('2026-01-01');
  const [toDate, setToDate] = useState('2026-04-15');

  const reportData = {
    revenue: [
      { date: 'Apr 15, 2026', category: 'Tree Felling', approved: 45, rejected: 12, revenue: 'Rs. 112,500' },
      { date: 'Apr 12, 2026', category: 'Land Development', approved: 28, rejected: 5, revenue: 'Rs. 280,000' },
      { date: 'Apr 10, 2026', category: 'Water Usage', approved: 15, rejected: 3, revenue: 'Rs. 75,000' },
      { date: 'Apr 08, 2026', category: 'Mining', approved: 8, rejected: 2, revenue: 'Rs. 200,000' },
      { date: 'Apr 05, 2026', category: 'Industrial', approved: 20, rejected: 8, revenue: 'Rs. 150,000' },
    ],
    applications: [
      { date: 'Apr 15, 2026', category: 'Tree Felling', submitted: 52, approved: 45, rejected: 12, pending: 8 },
      { date: 'Apr 12, 2026', category: 'Land Development', submitted: 33, approved: 28, rejected: 5, pending: 3 },
      { date: 'Apr 10, 2026', category: 'Water Usage', submitted: 18, approved: 15, rejected: 3, pending: 2 },
      { date: 'Apr 08, 2026', category: 'Mining', submitted: 10, approved: 8, rejected: 2, pending: 1 },
      { date: 'Apr 05, 2026', category: 'Industrial', submitted: 28, approved: 20, rejected: 8, pending: 5 },
    ],
  };

  const stats = {
    revenue: {
      total: 'Rs. 817,500',
      average: 'Rs. 163,500',
      highest: 'Rs. 280,000',
    },
    applications: {
      total: 141,
      approved: 116,
      rejected: 30,
      pending: 19,
    },
  };

  const getApprovalRate = () => {
    const total = stats.applications.approved + stats.applications.rejected;
    return total > 0 ? ((stats.applications.approved / total) * 100).toFixed(1) : '0';
  };

  const handleGenerateReport = () => {
    (async () => {
      try {
        // For now generate client-side based on sample data; in future call server report API
        alert('Report generated (client-side sample)');
      } catch (e) {
        console.error(e);
      }
    })();
  };

  const handleExport = () => {
    try {
      const rows = reportType === 'revenue' ? reportData.revenue : reportData.applications;
      if (!rows || rows.length === 0) { alert('No data'); return; }
      const csv = [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `report_${reportType}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) { console.error(e); alert('Export failed'); }
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <h1>Reports & Analytics</h1>
        <button className={styles.exportBtn}>⬇ Export All Reports</button>
      </div>

      {/* Report Controls */}
      <div className={styles.controlsPanel}>
        <div className={styles.controlsGrid}>
          <div className={styles.formGroup}>
            <label>Report Type</label>
            <select 
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className={styles.select}
            >
              <option value="revenue">Revenue Summary</option>
              <option value="applications">Application Statistics</option>
              <option value="performance">Performance Metrics</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>From Date</label>
            <input 
              type="date" 
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.formGroup}>
            <label>To Date</label>
            <input 
              type="date" 
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className={styles.input}
            />
          </div>
          <button className={styles.generateBtn} onClick={handleGenerateReport}>
            ⟳ Generate Report
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      {reportType === 'revenue' ? (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Revenue</div>
            <div className={styles.statValue}>{stats.revenue.total}</div>
            <div className={styles.statChange}>+12.5% from last month</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Average Per Day</div>
            <div className={styles.statValue}>{stats.revenue.average}</div>
            <div className={styles.statChange}>Based on 5 days</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Highest Revenue Day</div>
            <div className={styles.statValue}>{stats.revenue.highest}</div>
            <div className={styles.statChange}>Apr 12, 2026</div>
          </div>
        </div>
      ) : (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Total Applications</div>
            <div className={styles.statValue}>{stats.applications.total}</div>
            <div className={styles.statChange}>In selected period</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Approval Rate</div>
            <div className={styles.statValue}>{getApprovalRate()}%</div>
            <div className={styles.statChange}>{stats.applications.approved} approved</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statLabel}>Pending Review</div>
            <div className={styles.statValue}>{stats.applications.pending}</div>
            <div className={styles.statChange}>Awaiting processing</div>
          </div>
        </div>
      )}

      {/* Report Table */}
      <div className={styles.tableContainer}>
        <div className={styles.tableHeader}>
          <h3>
            {reportType === 'revenue' && '💰 Revenue Breakdown'}
            {reportType === 'applications' && '📊 Application Statistics'}
            {reportType === 'performance' && '⚡ Performance Metrics'}
          </h3>
          <button className={styles.downloadTableBtn} onClick={handleExport}>
            ⬇ Download (CSV)
          </button>
        </div>

        <table className={styles.reportTable}>
          <thead>
            <tr>
              <th>Date</th>
              <th>Category</th>
              {reportType === 'revenue' ? (
                <>
                  <th>Approved</th>
                  <th>Rejected</th>
                  <th>Revenue Generated</th>
                </>
              ) : (
                <>
                  <th>Submitted</th>
                  <th>Approved</th>
                  <th>Rejected</th>
                  <th>Pending</th>
                </>
              )}
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {(reportType === 'revenue' ? reportData.revenue : reportData.applications).map((row, idx) => (
              <tr key={idx}>
                <td>{row.date}</td>
                <td><strong>{row.category}</strong></td>
                {reportType === 'revenue' ? (
                  <>
                    <td>
                      <span className={styles.approvedBadge}>{row.approved}</span>
                    </td>
                    <td>
                      <span className={styles.rejectedBadge}>{row.rejected}</span>
                    </td>
                    <td className={styles.amount}>{row.revenue}</td>
                  </>
                ) : (
                  <>
                    <td>{row.submitted}</td>
                    <td>
                      <span className={styles.approvedBadge}>{row.approved}</span>
                    </td>
                    <td>
                      <span className={styles.rejectedBadge}>{row.rejected}</span>
                    </td>
                    <td>
                      <span className={styles.pendingBadge}>{row.pending}</span>
                    </td>
                  </>
                )}
                <td>
                  <button className={styles.detailsBtn}>View Details</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chart Placeholder */}
      <div className={styles.chartContainer}>
        <h3>📈 Trend Analysis</h3>
        <div className={styles.chartPlaceholder}>
          <p>Chart visualization would display here</p>
          <p className={styles.chartHint}>Showing {reportType} trends over selected period</p>
        </div>
      </div>
    </main>
  );
}
