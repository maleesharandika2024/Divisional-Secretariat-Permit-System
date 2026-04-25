'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './approved.module.css';

export default function ApprovedPermits(){
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');

  const approvedApplications = [
    { id: 'APP-3187', date: 'Apr 5, 2026', applicant: 'K. Silva', nic: '55544433221V', category: 'Water Usage', approvalDate: 'Apr 12, 2026', permitNo: 'PRM-2026-001', amount: 'Rs. 5,000' },
    { id: 'APP-3155', date: 'Mar 28, 2026', applicant: 'H. Jayawardena', nic: '44455566677V', category: 'Tree Felling', approvalDate: 'Apr 1, 2026', permitNo: 'PRM-2026-002', amount: 'Rs. 2,500' },
    { id: 'APP-3142', date: 'Mar 20, 2026', applicant: 'V. De Silva', nic: '33366699911V', category: 'Land Development', approvalDate: 'Mar 28, 2026', permitNo: 'PRM-2026-003', amount: 'Rs. 10,000' },
    { id: 'APP-3125', date: 'Mar 10, 2026', applicant: 'W. Perera', nic: '22211144455V', category: 'Mining', approvalDate: 'Mar 18, 2026', permitNo: 'PRM-2026-004', amount: 'Rs. 25,000' },
    { id: 'APP-3108', date: 'Feb 28, 2026', applicant: 'C. Fernando', nic: '99988877766V', category: 'Industrial', approvalDate: 'Mar 10, 2026', permitNo: 'PRM-2026-005', amount: 'Rs. 15,000' },
  ];

  const filteredApps = approvedApplications.filter(app => 
    app.applicant.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Approved Permits</h1>
          <p>Total Approved: {approvedApplications.length}</p>
        </div>
        <button className={styles.exportBtn}>📥 Export Report</button>
      </div>

      <div className={styles.statsContainer}>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>Approved This Month</div>
          <div className={styles.statValue}>5</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>Total Revenue</div>
          <div className={styles.statValue}>Rs. 57,500</div>
        </div>
        <div className={styles.statItem}>
          <div className={styles.statLabel}>Avg Processing Time</div>
          <div className={styles.statValue}>7.4 days</div>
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
                <td>{app.approvalDate}</td>
                <td className={styles.amount}>{app.amount}</td>
                <td>
                  <button className={styles.viewBtn} onClick={() => router.push(`/application/${app.id}`)}>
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
