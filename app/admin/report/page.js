"use client"
import { useEffect, useState } from "react";
import styles from "./report.module.css";
import AdminSidebar from "../../components/AdminSidebar";

export default function AdminReports() {
  const [applications, setApplications] = useState([]);
  const [users, setUsers] = useState([]);
  const [permits, setPermits] = useState([]);
  const [reportType, setReportType] = useState('revenue');
  const [dateFrom, setDateFrom] = useState('2024-01-01');
  const [dateTo, setDateTo] = useState('2024-04-15');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appsRes, usersRes, permitsRes] = await Promise.all([
        fetch('/api/applications'),
        fetch('/api/users'),
        fetch('/api/permits')
      ]);
      const appsData = await appsRes.json();
      const usersData = await usersRes.json();
      const permitsData = await permitsRes.json();
      setApplications(appsData.applications && Array.isArray(appsData.applications) ? appsData.applications : []);
      setUsers(usersData.users && Array.isArray(usersData.users) ? usersData.users : []);
      setPermits(permitsData.permits && Array.isArray(permitsData.permits) ? permitsData.permits : []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = {
    totalApplications: applications.length,
    pending: applications.filter(a => a.status === 'PENDING').length,
    approved: applications.filter(a => a.status === 'APPROVED').length,
    rejected: applications.filter(a => a.status === 'REJECTED').length,
    totalUsers: users.length,
    activeUsers: users.filter(u => u.status === 'ACTIVE').length,
    totalPermits: permits.length,
    revenue: 254800,
    avgProcessingTime: 3.2,
  };

  const permitStats = [
    { name: 'Tree Felling', applications: 45, approved: 38, revenue: 85000 },
    { name: 'Land Development', applications: 52, approved: 46, revenue: 95000 },
    { name: 'Water Usage', applications: 38, approved: 34, revenue: 52000 },
    { name: 'Mining', applications: 28, approved: 22, revenue: 22800 },
  ];

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="Reports" />
      <main className={styles.mainContent}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Reports & Analytics</h1>
            <p>Comprehensive system statistics and analytics</p>
          </div>
        </div>

        {/* Report Controls */}
        <div className={styles.controls}>
          <div className={styles.controlGroup}>
            <label>Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)} className={styles.select}>
              <option value="revenue">Revenue Analysis</option>
              <option value="applications">Applications Report</option>
              <option value="users">User Statistics</option>
              <option value="permits">Permit Categories</option>
              <option value="performance">Performance Metrics</option>
            </select>
          </div>
          <div className={styles.controlGroup}>
            <label>From Date</label>
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={styles.input} />
          </div>
          <div className={styles.controlGroup}>
            <label>To Date</label>
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={styles.input} />
          </div>
          <button className={styles.generateBtn}>Generate Report</button>
          <button className={styles.exportBtn}>📥 Export PDF</button>
        </div>

        {/* Summary Cards */}
        <div className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <h4>Total Applications</h4>
            <p className={styles.value}>{stats.totalApplications}</p>
            <span className={styles.subtitle}>All time</span>
          </div>
          <div className={styles.summaryCard}>
            <h4>Total Revenue</h4>
            <p className={styles.value}>LKR {(stats.revenue / 1000).toFixed(0)}K</p>
            <span className={styles.subtitle}>This month</span>
          </div>
          <div className={styles.summaryCard}>
            <h4>Active Users</h4>
            <p className={styles.value}>{stats.activeUsers}</p>
            <span className={styles.subtitle}>From {stats.totalUsers}</span>
          </div>
          <div className={styles.summaryCard}>
            <h4>Avg Processing Time</h4>
            <p className={styles.value}>{stats.avgProcessingTime}</p>
            <span className={styles.subtitle}>Days</span>
          </div>
        </div>

        {/* Application Status Report */}
        <div className={styles.card}>
          <h3>Application Status Summary</h3>
          <div className={styles.statusGrid}>
            <div className={styles.statusCard}>
              <div className={styles.statusHeader}>Total Applications</div>
              <div className={styles.statusValue}>{stats.totalApplications}</div>
              <div className={styles.progressBar}>
                <div className={styles.progressFull}></div>
              </div>
            </div>
            <div className={styles.statusCard}>
              <div className={styles.statusHeader}>Pending</div>
              <div className={styles.statusValue} style={{ color: '#ffc107' }}>{stats.pending}</div>
              <div className={styles.progressBar}>
                <div className={styles.progressPartial} style={{ width: `${(stats.pending / stats.totalApplications) * 100}%`, backgroundColor: '#ffc107' }}></div>
              </div>
            </div>
            <div className={styles.statusCard}>
              <div className={styles.statusHeader}>Approved</div>
              <div className={styles.statusValue} style={{ color: '#28a745' }}>{stats.approved}</div>
              <div className={styles.progressBar}>
                <div className={styles.progressPartial} style={{ width: `${(stats.approved / stats.totalApplications) * 100}%`, backgroundColor: '#28a745' }}></div>
              </div>
            </div>
            <div className={styles.statusCard}>
              <div className={styles.statusHeader}>Rejected</div>
              <div className={styles.statusValue} style={{ color: '#dc3545' }}>{stats.rejected}</div>
              <div className={styles.progressBar}>
                <div className={styles.progressPartial} style={{ width: `${(stats.rejected / stats.totalApplications) * 100}%`, backgroundColor: '#dc3545' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Permit Statistics */}
        <div className={styles.card}>
          <h3>Permit Category Statistics</h3>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Permit Type</th>
                  <th>Applications</th>
                  <th>Approved</th>
                  <th>Approval Rate</th>
                  <th>Revenue (LKR)</th>
                </tr>
              </thead>
              <tbody>
                {permitStats.map((permit, idx) => (
                  <tr key={idx}>
                    <td><strong>{permit.name}</strong></td>
                    <td>{permit.applications}</td>
                    <td>{permit.approved}</td>
                    <td>
                      <div className={styles.rateBar}>
                        <div className={styles.rateFill} style={{ width: `${(permit.approved / permit.applications) * 100}%` }}></div>
                        <span>{Math.round((permit.approved / permit.applications) * 100)}%</span>
                      </div>
                    </td>
                    <td>LKR {permit.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Key Metrics */}
        <div className={styles.metricsGrid}>
          <div className={styles.card}>
            <h3>System Performance</h3>
            <div className={styles.metricsList}>
              <div className={styles.metricItem}>
                <span>Average Processing Time</span>
                <strong>{stats.avgProcessingTime} days</strong>
              </div>
              <div className={styles.metricItem}>
                <span>Application Success Rate</span>
                <strong>{Math.round((stats.approved / stats.totalApplications) * 100)}%</strong>
              </div>
              <div className={styles.metricItem}>
                <span>Total Revenue</span>
                <strong>LKR {stats.revenue.toLocaleString()}</strong>
              </div>
              <div className={styles.metricItem}>
                <span>Avg Revenue per Application</span>
                <strong>LKR {Math.round(stats.revenue / stats.totalApplications).toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div className={styles.card}>
            <h3>User Demographics</h3>
            <div className={styles.metricsList}>
              <div className={styles.metricItem}>
                <span>Total Registered Users</span>
                <strong>{stats.totalUsers}</strong>
              </div>
              <div className={styles.metricItem}>
                <span>Active Users</span>
                <strong>{stats.activeUsers}</strong>
              </div>
              <div className={styles.metricItem}>
                <span>User Retention Rate</span>
                <strong>{Math.round((stats.activeUsers / stats.totalUsers) * 100)}%</strong>
              </div>
              <div className={styles.metricItem}>
                <span>Avg Applications per User</span>
                <strong>{Math.round(stats.totalApplications / stats.totalUsers)}</strong>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
