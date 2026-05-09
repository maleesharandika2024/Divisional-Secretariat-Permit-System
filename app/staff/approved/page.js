"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './approved.module.css';

export default function ApprovedPermits(){
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [approvedApplications, setApprovedApplications] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchApproved = async () => {
      try {
        const res = await fetch('/api/applications?status=APPROVED');
        if (!res.ok) throw new Error('Failed to fetch approved applications');
        const json = await res.json();
        const rows = json.data || [];
        if (!mounted) return;
        const mapped = rows.map(r => ({
          id: r.id,
          date: r.createdAt || r.created_at || null,
          applicant: r.applicantName || r.fullName || r.name || 'Unknown',
          nic: r.applicantNic || r.nic || '',
          category: r.permit_type || r.permitType || '—',
          approvalDate: r.approved_at || r.approvedAt || null,
          permitNo: r.permit_no || r.permitNo || '—',
          amount: r.fee ? `Rs. ${r.fee}` : '—'
        }));
        setApprovedApplications(mapped);
      } catch (e) {
        console.error(e);
      }
    };
    fetchApproved();
    return () => { mounted = false; };
  }, []);

  const filteredApps = approvedApplications.filter(app => 
    app.applicant.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.permitNo || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Approved Permits</h1>
          <p>Total Approved: {approvedApplications.length}</p>
        </div>
      </div>

      <div className={styles.statsContainer}>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>Approved This Month</div>
          <div className={styles.statValue}>{approvedApplications.length}</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>Total Revenue</div>
          <div className={styles.statValue}>—</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>Avg Processing Time</div>
          <div className={styles.statValue}>—</div>
        </div>
      </div>

      <div className={styles.filterSection}>
        <input 
          type="text" 
          placeholder="Search by applicant name or permit ID..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.permitsTable}>
          <thead>
            <tr>
              <th>Permit ID</th>
              <th>Permit No.</th>
              <th>Applicant</th>
              <th>Category</th>
              <th>Approved Date</th>
              <th>Amount</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredApps.map((app, idx) => (
              <tr key={idx}>
                <td><strong>{app.id}</strong></td>
                <td className={styles.permitNo}>{app.permitNo}</td>
                <td>
                  <div className={styles.applicantInfo}>
                    <div className={styles.applicantName}>{app.applicant}</div>
                    <div className={styles.applicantNic}>{app.nic}</div>
                  </div>
                </td>
                <td>{app.category}</td>
                <td>{app.approvalDate ? new Date(app.approvalDate).toLocaleDateString() : '—'}</td>
                <td className={styles.amount}>{app.amount}</td>
                <td>
                  <button className={styles.viewBtn} onClick={() => window.open(`/api/permits/download/${app.id}?format=pdf`, '_blank')}>
                    View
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
