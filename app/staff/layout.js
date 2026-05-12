'use server';

import StaffSidebar from '@/app/components/StaffSidebar';
import StaffTopbar from '@/app/components/StaffTopbar';
import '../globals.css';
import styles from './staffLayout.module.css';
import { getStaffFromRequest } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function StaffLayout({ children }) {
  const reqLike = { headers: await headers() };
  const staff = await getStaffFromRequest(reqLike);
  if (!staff) redirect('/staff-login');

  return (
    <div className={styles.staffShell}>
      <StaffSidebar staff={staff} showProfile={false} />
      <main className={styles.staffContent}>
        <StaffTopbar staff={staff} />
        <div className={styles.staffPageContent}>{children}</div>
      </main>
    </div>
  );
}
