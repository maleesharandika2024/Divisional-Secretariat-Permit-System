'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import styles from './dashboard.module.css';

export default function StaffDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [staffName, setStaffName] = useState('Officer');

  useEffect(() => {
    let mounted = true;
      (async () => {
      try {
        const res = await fetch('/api/staff/dashboard', { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        if (data.staff && data.staff.name) setStaffName(data.staff.name);
        setStats([
          { title: 'Total Applications', count: data.stats.total, icon: '📋', color: '#e3f2fd' },
          { title: 'Pending Applications', count: data.stats.pending, icon: '⏳', color: '#f3e5f5' },
          { title: 'Approved Permits', count: data.stats.approved, icon: '✅', color: '#fffbea' },
          { title: 'Rejected Applications', count: data.stats.rejected, icon: '❌', color: '#fce4ec' },
        ]);
        setRecentApplications(data.recent || []);
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false };
  }, []);

  const tasks = [
    { name: 'tree_cut_application.pdf', time: 'upbmitted 1 hour ago', priority: 'high' },
    { name: 'a_fernando_animal.doc', time: 'upbmitted 2 days ago', priority: 'medium' },
    { name: 'aliva_Ember_doss.pdf', time: 'upbmitted 3 days ago', priority: 'medium' },
    { name: 'gunasekera_mining.pdf', time: 'upbmitted 4 days ago', priority: 'high' },
  ];

  const quickLinks = [
    { label: 'New Applications', path: '/staff/add-application' },
    { label: 'Pending Renewals', path: '/staff/pending' },
    { label: 'Document Verification', path: '/staff/document-verification' },
    { label: 'Payment Processing', path: '/staff/payments' },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Submitted':
        return '#e8f5e9';
      case 'Pending Rawest':
        return '#fff3e0';
      case 'Approved':
        return '#c8e6c9';
      case 'Inspection':
        return '#e1f5fe';
      case 'Rejected':
        return '#ffcdd2';
      default:
        return '#f5f5f5';
    }
  };

  const getStatusTextColor = (status) => {
    switch (status) {
      case 'Submitted':
        return '#2e7d32';
      case 'Pending Rawest':
        return '#e65100';
      case 'Approved':
        return '#388e3c';
      case 'Inspection':
        return '#01579b';
      case 'Rejected':
        return '#c62828';
      default:
        return '#424242';
    }
  };

  const getPriorityColor = (priority) => {
    return priority === 'high' ? '#ff9800' : '#26a69a';
  };

  return (
    <div className={styles.pageWrap}>
      <div className={styles.mainContent}>
      {/* Header Section */}
      <div className={styles.headerSection}>
        <h1>Staff Dashboard</h1>
        <p className={styles.greeting}>Welcome, {staffName}</p>
        <p className={styles.subtitle}>Manage and process permit applications efficiently.</p>
      </div>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        {stats.map((stat, index) => (
          <div key={index} className={styles.statCard} style={{ backgroundColor: stat.color }}>
            <div className={styles.statIcon}>{stat.icon}</div>
            <div className={styles.statContent}>
              <h4>{stat.count}</h4>
              <p>{stat.title}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Applications Overview Chart */}
      <div className={styles.chartContainer}>
        <h3>Applications Overview</h3>
        <div className={styles.chartGrid}>
          {(() => {
            const data = [
              { label: 'Total', value: stats[0]?.count || 0, color: '#1976d2' },
              { label: 'Pending', value: stats[1]?.count || 0, color: '#ffc107' },
              { label: 'Approved', value: stats[2]?.count || 0, color: '#66bb6a' },
              { label: 'Rejected', value: stats[3]?.count || 0, color: '#ef5350' },
            ];
            const max = Math.max(...data.map(d => d.value), 1);
            return data.map((d) => (
              <div key={d.label} className={styles.barItem}>
                <div className={styles.barLabel}>{d.label}</div>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ width: `${(d.value / max) * 100}%`, backgroundColor: d.color }}
                  >
                    <span className={styles.barValue}>{d.value}</span>
                  </div>
                </div>
              </div>
            ));
          })()}
        </div>
        <div className={styles.chartLegend}>
          <div className={styles.legendItem}>
            <span className={styles.legendColor} style={{ backgroundColor: '#1976d2' }}></span>
            Total Applications
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendColor} style={{ backgroundColor: '#ffc107' }}></span>
            Pending Applications
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendColor} style={{ backgroundColor: '#66bb6a' }}></span>
            Approved Permits
          </div>
          <div className={styles.legendItem}>
            <span className={styles.legendColor} style={{ backgroundColor: '#ef5350' }}></span>
            Rejected Applications
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className={styles.contentGrid}>
        {/* Recent Applications Table */}
        <div className={styles.tableSection}>
          <div className={styles.sectionHeader}>
            <h3>Recent Permit Applications</h3>
            <span className={styles.moreIcon}>···</span>
          </div>
          <table className={styles.applicationsTable}>
            <thead>
              <tr>
                <th>Permit ID</th>
                <th>Applicant Name</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {recentApplications.map((app, index) => (
                <tr key={index}>
                  <td>{app.id}</td>
                  <td>{app.applicant}</td>
                  <td>
                    <span
                      className={styles.statusBadge}
                      style={{
                        backgroundColor: getStatusColor(app.status),
                        color: getStatusTextColor(app.status),
                      }}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td>{app.submitted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

       
        
      </div>

     
      
      </div>
    </div>
  );
}