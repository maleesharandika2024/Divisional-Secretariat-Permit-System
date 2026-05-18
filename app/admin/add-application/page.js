"use client";

import AdminSidebar from "@/app/components/AdminSidebar";
import AddApplication from "@/app/staff/add-application/page";
import styles from "./addApplicationAdmin.module.css";

export default function AdminAddApplicationPage() {
  return (
    <div className={styles.page}>
      <AdminSidebar active="add-application" />
      <main className={styles.content}>
        <AddApplication openApplicationOnPreviewSubmit={false} />
      </main>
    </div>
  );
}
