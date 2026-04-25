'use client';

import { useState } from 'react';
import styles from './payments.module.css';

export default function Payments(){
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const payments = [
    { id: 'APP-3201', applicant: 'R. Perera', nic: '12345678901V', amount: 'Rs. 2,500', method: 'Online Gateway', date: 'Apr 14, 2026', time: '10:45 AM', status: 'Completed', transId: 'TXN-2026-001' },
    { id: 'APP-3195', applicant: 'A. Fernando', nic: '98765432109V', amount: 'Rs. 5,000', method: 'Bank Transfer', date: 'Apr 13, 2026', time: '2:30 PM', status: 'Completed', transId: 'TXN-2026-002' },
    { id: 'APP-3187', applicant: 'K. Silva', nic: '55544433221V', amount: 'Rs. 10,000', method: 'Cheque', date: 'Apr 12, 2026', time: '9:15 AM', status: 'Verified', transId: 'TXN-2026-003' },
    { id: 'APP-3179', applicant: 'M. Gunasekera', nic: '11122233344V', amount: 'Rs. 7,500', method: 'Online Gateway', date: 'Apr 11, 2026', time: '4:00 PM', status: 'Pending', transId: 'TXN-2026-004' },
    { id: 'APP-3168', applicant: 'S. Nimal', nic: '77788899911V', amount: 'Rs. 3,200', method: 'Cash', date: 'Apr 10, 2026', time: '11:20 AM', status: 'Completed', transId: 'TXN-2026-005' },
  ];

  const filteredPayments = payments.filter(pay => {
    const matchesSearch = pay.applicant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.nic.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || pay.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = payments.reduce((sum, p) => {
    const amount = parseInt(p.amount.replace(/\D/g, ''));
    return sum + amount;
  }, 0);

  const completedCount = payments.filter(p => p.status === 'Completed').length;
  const pendingCount = payments.filter(p => p.status === 'Pending').length;

  const getStatusColor = (status) => {
    switch(status) {
      case 'Completed': return '#28a745';
      case 'Verified': return '#17a2b8';
      case 'Pending': return '#ffc107';
      case 'Failed': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getMethodColor = (method) => {
    switch(method) {
      case 'Online Gateway': return '#e3f2fd';
      case 'Bank Transfer': return '#f3e5f5';
      case 'Cheque': return '#fff3e0';
      case 'Cash': return '#e8f5e9';
      default: return '#f5f5f5';
    }
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Payment Processing</h1>
          <p>Manage and verify permit application fees</p>
        </div>
        <button className={styles.downloadBtn}>📥 Download Statement</button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Revenue (This Month)</div>
          <div className={styles.statValue}>Rs. {(totalRevenue / 100000).toFixed(2)}L</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Payments Completed</div>
          <div className={styles.statValue}>{completedCount}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Pending Verification</div>
          <div className={styles.statValue} style={{color: '#ffc107'}}>{pendingCount}</div>
        </div>
      </div>

      <div className={styles.filterContainer}>
        <input 
          type="text" 
          placeholder="Search by APP ID, Applicant, or NIC..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />
        <select 
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className={styles.filterSelect}
        >
          <option value="all">All Payments</option>
          <option value="Completed">Completed</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending</option>
          <option value="Failed">Failed</option>
        </select>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.paymentsTable}>
          <thead>
            <tr>
              <th>App ID</th>
              <th>Applicant</th>
              <th>Payment Method</th>
              <th>Amount</th>
              <th>Transaction ID</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((payment, idx) => (
              <tr key={idx}>
                <td><strong>{payment.id}</strong></td>
                <td>
                  <div className={styles.applicantInfo}>
                    <div className={styles.applicantName}>{payment.applicant}</div>
                    <div className={styles.applicantNic}>{payment.nic}</div>
                  </div>
                </td>
                <td>
                  <span 
                    className={styles.methodBadge}
                    style={{backgroundColor: getMethodColor(payment.method)}}
                  >
                    {payment.method}
                  </span>
                </td>
                <td className={styles.amount}>{payment.amount}</td>
                <td className={styles.transId}>{payment.transId}</td>
                <td>
                  <div className={styles.dateTime}>
                    <div>{payment.date}</div>
                    <div className={styles.time}>{payment.time}</div>
                  </div>
                </td>
                <td>
                  <span 
                    className={styles.statusBadge}
                    style={{backgroundColor: getStatusColor(payment.status), color: 'white'}}
                  >
                    {payment.status}
                  </span>
                </td>
                <td>
                  <button className={styles.receiptBtn}>📄 Receipt</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
