import styles from './adminLayout.module.css';

export default function AdminLayout({ children }) {
  return <div className={styles.adminScope}>{children}</div>;
}
