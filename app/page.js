'use client';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import styles from './styles/home.module.css';
import Link from 'next/link';

export default function Home() {
  const permitTypes = [
    { id: 1, title: 'Tree Felling', description: 'Request permission for cutting down trees within your premises.' },
    { id: 2, title: 'Animal Transport', description: 'Obtain legal clearance for transporting livestock or domestic animals.' },
    { id: 3, title: 'Business Registration', description: 'Register a new business name under the Divisional Secretariat.' },
    { id: 4, title: 'Liquor Sales', description: 'Apply for or renew permits regarding the sale of liquor.' },
    { id: 5, title: 'Mining Permit', description: 'Permission for sand, soil, or mineral extraction activities.' },
    { id: 6, title: 'Gun Powder', description: 'Permission for storage and use of gun powder.' },
  ];

  const steps = ['Register / Login', 'Submit Application', 'Verification', 'Approval', 'Online Payment', 'Download Permit'];

  const features = [
    'Secure document upload and submission',
    'Real-time status tracking',
    'Integrated payment gateway',
    'Automated renewal reminders',
    'Smart permit generation with QR code',
    '24/7 access from any device',
  ];

  const stats = [
    { label: 'Applications Processed', value: '12K+' },
    { label: 'Average Approval Time', value: '2 Days' },
    { label: 'Digital Permits Issued', value: '8.5K+' },
  ];

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.heroBadge}>Fast. Secure. Transparent.</span>
            <h1>Secure your permit with a single online application.</h1>
            <p>
              Submit permit requests, track approvals, pay fees, and download official documents from one modern portal
              built for citizens and businesses.
            </p>
            <div className={styles.heroActions}>
              <Link href="/User/select-permit" className={`${styles.button} ${styles.primaryBtn}`}>
                Apply Now
              </Link>
              <Link href="/User/my-applications" className={`${styles.button} ${styles.secondaryBtn}`}>
                Track Status
              </Link>
            </div>
            <div className={styles.statGrid}>
              {stats.map((item) => (
                <div key={item.label} className={styles.statCard}>
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <span>Permit categories</span>
            <h2>Choose the permit you need</h2>
          </div>
          <div className={styles.cardGrid}>
            {permitTypes.map((permit) => (
              <div key={permit.id} className={styles.card}>
                <div className={styles.cardIcon}>{permit.id}</div>
                <h3>{permit.title}</h3>
                <p>{permit.description}</p>
                <Link href="/User/select-permit" className={styles.cardButton}>
                  Apply Now
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className={`${styles.section} ${styles.lightSection}`}>
          <div className={styles.sectionHeader}>
            <span>Why choose us</span>
            <h2>Built for a faster, clearer permit experience</h2>
          </div>
          <div className={styles.featureGrid}>
            {features.map((feature, index) => (
              <div key={index} className={styles.featureCard}>
                <p>{feature}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <span>How it works</span>
            <h2>Complete your application in six simple steps</h2>
          </div>
          <div className={styles.steps}>
            {steps.map((step, index) => (
              <div key={step} className={styles.step}>
                <span className={styles.stepNumber}>{index + 1}</span>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.ctaSection}>
          <div className={styles.ctaBox}>
            <h2>Start your permit request today</h2>
            <p>
              Register or login, choose your permit type, submit documents, and receive updates instantly.
              Our system keeps your application moving with clear steps and fast communication.
            </p>
            <Link href="/User/select-permit" className={`${styles.button} ${styles.ctaBtn}`}>
              Begin Application
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
