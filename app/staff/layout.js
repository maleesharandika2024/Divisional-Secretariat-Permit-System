'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import StaffSidebar from '@/app/components/StaffSidebar';
import '../globals.css';

export default function StaffLayout({ children }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('user');
    if (!raw) return router.push('/login');
    try {
      const user = JSON.parse(raw);
      if (user && user.role === 'STAFF') setAuthorized(true);
      else router.push('/');
    } catch (e) {
      router.push('/login');
    }
  }, [router]);

  if (!authorized) return null;

  return (
    <div style={{ display: 'flex' }}>
      <StaffSidebar />
      <main style={{ marginLeft: 260, width: 'calc(100% - 260px)' }}>{children}</main>
    </div>
  );
}
