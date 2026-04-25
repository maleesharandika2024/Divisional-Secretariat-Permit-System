'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from './StaffSidebar.module.css';

export default function StaffSidebar({ active = 'dashboard' }) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/');
  };

  return (
    <aside className={styles.sidebar}>
      <h2>Staff Portal</h2>
      <ul>
        <li className={active === 'manage' ? styles.active : ''}><Link href="/staff/add-application">Manage Permits</Link></li>
        <li className={active === 'approved' ? styles.active : ''}><Link href="/staff/approved">Approved Permits</Link></li>
        <li className={active === 'reports' ? styles.active : ''}><Link href="/staff/report">Reports</Link></li>
        <li className={active === 'pending' ? styles.active : ''}><Link href="/staff/pending">Pending Application</Link></li>
        <li className={active === 'docs' ? styles.active : ''}><Link href="/staff/document-verification">Document Verification</Link></li>
        <li className={active === 'inspection' ? styles.active : ''}><Link href="/staff/field-inspection">Field Inspection</Link></li>
        <li className={active === 'payments' ? styles.active : ''}><Link href="/staff/payments">Payment</Link></li>
        <li style={{ marginTop: '30px' }}>
          <button type="button" className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </li>
      </ul>
    </aside>
  );
}
