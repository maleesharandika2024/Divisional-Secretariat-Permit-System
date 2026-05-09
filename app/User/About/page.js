'use client';

import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import styles from './about.module.css';

export default function About() {
  return (
    <div>
      <Navbar />

      <section className={styles.contactHeader}>
        <h1>About Our Digital Transformation</h1>
        <p>Enhancing public service through transparency and technology.</p>
      </section>

      <div className={styles.container}>
        <div className={styles.contentCard}>
          <h2>Our Commitment</h2>
          <p>
            The Divisional Secretariat Permit System (DSPS) is a pioneering initiative designed to streamline the administrative processes involved in obtaining various government permits. By moving away from traditional paper-based methods, we aim to reduce processing times, eliminate physical queues, and provide citizens with a 24/7 accessible platform.
          </p>
          <p>
            Our system ensures transparency, security, and accessibility while maintaining the highest standards of government service delivery.
          </p>

          <div className={styles.missionGrid}>
            <div className={styles.missionBox}>
              <h3>Our Mission</h3>
              <p>To revolutionize permit application processes and deliver exceptional digital government services to citizens.</p>
            </div>
            <div className={styles.missionBox}>
              <h3>Our Vision</h3>
              <p>A transparent, efficient, and citizen-centric government that leverages technology for better service delivery.</p>
            </div>
          </div>
        </div>

        <div className={styles.contentCard} style={{ textAlign: 'center', background: '#e3f2fd' }}>
          <h2 style={{ border: 'none', padding: 0 }}>Need Assistance?</h2>
          <p>Our support team is available during office hours to help you with your digital applications.</p>
          <p><strong>Working Hours:</strong> Mon - Fri | 8:30 AM - 4:15 PM</p>
          <a href="/User/Contact" style={{ color: '#0d47a1', fontWeight: 'bold', textDecoration: 'none' }}>Contact Us</a>
        </div>
      </div>

      <Footer />
    </div>
  );
}