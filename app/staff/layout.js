'use server';

import StaffSidebar from '@/app/components/StaffSidebar';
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
      <StaffSidebar />
      <main className={styles.staffContent}>{children}</main>
    </div>
  );
}
