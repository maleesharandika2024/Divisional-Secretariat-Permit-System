'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  FaAngleLeft,
  FaAngleRight,
  FaCheckCircle,
  FaClock,
  FaEye,
  FaFileAlt,
  FaHourglassHalf,
  FaSearch,
  FaTimesCircle,
} from 'react-icons/fa';
import styles from './allApplications.module.css';
import { formatApplicationId } from '@/lib/application-id';

const normalizeStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase();
  if (value === 'APPROVED') return 'Approved';
  if (value === 'REJECTED') return 'Rejected';
  if (value === 'IN_REVIEW' || value === 'IN REVIEW') return 'In Review';
  return 'Pending';
};

const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : 'N/A');
const APPLICATIONS_PER_PAGE = 10;

export default function AllApplicationsPage() {
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadApplications = async () => {
      try {
        const res = await fetch('/api/applications', { credentials: 'include' });
        if (!res.ok) throw new Error('Failed to fetch applications');
        const json = await res.json();
        const rows = json.data || [];

        if (!mounted) return;
        setApplications(
          rows.map((app) => ({
            id: app.id,
            displayId: formatApplicationId(app.id),
            applicant: app.applicantName || app.user_full_name || app.fullName || app.name || 'Unknown',
            nic: app.applicantNic || app.nic || app.user_nic || 'N/A',
            permitType: app.permit_type || app.permitType || app.permitName || 'Application',
            location: app.location || 'N/A',
            submittedDate: app.createdAt || app.created_at,
            status: normalizeStatus(app.status),
            payment: normalizeStatus(app.status) === 'Approved' ? 'Verified' : 'Pending',
          }))
        );
      } catch (error) {
        console.error('Failed to load all applications', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadApplications();
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((app) => app.status === 'Pending').length;
    const approved = applications.filter((app) => app.status === 'Approved').length;
    const rejected = applications.filter((app) => app.status === 'Rejected').length;
    return { total, pending, approved, rejected };
  }, [applications]);

  const statusOptions = [
    { label: 'All', icon: FaFileAlt },
    { label: 'Approved', icon: FaCheckCircle },
    { label: 'Pending', icon: FaClock },
    { label: 'In Review', icon: FaHourglassHalf },
    { label: 'Rejected', icon: FaTimesCircle },
  ];

  const filteredApplications = applications.filter((app) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      String(app.id || '').toLowerCase().includes(query) ||
      String(app.displayId || '').toLowerCase().includes(query) ||
      String(app.applicant || '').toLowerCase().includes(query) ||
      String(app.permitType || '').toLowerCase().includes(query) ||
      String(app.nic || '').toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const totalPages = Math.max(1, Math.ceil(filteredApplications.length / APPLICATIONS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * APPLICATIONS_PER_PAGE;
  const pageEnd = pageStart + APPLICATIONS_PER_PAGE;
  const paginatedApplications = filteredApplications.slice(pageStart, pageEnd);

  const getStatusClass = (status) => {
    if (status === 'Approved') return styles.statusApproved;
    if (status === 'Rejected') return styles.statusRejected;
    if (status === 'In Review') return styles.statusReview;
    return styles.statusPending;
  };

  const handleReview = async (applicationId) => {
    try {
      await fetch(`/api/applications/${encodeURIComponent(applicationId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'IN_REVIEW' }),
      });
    } catch (error) {
      console.error('Failed to mark application in review', error);
    } finally {
      router.push(`/staff/document-verification?appId=${encodeURIComponent(applicationId)}`);
    }
  };

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>All Applications</h1>
          <p>View, search, export, and route every submitted permit application.</p>
        </div>
      </header>

      <section className={styles.statsGrid}>
        <article className={styles.statCard}>
          <span><FaFileAlt /></span>
          <div>
            <p>Total Applications</p>
            <strong>{stats.total}</strong>
          </div>
        </article>
        <article className={styles.statCard}>
          <span><FaClock /></span>
          <div>
            <p>Pending</p>
            <strong>{stats.pending}</strong>
          </div>
        </article>
        <article className={styles.statCard}>
          <span><FaCheckCircle /></span>
          <div>
            <p>Approved</p>
            <strong>{stats.approved}</strong>
          </div>
        </article>
        <article className={styles.statCard}>
          <span><FaTimesCircle /></span>
          <div>
            <p>Rejected</p>
            <strong>{stats.rejected}</strong>
          </div>
        </article>
      </section>

      <section className={styles.filterPanel}>
        <div className={styles.searchBox}>
          <input
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by application ID, applicant, NIC, or permit type..."
          />
          <FaSearch />
        </div>

        <div className={styles.tabs}>
          {statusOptions.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.label}
                className={`${styles.tab} ${statusFilter === option.label ? styles.activeTab : ''}`}
                onClick={() => {
                  setStatusFilter(option.label);
                  setCurrentPage(1);
                }}
              >
                <Icon />
                {option.label}
              </button>
            );
          })}
        </div>

        <p className={styles.resultCount}>
          {loading ? 'Loading applications...' : `${filteredApplications.length} application(s) found`}
        </p>
      </section>

      <section className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Application ID</th>
              <th>Applicant</th>
              <th>Permit Type</th>
              <th>Location</th>
              <th>Submitted</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedApplications.map((app) => (
              <tr key={app.id}>
                <td className={styles.appId}>{app.displayId}</td>
                <td>
                  <div className={styles.applicantCell}>
                    <strong>{app.applicant}</strong>
                    <span>{app.nic}</span>
                  </div>
                </td>
                <td>{app.permitType}</td>
                <td>{app.location}</td>
                <td>{formatDate(app.submittedDate)}</td>
                <td>
                  <span className={`${styles.statusBadge} ${getStatusClass(app.status)}`}>
                    {app.status}
                  </span>
                </td>
                <td>
                  <span className={app.payment === 'Verified' ? styles.paymentVerified : styles.paymentPending}>
                    {app.payment}
                  </span>
                </td>
                <td>
                  {app.status === 'Approved' ? (
                    <span className={`${styles.statusBadge} ${styles.statusApproved}`}>
                      Approved
                    </span>
                  ) : (
                    <button
                      className={styles.viewBtn}
                      onClick={() => handleReview(app.id)}
                    >
                      <FaEye />
                      Review
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && filteredApplications.length === 0 && (
          <div className={styles.emptyState}>No applications found.</div>
        )}

        {filteredApplications.length > 0 && (
          <div className={styles.paginationFooter}>
            <p>
              Showing {pageStart + 1} to {Math.min(pageEnd, filteredApplications.length)} of {filteredApplications.length} applications
            </p>
            <nav className={styles.pagination} aria-label="All applications pagination">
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
      </section>
    </main>
  );
}
