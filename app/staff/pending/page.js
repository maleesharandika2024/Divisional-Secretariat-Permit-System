'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './pending.module.css';

export default function PendingPermits(){
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [applications, setApplications] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchApps = async () => {
      try {
        const res = await fetch('/api/applications');
        if (!res.ok) throw new Error('Failed to fetch applications');
        const json = await res.json();
        const rows = json.data || [];
        if (!mounted) return;
        const pendingRows = rows.filter((r) => String(r.status || 'PENDING').toUpperCase() === 'PENDING');
        const mapped = pendingRows.map(r => ({
          id: r.id || r.id,
          date: r.createdAt || r.created_at || (r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''),
          applicant: r.applicantName || r.user_full_name || r.fullName || r.name || 'Unknown',
          nic: r.applicantNic || r.nic || r.user_nic || '',
          category: r.permit_type || r.permitType || '—',
          payment: (r.status || '').toUpperCase() === 'APPROVED' ? 'Verified' : 'Pending',
          status: r.status || 'PENDING'
        }));
        setApplications(mapped);
      } catch (e) {
        console.error(e);
      }
    };
    fetchApps();
    return () => { mounted = false; };
  }, []);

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

  

  const handleAssign = async (id) => {
    try {
      await fetch(`/api/applications/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'IN_REVIEW' }),
      });
    } catch (error) {
      console.error('Failed to mark application in review', error);
    } finally {
      router.push(`/staff/document-verification?appId=${id}`);
    }
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Pending Applications</h1>
          <p>Queue: {applications.length} Applications</p>
        </div>
        <button className={styles.exportBtn} onClick={async () => {
          try {
            const res = await fetch('/api/applications');
            if (!res.ok) throw new Error('Export failed');
            const json = await res.json();
            const rows = json.data || json || [];
            const csv = [Object.keys(rows[0] || {}).join(','), ...rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'applications_export.csv';
            a.click();
            URL.revokeObjectURL(url);
          } catch (e) {
            console.error(e);
            alert('Export failed');
          }
        }}>📥 Export Report</button>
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
          
              <th>Payment Status</th>
          
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((app, idx) => (
              <tr key={idx}>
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
                  <span className={app.payment === 'Verified' ? styles.paymentVerified : styles.paymentPending}>
                    {app.payment}
                  </span>
                </td>
                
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
