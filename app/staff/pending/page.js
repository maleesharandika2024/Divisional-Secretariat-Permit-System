'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './pending.module.css';

export default function PendingPermits(){
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const applications = [
    { id: 'APP-3201', date: 'Apr 10, 2026', applicant: 'R. Perera', nic: '12345678901V', category: 'Tree Felling', priority: 'High', payment: 'Pending', days: 2 },
    { id: 'APP-3195', date: 'Apr 8, 2026', applicant: 'A. Fernando', nic: '98765432109V', category: 'Land Development', priority: 'Medium', payment: 'Verified', days: 4 },
    { id: 'APP-3187', date: 'Apr 5, 2026', applicant: 'K. Silva', nic: '55544433221V', category: 'Water Usage', priority: 'High', payment: 'Verified', days: 7 },
    { id: 'APP-3179', date: 'Apr 3, 2026', applicant: 'M. Gunasekera', nic: '11122233344V', category: 'Mining', priority: 'Low', payment: 'Pending', days: 9 },
    { id: 'APP-3168', date: 'Mar 31, 2026', applicant: 'S. Nimal', nic: '77788899911V', category: 'Industrial', priority: 'Medium', payment: 'Verified', days: 12 },
    { id: 'APP-3155', date: 'Mar 28, 2026', applicant: 'H. Jayawardena', nic: '44455566677V', category: 'Tree Felling', priority: 'Low', payment: 'Verified', days: 15 },
  ];

  const filteredApps = applications.filter(app => {
    const matchesTab = activeTab === 'all' || 
      (activeTab === 'awaiting' && app.payment === 'Pending') ||
      (activeTab === 'verified' && app.payment === 'Verified');
    const matchesSearch = app.applicant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const awaitingCount = applications.filter(a => a.payment === 'Pending').length;
  const verifiedCount = applications.filter(a => a.payment === 'Verified').length;

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'High': return '#dc3545';
      case 'Medium': return '#ffc107';
      case 'Low': return '#28a745';
      default: return '#6c757d';
    }
  };

  const handleAssign = (id) => {
    router.push(`/staff/document-verification?appId=${id}`);
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Pending Applications</h1>
          <p>Queue: {applications.length} Applications</p>
        </div>
        <button className={styles.exportBtn}>📥 Export Report</button>
      </div>

      <div className={styles.statusGrid}>
        <div className={styles.statusCard}>
          <div className={styles.statusLabel}>Awaiting Review</div>
          <div className={styles.statusNumber} style={{color: '#856404'}}>{awaitingCount}</div>
        </div>
        <div className={styles.statusCard}>
          <div className={styles.statusLabel}>Payment Verified</div>
          <div className={styles.statusNumber} style={{color: '#17a2b8'}}>{verifiedCount}</div>
        </div>
      </div>

      <div className={styles.filterSection}>
        <div className={styles.searchBox}>
          <input 
            type="text" 
            placeholder="Search by applicant name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'all' ? styles.active : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All ({applications.length})
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'awaiting' ? styles.active : ''}`}
            onClick={() => setActiveTab('awaiting')}
          >
            Awaiting Review ({awaitingCount})
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'verified' ? styles.active : ''}`}
            onClick={() => setActiveTab('verified')}
          >
            Payment Verified ({verifiedCount})
          </button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.applicationsTable}>
          <thead>
            <tr>
              <th>Application ID</th>
              <th>Date Received</th>
              <th>Applicant</th>
              <th>Category</th>
              <th>Priority</th>
              <th>Payment Status</th>
              <th>Days Pending</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((app, idx) => (
              <tr key={idx} className={app.priority === 'High' ? styles.highPriority : ''}>
                <td className={styles.appId}><strong>{app.id}</strong></td>
                <td>{app.date}</td>
                <td>
                  <div className={styles.applicantInfo}>
                    <div className={styles.applicantName}>{app.applicant}</div>
                    <div className={styles.applicantNic}>{app.nic}</div>
                  </div>
                </td>
                <td>{app.category}</td>
                <td>
                  <span className={styles.priorityBadge} style={{backgroundColor: getPriorityColor(app.priority), color: 'white'}}>
                    {app.priority}
                  </span>
                </td>
                <td>
                  <span className={app.payment === 'Verified' ? styles.paymentVerified : styles.paymentPending}>
                    {app.payment}
                  </span>
                </td>
                <td><strong>{app.days}</strong></td>
                <td>
                  <button 
                    className={styles.actionBtn}
                    onClick={() => handleAssign(app.id)}
                  >
                    Review →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
