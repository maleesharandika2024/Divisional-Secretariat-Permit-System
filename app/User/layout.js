import styles from './userLayout.module.css';

export default function UserRouteLayout({ children }) {
  return <div className={styles.userScope}>{children}</div>;
}
