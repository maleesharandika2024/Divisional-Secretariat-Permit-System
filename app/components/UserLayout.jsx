import UserSidebar from "./UserSidebar";
import styles from "./UserLayout.module.css";

export default function UserLayout({ children }) {
  return (
    <>
      <UserSidebar />
      <div className={styles.content}>
        {children}
      </div>
    </>
  );
}
