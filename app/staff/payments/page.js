'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  FaAngleLeft,
  FaAngleRight,
  FaCheckCircle,
  FaClock,
  FaExternalLinkAlt,
  FaFilePdf,
  FaImage,
  FaTimesCircle,
} from 'react-icons/fa';
import styles from './payments.module.css';

const PAYMENTS_PER_PAGE = 10;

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

const getReceiptKind = (payment) => {
  const type = String(payment.receipt_type || payment.receiptType || '').toLowerCase();
  const url = String(payment.receipt_url || payment.receiptUrl || payment.receipt || '').toLowerCase();

  if (type.includes('pdf') || url.includes('application/pdf') || url.endsWith('.pdf')) {
    return 'pdf';
  }
  return 'image';
};

export default function Payments() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [activePayment, setActivePayment] = useState(null);
  const [receiptStatus, setReceiptStatus] = useState('Pending');
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadPayments = async () => {
      setLoading(true);
      setError('');

      try {
        const res = await fetch('/api/staff/payments', { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch payments');
        const json = await res.json();
        if (!mounted) return;

        setPayments((json.payments || []).map((payment) => {
          const paidAt = payment.paid_at || payment.paidAt || payment.created_at || payment.createdAt;
          const paidDate = paidAt ? new Date(paidAt) : null;
          const amount = Number(payment.amount || 0);
          return {
            rawId: payment.id,
            id: payment.application_id || payment.applicationId || payment.id,
            applicant: payment.applicantName || 'Unknown',
            nic: payment.applicantNic || 'N/A',
            amount: `Rs. ${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            method: payment.payment_method || payment.paymentMethod || 'Cash Deposit',
            date: paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toLocaleDateString('en-LK', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A',
            time: paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toLocaleTimeString('en-LK', { hour: '2-digit', minute: '2-digit' }) : '',
            status: payment.status || 'Pending',
            transId: payment.transaction_id || payment.transactionId || payment.id,
            receiptType: getReceiptKind(payment),
            receiptUrl: payment.receipt_data || payment.receiptData || payment.receipt_url || payment.receiptUrl || payment.receipt || '',
          };
        }));
      } catch (loadError) {
        if (!mounted) return;
        console.error('Failed to load staff payments', loadError);
        setError('Payment records could not be loaded from the database.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadPayments();
    return () => {
      mounted = false;
    };
  }, []);

  const enrichedPayments = useMemo(
    () =>
      payments.map((payment) => ({
        ...payment,
        receiptUrl:
          payment.receiptUrl ||
          payment.receiptData ||
          (payment.receiptType === 'pdf'
            ? `/api/permits/download/${payment.id}`
            : makeSampleReceipt(payment.transId, payment.method, payment.amount)),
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
  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAYMENTS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * PAYMENTS_PER_PAGE;
  const pageEnd = pageStart + PAYMENTS_PER_PAGE;
  const paginatedPayments = filteredPayments.slice(pageStart, pageEnd);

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

  const saveReceiptStatus = async () => {
    if (!activePayment) return;

    try {
      const res = await fetch('/api/staff/payments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id: activePayment.rawId, updates: { status: receiptStatus } }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update status');

      setPayments((current) =>
        current.map((payment) =>
          payment.rawId === activePayment.rawId ? { ...payment, status: receiptStatus } : payment
        )
      );
      setActivePayment((current) => (current ? { ...current, status: receiptStatus } : current));
      alert(`Receipt status updated to ${receiptStatus}.`);
    } catch (saveError) {
      console.error('Failed to update receipt status', saveError);
      alert(saveError.message || 'Failed to update receipt status.');
    }
  };

  const setQuickStatus = (status) => {
    setReceiptStatus(status);
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Payment</h1>
          <p>{loading ? 'Loading payment records...' : 'Manage and verify permit application fees'}</p>
          {error && <p className={styles.errorText}>{error}</p>}
        </div>
      </div>

      <div className={styles.filterContainer}>
        <input
          type="text"
          placeholder="Search by application ID, applicant, or NIC..."
          value={searchTerm}
          onChange={(event) => {
            setSearchTerm(event.target.value);
            setCurrentPage(1);
          }}
          className={styles.searchInput}
        />
        <select
          value={filterStatus}
          onChange={(event) => {
            setFilterStatus(event.target.value);
            setCurrentPage(1);
          }}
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
              <th>Application ID</th>
              <th>Applicant</th>
              <th>Payment Method</th>
              <th>Amount</th>
              <th>Reference Number</th>
              <th>Date & Time</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPayments.map((payment) => (
              <tr key={payment.rawId || payment.id}>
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
                  <button className={styles.receiptBtn} onClick={() => openReceiptModal(payment)}>View Receipt</button>
                </td>
              </tr>
            ))}
            {!loading && filteredPayments.length === 0 && (
              <tr>
                <td colSpan={8} className={styles.emptyCell}>No payment records found.</td>
              </tr>
            )}
          </tbody>
        </table>
        {filteredPayments.length > 0 && (
          <div className={styles.paginationFooter}>
            <p>
              Showing {pageStart + 1} to {Math.min(pageEnd, filteredPayments.length)} of {filteredPayments.length} payments
            </p>
            <nav className={styles.pagination} aria-label="Payments pagination">
              <button type="button" onClick={() => setCurrentPage(1)} disabled={safeCurrentPage === 1}>
                <FaAngleLeft /><FaAngleLeft />
              </button>
              <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safeCurrentPage === 1}>
                <FaAngleLeft />
              </button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={safeCurrentPage === page ? styles.currentPage : ''}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={safeCurrentPage === totalPages}>
                <FaAngleRight />
              </button>
              <button type="button" onClick={() => setCurrentPage(totalPages)} disabled={safeCurrentPage === totalPages}>
                <FaAngleRight /><FaAngleRight />
              </button>
            </nav>
          </div>
        )}
      </div>

      {activePayment && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modalContent} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div>
                <strong>Receipt - {activePayment.id}</strong>
                <span>{activePayment.applicant} | {activePayment.transId}</span>
              </div>
              <div className={styles.modalHeaderActions}>
                <span className={styles.receiptTypeBadge}>
                  {activePayment.receiptType === 'image' ? <FaImage /> : <FaFilePdf />}
                  {activePayment.receiptType.toUpperCase()}
                </span>
                {activePayment.receiptUrl && (
                  <a className={styles.openReceiptLink} href={activePayment.receiptUrl} target="_blank" rel="noreferrer">
                    <FaExternalLinkAlt />
                    Open
                  </a>
                )}
                <button className={styles.closeModalBtn} onClick={closeModal}>Close</button>
              </div>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.receiptPreview}>
                {!activePayment.receiptUrl ? (
                  <p className={styles.emptyReceipt}>No receipt file was uploaded for this payment.</p>
                ) : activePayment.receiptType === 'image' ? (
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
                <div className={styles.receiptDetailsHeader}>
                  <h3>Payment Details</h3>
                  <span className={styles.statusBadge} style={{ backgroundColor: getStatusColor(receiptStatus), color: 'white' }}>
                    {receiptStatus}
                  </span>
                </div>
                <dl>
                  <div><dt>Applicant</dt><dd>{activePayment.applicant}</dd></div>
                  <div><dt>NIC</dt><dd>{activePayment.nic}</dd></div>
                  <div><dt>Method</dt><dd>{activePayment.method}</dd></div>
                  <div><dt>Amount</dt><dd>{activePayment.amount}</dd></div>
                  <div><dt>Reference Number</dt><dd>{activePayment.transId}</dd></div>
                  <div><dt>Date & Time</dt><dd>{activePayment.date} at {activePayment.time}</dd></div>
                </dl>

                <label className={styles.statusControl}>
                  Receipt Status
                  <select value={receiptStatus} onChange={(event) => setReceiptStatus(event.target.value)}>
                    <option>Pending</option>
                    <option>Verified</option>
                    <option>Completed</option>
                    <option>Failed</option>
                  </select>
                </label>

                <div className={styles.quickStatusGrid} aria-label="Quick receipt status actions">
                  <button type="button" onClick={() => setQuickStatus('Verified')}>
                    <FaCheckCircle />
                    Verified
                  </button>
                  <button type="button" onClick={() => setQuickStatus('Pending')}>
                    <FaClock />
                    Pending
                  </button>
                  <button type="button" onClick={() => setQuickStatus('Failed')}>
                    <FaTimesCircle />
                    Failed
                  </button>
                </div>

                <button className={styles.saveStatusBtn} onClick={saveReceiptStatus}>Save Status</button>
              </aside>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
