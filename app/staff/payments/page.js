'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import styles from './payments.module.css';

const makeSampleReceipt = (reference, method, amount) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="900" height="1100" viewBox="0 0 900 1100">
      <rect width="900" height="1100" fill="#f8fbff"/>
      <rect x="70" y="70" width="760" height="960" rx="18" fill="#fff" stroke="#cdddf4" stroke-width="3"/>
      <text x="450" y="150" text-anchor="middle" font-family="Arial" font-size="38" font-weight="700" fill="#0d47a1">PAYMENT RECEIPT</text>
      <text x="120" y="245" font-family="Arial" font-size="24" fill="#111827">Bank: Bank of Ceylon</text>
      <text x="120" y="305" font-family="Arial" font-size="24" fill="#111827">Account: Divisional Secretariat</text>
      <text x="120" y="365" font-family="Arial" font-size="24" fill="#111827">Reference: ${reference}</text>
      <text x="120" y="425" font-family="Arial" font-size="24" fill="#111827">Method: ${method}</text>
      <text x="120" y="485" font-family="Arial" font-size="24" fill="#111827">Amount: ${amount}</text>
      <rect x="120" y="570" width="660" height="220" rx="12" fill="#eef5ff" stroke="#9ec3ff"/>
      <text x="450" y="690" text-anchor="middle" font-family="Arial" font-size="32" font-weight="700" fill="#1457d9">Uploaded Receipt Image</text>
      <text x="450" y="885" text-anchor="middle" font-family="Arial" font-size="18" fill="#64748b">Payment slip / photo preview</text>
    </svg>
  `)}`;

