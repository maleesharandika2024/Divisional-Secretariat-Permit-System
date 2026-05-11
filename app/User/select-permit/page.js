 'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Link from 'next/link';
import styles from './select-permit.module.css';
import { fetchPermits } from '@/lib/api';
import {
  FaArrowRight,
  FaBriefcase,
  FaClipboardList,
  FaFileAlt,
  FaFlask,
  FaShieldAlt,
  FaTint,
  FaTruck,
} from 'react-icons/fa';

const getPermitVisual = (permit) => {
  const text = `${permit.title || ''} ${permit.category || ''}`.toLowerCase();
  if (text.includes('animal')) return { icon: FaTruck, tone: 'blue' };
  if (text.includes('business')) return { icon: FaBriefcase, tone: 'purple' };
  if (text.includes('gun')) return { icon: FaShieldAlt, tone: 'green' };
  if (text.includes('liquor')) return { icon: FaFlask, tone: 'gold' };
  if (text.includes('mining')) return { icon: FaTint, tone: 'brown' };
  if (text.includes('water')) return { icon: FaTint, tone: 'water' };
  return { icon: FaClipboardList, tone: 'cyan' };
};

export default function SelectPermit() {
  const router = useRouter();
  const [permits, setPermits] = useState([]);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role === 'STAFF') {
        router.push('/staff/add-application');
      }
    }
    const reloadPermits = async () => {
      try {
        const data = await fetchPermits();
        const rows = Array.isArray(data.permits) ? data.permits : [];
        setPermits(rows.map((permit) => ({
          id: permit.id,
          title: permit.name || permit.title,
          description: permit.description,
          category: permit.category,
          fields: Array.isArray(permit.required_documents) ? permit.required_documents.map((doc, index) => ({
            id: index + 1,
            label: doc.label || doc,
            type: doc.type || 'file',
            required: doc.required !== false,
          })) : [],
        })));
      } catch (err) { console.warn('Failed to reload permits', err); }
    };

    reloadPermits();

    const onStorage = () => reloadPermits();
    const onCustom = () => reloadPermits();
    const onPageShow = () => reloadPermits();
    const onFocus = () => reloadPermits();
    const onVisibilityChange = () => {
      if (!document.hidden) reloadPermits();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('permits-updated', onCustom);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('permits-updated', onCustom);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [router]);

  

  return (
    <div className={styles.page}>
      <Navbar hideMainLinks hideAccount />

      <section className={styles.pageHeader}>
        <div className={styles.headerIcon}>
          <FaFileAlt />
        </div>
        <h1>Type of Permits</h1>
        <p>Select the category of permit you wish to apply for today.</p>
      </section>

      <div className={styles.container}>
        <div className={styles.cardGrid}>
          {permits.map((permit) => {
            const visual = getPermitVisual(permit);
            const Icon = visual.icon;
            return (
            <div key={permit.id} className={`${styles.card} ${styles[visual.tone]}`}>
              <div className={styles.iconBox}>
                <Icon />
              </div>
              <h3>{permit.title}</h3>
              <p>{permit.description}</p>
              <div className={styles.actionRow}>
                <Link
                  href={`/application?permitId=${encodeURIComponent(permit.id)}`}
                  onClick={() => localStorage.setItem('selected_permit', JSON.stringify(permit))}
                >
                  <button className={styles.cardButton}>Select & Apply <FaArrowRight /></button>
                </Link>
              </div>
            </div>
          )})}
        </div>
      </div>

      

      <Footer />
    </div>
  );
}
