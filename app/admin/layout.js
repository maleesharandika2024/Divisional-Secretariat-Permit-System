import styles from './adminLayout.module.css';
import AdminTopbar from '@/app/components/AdminTopbar';

export default function AdminLayout({ children }) {
  return (
    <div className={styles.adminScope}>
      <div className={styles.adminTopbarWrap}>
        <AdminTopbar />
      </div>
      {children}
    </div>
  );
}