export default function Payments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [activePayment, setActivePayment] = useState(null);
  const [receiptStatus, setReceiptStatus] = useState('Pending');
  const [payments, setPayments] = useState([
    { id: 'APP-3201', applicant: 'R. Perera', nic: '12345678901V', amount: 'Rs. 2,500', method: 'Online Transfer', date: 'Apr 14, 2026', time: '10:45 AM', status: 'Completed', transId: 'TXN-2026-001', receiptType: 'image' },
    { id: 'APP-3195', applicant: 'A. Fernando', nic: '98765432109V', amount: 'Rs. 5,000', method: 'Cash Deposit', date: 'Apr 13, 2026', time: '2:30 PM', status: 'Completed', transId: 'TXN-2026-002', receiptType: 'pdf' },
    { id: 'APP-3187', applicant: 'K. Silva', nic: '55544433221V', amount: 'Rs. 10,000', method: 'Cash Deposit', date: 'Apr 12, 2026', time: '9:15 AM', status: 'Verified', transId: 'TXN-2026-003', receiptType: 'image' },
    { id: 'APP-3179', applicant: 'M. Gunasekera', nic: '11122233344V', amount: 'Rs. 7,500', method: 'Online Transfer', date: 'Apr 11, 2026', time: '4:00 PM', status: 'Pending', transId: 'TXN-2026-004', receiptType: 'pdf' },
    { id: 'APP-3168', applicant: 'S. Nimal', nic: '77788899911V', amount: 'Rs. 3,200', method: 'Cash Deposit', date: 'Apr 10, 2026', time: '11:20 AM', status: 'Completed', transId: 'TXN-2026-005', receiptType: 'image' },
  ]);

  const enrichedPayments = useMemo(
    () =>
      payments.map((payment) => ({
        ...payment,
        receiptUrl:
          payment.receiptType === 'pdf'
            ? `/api/permits/download/${payment.id}`
            : makeSampleReceipt(payment.transId, payment.method, payment.amount),
      })),
    [payments]
  );

  const filteredPayments = enrichedPayments.filter((pay) => {
    const matchesSearch =
      pay.applicant.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pay.nic.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || pay.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = payments
    .filter((payment) => payment.status === 'Completed')
    .reduce((sum, payment) => {
      const normalized = String(payment.amount || '').replace(/[,\s]/g, '').replace(/[^0-9.]/g, '');
      return sum + (parseFloat(normalized) || 0);
    }, 0);

  const completedCount = payments.filter((payment) => payment.status === 'Completed').length;
  const pendingCount = payments.filter((payment) => payment.status === 'Pending').length;

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed':
        return '#28a745';
      case 'Verified':
        return '#17a2b8';
      case 'Pending':
        return '#ffc107';
      case 'Failed':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  const getMethodColor = (method) => {
    switch (method) {
      case 'Online Transfer':
        return '#e3f2fd';
      case 'Cash Deposit':
        return '#e8f5e9';
      default:
        return '#f5f5f5';
    }
  };

  const openReceiptModal = (payment) => {
    setActivePayment(payment);
    setReceiptStatus(payment.status || 'Pending');
  };

  const closeModal = () => {
    setActivePayment(null);
  };

  const saveReceiptStatus = () => {
    if (!activePayment) return;

    setPayments((current) =>
      current.map((payment) =>
        payment.id === activePayment.id ? { ...payment, status: receiptStatus } : payment
      )
    );
    setActivePayment((current) => (current ? { ...current, status: receiptStatus } : current));
    alert(`Receipt status updated to ${receiptStatus}.`);
  };

  const exportPayments = () => {
    const rows = filteredPayments.map((payment) => ({
      id: payment.id,
      applicant: payment.applicant,
      nic: payment.nic,
      amount: payment.amount,
      method: payment.method,
      date: payment.date,
      time: payment.time,
      status: payment.status,
      transId: payment.transId,
      receiptType: payment.receiptType,
    }));
    if (rows.length === 0) {
      alert('No payments to export');
      return;
    }
    const csv = [
      Object.keys(rows[0]).join(','),
      ...rows.map((row) => Object.values(row).map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'payments_export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Payment</h1>
          <p>Manage and verify permit application fees</p>
        </div>
        <button className={styles.downloadBtn} onClick={exportPayments}>Download Statement</button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Revenue (This Month)</div>
          <div className={styles.statValue}>Rs. {totalRevenue.toLocaleString()}.00</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Payments Completed</div>
          <div className={styles.statValue}>{completedCount}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Pending Verification</div>
          <div className={styles.statValue} style={{ color: '#ffc107' }}>{pendingCount}</div>
        </div>
      </div>

      <div className={styles.filterContainer}>
        <input
          type="text"
          placeholder="Search by APP ID, Applicant, or NIC..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className={styles.searchInput}
        />
        <select
          value={filterStatus}
          onChange={(event) => setFilterStatus(event.target.value)}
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
            {filteredPayments.map((payment) => (
              <tr key={payment.id}>
                <td><strong>{payment.id}</strong></td>
                <td>
                  <div className={styles.applicantInfo}>
                    <div className={styles.applicantName}>{payment.applicant}</div>
                    <div className={styles.applicantNic}>{payment.nic}</div>
                  </div>
                </td>
                <td>
                  <span className={styles.methodBadge} style={{ backgroundColor: getMethodColor(payment.method) }}>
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
                  <span className={styles.statusBadge} style={{ backgroundColor: getStatusColor(payment.status), color: 'white' }}>
                    {payment.status}
                  </span>
                </td>
                <td>
                  <button className={styles.receiptBtn} onClick={() => openReceiptModal(payment)}>Receipt</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {activePayment && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modalContent} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <strong>Receipt - {activePayment.id}</strong>
                <span>{activePayment.receiptType.toUpperCase()} preview</span>
              </div>
              <button className={styles.closeModalBtn} onClick={closeModal}>Close</button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.receiptPreview}>
                {activePayment.receiptType === 'image' ? (
                  <Image
                    src={activePayment.receiptUrl}
                    alt={`Receipt for ${activePayment.id}`}
                    width={900}
                    height={1100}
                    unoptimized
                  />
                ) : (
                  <iframe title={`Receipt for ${activePayment.id}`} src={activePayment.receiptUrl}></iframe>
                )}
              </div>

              <aside className={styles.receiptDetails}>
                <h3>Payment Details</h3>
                <dl>
                  <div><dt>Applicant</dt><dd>{activePayment.applicant}</dd></div>
                  <div><dt>NIC</dt><dd>{activePayment.nic}</dd></div>
                  <div><dt>Method</dt><dd>{activePayment.method}</dd></div>
                  <div><dt>Amount</dt><dd>{activePayment.amount}</dd></div>
                  <div><dt>Transaction ID</dt><dd>{activePayment.transId}</dd></div>
                  <div><dt>Date & Time</dt><dd>{activePayment.date} at {activePayment.time}</dd></div>
                </dl>

                <label className={styles.statusControl}>
                  Status
                  <select value={receiptStatus} onChange={(event) => setReceiptStatus(event.target.value)}>
                    <option>Pending</option>
                    <option>Verified</option>
                    <option>Completed</option>
                    <option>Failed</option>
                  </select>
                </label>

                <button className={styles.saveStatusBtn} onClick={saveReceiptStatus}>Save Status</button>
              </aside>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
