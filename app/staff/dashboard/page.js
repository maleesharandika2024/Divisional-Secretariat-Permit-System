'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  FaArrowRight,
  FaCheckCircle,
  FaClock,
  FaClipboardCheck,
  FaClipboardList,
  FaCreditCard,
  FaFileAlt,
  FaFolderOpen,
  FaHourglassHalf,
  FaMoneyBillWave,
  FaTimesCircle,
  FaUserCheck,
} from 'react-icons/fa';
import styles from './dashboard.module.css';
import { formatApplicationId } from '@/lib/application-id';

const fallbackStats = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

const quickActions = [
  { label: 'All Applications', path: '/staff/all-applications', icon: FaFolderOpen },
  { label: 'Pending Review', path: '/staff/pending', icon: FaHourglassHalf },
  { label: 'Verify Documents', path: '/staff/document-verification', icon: FaClipboardCheck },
  { label: 'Payments', path: '/staff/payments', icon: FaCreditCard },
];

const normalizeStatus = (status) => {
  const value = String(status || 'PENDING').toUpperCase();
  if (value === 'APPROVED') return 'Approved';
  if (value === 'REJECTED') return 'Rejected';
  if (value === 'IN_REVIEW' || value === 'IN REVIEW') return 'In Review';
  if (value === 'SUBMITTED') return 'Submitted';
  return 'Pending';
};

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getApplicantName = (app) =>
  app?.applicant ||
  app?.applicantName ||
  app?.applicant_name ||
  app?.fullName ||
  app?.name ||
  'Applicant';

const getPermitName = (app) =>
  app?.permitType ||
  app?.permit_type ||
  app?.permitName ||
  app?.permit_name ||
  'Permit Application';

export default function StaffDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState(fallbackStats);
  const [recentApplications, setRecentApplications] = useState([]);
  const [staffName, setStaffName] = useState('Officer');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const res = await fetch('/api/staff/dashboard', { credentials: 'include' });
        if (!res.ok) return;

        const data = await res.json();
        if (!mounted) return;

        if (data.staff?.name) setStaffName(data.staff.name);
        setStats({ ...fallbackStats, ...(data.stats || {}) });
        setRecentApplications(Array.isArray(data.recent) ? data.recent : []);
      } catch (error) {
        console.error('Failed to load staff dashboard', error);
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const statCards = useMemo(
    () => [
      { title: 'Total Applications', count: stats.total, icon: FaClipboardList, tone: 'blue', note: 'All submitted permits' },
      { title: 'Pending Review', count: stats.pending, icon: FaClock, tone: 'gold', note: 'Awaiting action' },
      { title: 'Approved Permits', count: stats.approved, icon: FaCheckCircle, tone: 'green', note: 'Ready for user' },
      { title: 'Rejected', count: stats.rejected, icon: FaTimesCircle, tone: 'red', note: 'Returned applications' },
    ],
    [stats]
  );

  const maxCount = Math.max(stats.total, stats.pending, stats.approved, stats.rejected, 1);
  const approvalRate = stats.total ? Math.round((stats.approved / stats.total) * 100) : 0;
  const todayFocus = [
    { label: 'Document Checks', value: stats.pending, icon: FaClipboardCheck, tone: 'blue' },
    { label: 'Payment Reviews', value: Math.max(Math.round(stats.pending / 2), 0), icon: FaMoneyBillWave, tone: 'green' },
    { label: 'Approved Today', value: stats.approved, icon: FaUserCheck, tone: 'gold' },
  ];

  return (
    <div className={styles.dashboard}>
      <section className={styles.hero}>
        <div>
          <h1>Staff Dashboard</h1>
          <p>Welcome, {staffName}. Review applications, verify documents, and manage payment workflows efficiently.</p>
        </div>
      </section>

      <section className={styles.statsGrid}>
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <article className={styles.statCard} key={stat.title}>
              <span className={`${styles.statIcon} ${styles[stat.tone]}`}>
                <Icon />
              </span>
              <div>
                <p>{stat.title}</p>
                <strong>{stat.count}</strong>
                <small>{stat.note}</small>
              </div>
            </article>
          );
        })}
      </section>

      <section className={styles.focusGrid}>
        {todayFocus.map((item) => {
          const Icon = item.icon;
          return (
            <article className={styles.focusCard} key={item.label}>
              <span className={styles[item.tone]}><Icon /></span>
              <div>
                <p>{item.label}</p>
                <strong>{item.value}</strong>
              </div>
            </article>
          );
        })}
      </section>

      <section className={styles.mainGrid}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <h2>Applications Overview</h2>
              <p>Current workload by status</p>
            </div>
            <strong>{approvalRate}% approved</strong>
          </div>
          <div className={styles.barList}>
            {[
              { label: 'Total', value: stats.total, tone: 'blue' },
              { label: 'Pending', value: stats.pending, tone: 'gold' },
              { label: 'Approved', value: stats.approved, tone: 'green' },
              { label: 'Rejected', value: stats.rejected, tone: 'red' },
            ].map((item) => (
              <div className={styles.barRow} key={item.label}>
                <span>{item.label}</span>
                <div>
                  <b className={styles[item.tone]} style={{ width: `${Math.round((item.value / maxCount) * 100)}%` }} />
                </div>
                <em>{item.value}</em>
              </div>
            ))}
          </div>
        </article>

        <aside className={styles.sidePanel}>
          <h2>Quick Actions</h2>
          <p className={styles.sideHint}>Jump directly into the most common staff tasks.</p>
          <div className={styles.quickActions}>
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <button type="button" key={item.label} onClick={() => router.push(item.path)}>
                  <Icon />
                  <span>{item.label}</span>
                  <FaArrowRight />
                </button>
              );
            })}
          </div>
        </aside>
      </section>

      <section className={styles.workflowGrid}>
        <article className={styles.workflowCard}>
          <span>01</span>
          <div>
            <h3>Document Verification</h3>
            <p>Check identity, uploaded documents, and application fields.</p>
          </div>
        </article>
        <article className={styles.workflowCard}>
          <span>02</span>
          <div>
            <h3>Payment Review</h3>
            <p>Confirm payment slip details and update payment status.</p>
          </div>
        </article>
        <article className={styles.workflowCard}>
          <span>03</span>
          <div>
            <h3>Permit Dispatch</h3>
            <p>Finalize approved applications and prepare permits for users.</p>
          </div>
        </article>
      </section>

      <section className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <h2>Recent Permit Applications</h2>
            <p>{loading ? 'Loading latest applications...' : `${recentApplications.length} latest records`}</p>
          </div>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.applicationsTable}>
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Applicant</th>
                <th>Permit Type</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {recentApplications.length === 0 ? (
                <tr>
                  <td colSpan="5" className={styles.emptyCell}>
                    <FaClipboardList />
                    <strong>No recent applications found.</strong>
                    <span>New submissions will appear here automatically.</span>
                  </td>
                </tr>
              ) : (
                recentApplications.map((app) => {
                  const status = normalizeStatus(app.status);
                  return (
                    <tr key={app.id}>
                      <td><span className={styles.fileIcon}><FaFileAlt /></span>{formatApplicationId(app.id)}</td>
                      <td>{getApplicantName(app)}</td>
                      <td>{getPermitName(app)}</td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles[`status${status.replace(' ', '')}`]}`}>
                          {status}
                        </span>
                      </td>
                      <td>{formatDate(app.createdAt || app.created_at || app.submitted)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
