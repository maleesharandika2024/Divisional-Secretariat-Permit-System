'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FaAngleLeft, FaAngleRight } from 'react-icons/fa';
import styles from './pending.module.css';
import { formatApplicationId } from '@/lib/application-id';

const PENDING_PER_PAGE = 10;

export default function PendingPermits(){
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [applications, setApplications] = useState([]);

  useEffect(() => {
    let mounted = true;
    const fetchApps = async () => {
      try {
        const res = await fetch('/api/applications?status=PENDING');
        if (!res.ok) throw new Error('Failed to fetch applications');
        const json = await res.json();
        const rows = json.data || [];
        if (!mounted) return;
        const mapped = rows.map(r => ({
          id: r.id || r.id,
          displayId: formatApplicationId(r.id),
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
      app.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.displayId.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });
  const totalPages = Math.max(1, Math.ceil(filteredApps.length / PENDING_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * PENDING_PER_PAGE;
  const pageEnd = pageStart + PENDING_PER_PAGE;
  const paginatedApps = filteredApps.slice(pageStart, pageEnd);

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
      router.push(`/staff/document-verification?appId=${encodeURIComponent(id)}`);
    }
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Pending Applications</h1>
          <p>Queue: {applications.length} Applications</p>
        </div>
       
      </div>

      

      <div className={styles.filterSection}>
        <div className={styles.searchBox}>
          <input 
            type="text" 
            placeholder="Search by applicant name or ID..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.tabs}>
          <button 
            className={`${styles.tab} ${activeTab === 'all' ? styles.active : ''}`}
            onClick={() => {
              setActiveTab('all');
              setCurrentPage(1);
            }}
          >
            All ({applications.length})
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'awaiting' ? styles.active : ''}`}
            onClick={() => {
              setActiveTab('awaiting');
              setCurrentPage(1);
            }}
          >
            Awaiting Review ({awaitingCount})
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'verified' ? styles.active : ''}`}
            onClick={() => {
              setActiveTab('verified');
              setCurrentPage(1);
            }}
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
            {paginatedApps.map((app) => (
              <tr key={app.id}>
                <td className={styles.appId}><strong>{app.displayId}</strong></td>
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
        {filteredApps.length > 0 && (
          <div className={styles.paginationFooter}>
            <p>
              Showing {pageStart + 1} to {Math.min(pageEnd, filteredApps.length)} of {filteredApps.length} pending applications
            </p>
            <nav className={styles.pagination} aria-label="Pending applications pagination">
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
