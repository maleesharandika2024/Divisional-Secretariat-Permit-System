'use client';

import { useState, useRef } from 'react';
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

  // Sum only completed payments for reported revenue
  const totalRevenue = payments.filter(p => p.status === 'Completed').reduce((sum, p) => {
    const normalized = String(p.amount || '').replace(/[,\s]/g, '').replace(/[^0-9.]/g, '');
    const amount = parseFloat(normalized) || 0;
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

  const [activePayment, setActivePayment] = useState(null);
  const [showOptions, setShowOptions] = useState(false);
  const [popupMethod, setPopupMethod] = useState('modal'); // 'modal' | 'newtab' | 'popup'
  const [showModal, setShowModal] = useState(false);
  const iframeRef = useRef(null);

  const openReceiptOptions = (payment) => {
    setActivePayment(payment);
    setShowOptions(true);
    setShowModal(false);
  };

  const closeOptions = () => {
    setShowOptions(false);
    setActivePayment(null);
  };

  const viewReceipt = async () => {
    if (!activePayment) return;
    const url = `/api/permits/download/${activePayment.id}`;
    if (popupMethod === 'newtab') {
      window.open(url, '_blank');
      closeOptions();
      return;
    }
    if (popupMethod === 'popup') {
      window.open(url, '_blank', 'width=900,height=700,toolbar=no,menubar=no,scrollbars=yes');
      closeOptions();
      return;
    }
    // modal
    setShowModal(true);
    setShowOptions(false);
    // set iframe src
    setTimeout(() => {
      if (iframeRef.current) iframeRef.current.src = url;
    }, 50);
  };

  const closeModal = () => {
    setShowModal(false);
    if (iframeRef.current) iframeRef.current.src = 'about:blank';
    setActivePayment(null);
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Payment </h1>
          <p>Manage and verify permit application fees</p>
        </div>
        <button className={styles.downloadBtn} onClick={async () => {
          try {
            const res = await fetch('/api/staff/payments');
            if (!res.ok) throw new Error('Download failed');
            const json = await res.json();
            const rows = json.payments || [];
            if (rows.length === 0) {
              alert('No payments to export');
              return;
            }
            const csv = [Object.keys(rows[0]).join(','), ...rows.map(r => Object.values(r).map(v => `"${String(v).replace(/"/g,'""')}"`).join(','))].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'payments_export.csv';
            a.click();
            URL.revokeObjectURL(url);
          } catch (e) {
            console.error(e);
            alert('Download failed');
          }
        }}>📥 Download Statement</button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Revenue (This Month)</div>
          <div className={styles.statValue}>Rs</div>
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
                  <button className={styles.receiptBtn} onClick={() => openReceiptOptions(payment)}>📄 Receipt</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Receipt options small panel */}
      {showOptions && activePayment && (
        <div className={styles.receiptOptions} role="dialog" aria-modal="true">
          <div className={styles.optionsHeader}>
            <strong>Receipt for {activePayment.id}</strong>
            <button className={styles.closeOptions} onClick={closeOptions}>✕</button>
          </div>
          <div className={styles.optionsBody}>
            <div className={styles.optionRow}>
              <label><input type="radio" name="popupMethod" value="modal" checked={popupMethod==='modal'} onChange={() => setPopupMethod('modal')} /> View in modal</label>
            </div>
            <div className={styles.optionRow}>
              <label><input type="radio" name="popupMethod" value="newtab" checked={popupMethod==='newtab'} onChange={() => setPopupMethod('newtab')} /> Open in new tab</label>
            </div>
            <div className={styles.optionRow}>
              <label><input type="radio" name="popupMethod" value="popup" checked={popupMethod==='popup'} onChange={() => setPopupMethod('popup')} /> Open in popup window</label>
            </div>
            <div className={styles.optionsActions}>
              <button className={styles.btnAction + ' ' + styles.btnView} onClick={viewReceipt}>View receipt</button>
              <button className={styles.btnAction} onClick={closeOptions}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal viewer */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <strong>Receipt - {activePayment?.id}</strong>
              <button className={styles.closeModalBtn} onClick={closeModal}>✕</button>
            </div>
            <div className={styles.modalBody}>
              <iframe ref={iframeRef} title="receipt" style={{width: '100%', height: '100%', border: 0}} src="about:blank"></iframe>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
