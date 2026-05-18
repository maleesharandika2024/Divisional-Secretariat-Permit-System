"use client";

import { useState, useEffect } from 'react';
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import styles from './approved.module.css';
import { formatApplicationId } from '@/lib/application-id';

const APPROVED_PER_PAGE = 10;

export default function ApprovedPermits(){
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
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
          displayId: formatApplicationId(r.id),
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
    (app.displayId || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (app.permitNo || '').toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredApps.length / APPROVED_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * APPROVED_PER_PAGE;
  const pageEnd = pageStart + APPROVED_PER_PAGE;
  const paginatedApps = filteredApps.slice(pageStart, pageEnd);

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Approved Permits</h1>
          <p>Total Approved: {approvedApplications.length}</p>
        </div>
      </div>

      <div className={styles.filterSection}>
        <input 
          type="text" 
          placeholder="Search by applicant name or permit ID..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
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
            {paginatedApps.map((app) => (
              <tr key={app.id}>
                <td><strong>{app.displayId}</strong></td>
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
        {filteredApps.length > 0 && (
          <div className={styles.paginationFooter}>
            <p>
              Showing {pageStart + 1} to {Math.min(pageEnd, filteredApps.length)} of {filteredApps.length} approved permits
            </p>
            <nav className={styles.pagination} aria-label="Approved permits pagination">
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
    </main>
  );
}

