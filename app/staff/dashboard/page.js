'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './dashboard.module.css';

export default function StaffDashboard() {
  const router = useRouter();

  useEffect(() => {
    router.push('/staff/add-application');
  }, [router]);

  const stats = [
    { title: 'New Applications', count: 320, icon: '📋', color: '#e3f2fd' },
    { title: 'Pending Applications', count: 245, icon: '⏳', color: '#f3e5f5' },
    { title: 'Approved Permits', count: 560, icon: '✅', color: '#fffbea' },
    { title: 'Rejected Applications', count: 30, icon: '❌', color: '#fce4ec' },
  ];

  const recentApplications = [
    { id: 'APP-3201', applicant: 'R. Perera', status: 'Submitted', submitted: '1 hour ago' },
    { id: 'APP-3195', applicant: 'A. Fernando', status: 'Pending Rawest', submitted: '2 days ago' },
    { id: 'APP-3187', applicant: 'K. Silva', status: 'Approved', submitted: '3 days ago' },
    { id: 'APP-3179', applicant: 'M. Gunasekera', status: 'Inspection', submitted: '4 days ago' },
    { id: 'APP-3168', applicant: 'S. Nimal', status: 'Rejected', submitted: '5 days ago' },
  ];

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
    { label: 'Scheduled Inspections', path: '/staff/field-inspection' },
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
    <div className={styles.mainContent}>
      {/* Header Section */}
      <div className={styles.headerSection}>
        <h1>Staff Dashboard</h1>
        <p className={styles.greeting}>Welcome, Officer John Doe</p>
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
        <div className={styles.chartPlaceholder}>
          <svg viewBox="0 0 600 300" className={styles.chart}>
            {/* Chart area background */}
            <defs>
              <linearGradient id="gradient1" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#1976d2', stopOpacity: 0.3 }} />
                <stop offset="100%" style={{ stopColor: '#1976d2', stopOpacity: 0 }} />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            <line x1="50" y1="250" x2="550" y2="250" stroke="#e0e0e0" strokeWidth="1" />
            <line x1="50" y1="200" x2="550" y2="200" stroke="#e0e0e0" strokeWidth="1" />
            <line x1="50" y1="150" x2="550" y2="150" stroke="#e0e0e0" strokeWidth="1" />
            <line x1="50" y1="100" x2="550" y2="100" stroke="#e0e0e0" strokeWidth="1" />
            <line x1="50" y1="50" x2="550" y2="50" stroke="#e0e0e0" strokeWidth="1" />

            {/* Axes */}
            <line x1="50" y1="250" x2="550" y2="250" stroke="#333" strokeWidth="2" />
            <line x1="50" y1="50" x2="50" y2="250" stroke="#333" strokeWidth="2" />

            {/* Y-axis labels */}
            <text x="40" y="255" textAnchor="end" fontSize="12" fill="#666">0</text>
            <text x="40" y="205" textAnchor="end" fontSize="12" fill="#666">100</text>
            <text x="40" y="155" textAnchor="end" fontSize="12" fill="#666">200</text>
            <text x="40" y="105" textAnchor="end" fontSize="12" fill="#666">300</text>
            <text x="40" y="55" textAnchor="end" fontSize="12" fill="#666">400</text>

            {/* Data lines and points */}
            <polyline points="70,240 130,200 190,180 250,160 310,140 370,130 430,100 490,80" fill="none" stroke="#1976d2" strokeWidth="3" />
            <polyline points="70,245 130,220 190,200 250,180 310,160 370,150 430,130 490,110" fill="none" stroke="#ffc107" strokeWidth="2" />
            <polyline points="70,250 130,235 190,225 250,215 310,200 370,190 430,180 490,160" fill="none" stroke="#66bb6a" strokeWidth="2" />
            <polyline points="70,250 130,245 190,242 250,240 310,238 370,236 430,235 490,233" fill="none" stroke="#ef5350" strokeWidth="2" />

            {/* Data points */}
            {[70, 130, 190, 250, 310, 370, 430, 490].map((x, i) => (
              <circle key={i} cx={x} cy={240 - (i * 20)} r="4" fill="#1976d2" />
            ))}

            {/* X-axis labels */}
            <text x="70" y="270" textAnchor="middle" fontSize="12" fill="#666">January</text>
            <text x="130" y="270" textAnchor="middle" fontSize="12" fill="#666">February</text>
            <text x="190" y="270" textAnchor="middle" fontSize="12" fill="#666">March</text>
            <text x="250" y="270" textAnchor="middle" fontSize="12" fill="#666">April</text>
            <text x="310" y="270" textAnchor="middle" fontSize="12" fill="#666">May</text>
            <text x="370" y="270" textAnchor="middle" fontSize="12" fill="#666">June</text>

            {/* Tooltip */}
            <g>
              <rect x="340" y="20" width="150" height="40" fill="#1976d2" rx="5" />
              <text x="415" y="35" textAnchor="middle" fontSize="12" fill="white" fontWeight="bold">May</text>
              <text x="415" y="50" textAnchor="middle" fontSize="11" fill="white">Total Applications: 280</text>
            </g>
          </svg>
        </div>
        <div className={styles.chartLegend}>
          <div className={styles.legendItem}>
            <span className={styles.legendColor} style={{ backgroundColor: '#1976d2' }}></span>
            New Applications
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

        {/* Task Overview */}
        <div className={styles.taskSection}>
          <div className={styles.sectionHeader}>
            <h3>Task Overview</h3>
            <span className={styles.moreIcon}>···</span>
          </div>
          <div className={styles.taskList}>
            {tasks.map((task, index) => (
              <div key={index} className={styles.taskItem}>
                <div className={styles.taskIcon}>📄</div>
                <div className={styles.taskContent}>
                  <p className={styles.taskName}>{task.name}</p>
                  <p className={styles.taskTime}>{task.time}</p>
                </div>
                <div
                  className={styles.taskPriority}
                  style={{ color: getPriorityColor(task.priority) }}
                >
                  ···
                </div>
              </div>
            ))}
          </div>
          <button className={styles.viewAllBtn}>View All Tasks</button>
        </div>
      </div>

      {/* Quick Links */}
      <div className={styles.quickLinksSection}>
        <div className={styles.sectionHeader}>
          <h3>Quick Links</h3>
          <span className={styles.moreIcon}>···</span>
        </div>
        <div className={styles.quickLinksGrid}>
          {quickLinks.map((link, index) => (
            <button
              key={index}
              className={styles.quickLinkBtn}
              onClick={() => router.push(link.path)}
            >
              <div className={styles.linkIcon}>📋</div>
              <span>{link.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
