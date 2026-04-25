'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import Link from 'next/link';
import styles from './select-permit.module.css';

const permits = [
  { id: 1, title: 'Tree Felling', description: 'Request permission for cutting down trees within your premises.' },
  { id: 2, title: 'Animal Transport', description: 'Obtain legal clearance for transporting livestock or domestic animals.' },
  { id: 3, title: 'Business Registration', description: 'Register a new business name under the Divisional Secretariat.' },
  { id: 4, title: 'Liquor Sales', description: 'Apply for or renew permits regarding the sale of liquor.' },
  { id: 5, title: 'Mining Permit', description: 'Permission for sand, soil, or mineral extraction activities.' },
  { id: 6, title: 'Gun Powder', description: 'Permission for storage and use of gun powder.' },
];

export default function SelectPermit() {
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.role === 'STAFF') {
        router.push('/staff/add-application');
      }
    }
  }, [router]);

  return (
    <div>
      <Navbar />

      <section className={styles.pageHeader}>
        <h1>Type of Permits</h1>
        <p>Select the category of permit you wish to apply for today.</p>
      </section>

      <div className={styles.container}>
        <div className={styles.cardGrid}>
          {permits.map((permit) => (
            <div key={permit.id} className={styles.card}>
              <h3>{permit.title}</h3>
              <p>{permit.description}</p>
              <Link href="/application">
                <button className={styles.cardButton}>Select & Apply</button>
              </Link>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
