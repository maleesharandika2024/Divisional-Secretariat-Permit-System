'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  const [contact, setContact] = useState({
    email: 'info@secretariat.gov.lk',
    phone: '+94 (11) 234-5678',
  });

  useEffect(() => {
    let mounted = true;

    const loadSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        const json = await res.json();
        if (!mounted || !res.ok || !json.settings) return;

        setContact({
          email: json.settings.supportEmail || 'info@secretariat.gov.lk',
          phone: json.settings.phoneNumber || '+94 (11) 234-5678',
        });
      } catch {
        // Keep footer defaults if settings are unavailable.
      }
    };

    loadSettings();
    return () => {
      mounted = false;
    };
  }, []);

  const phoneHref = useMemo(
    () => `tel:${contact.phone.replace(/[^\d+]/g, '')}`,
    [contact.phone]
  );

  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        {/* Organization Info */}
        <div className={styles.footerSection}>
          <h3 className={styles.sectionTitle}>Divisional Secretariat</h3>
          <p className={styles.description}>Providing efficient permit management services</p>
          <p className={styles.contactInfo}>
            <strong>Email:</strong> <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </p>
          <p className={styles.contactInfo}>
            <strong>Phone:</strong> <a href={phoneHref}>{contact.phone}</a>
          </p>
        </div>

        {/* Quick Links */}
        <div className={styles.footerSection}>
          <h3 className={styles.sectionTitle}>Quick Links</h3>
          <ul className={styles.linkList}>
            <li><Link href="/" className={styles.link}>Home</Link></li>
            <li><Link href="/User/About" className={styles.link}>About Us</Link></li>
            <li><Link href="/User/Contact" className={styles.link}>Contact</Link></li>
            <li><Link href="/User/FAQ" className={styles.link}>FAQ</Link></li>
          </ul>
        </div>

        {/* Support */}
        <div className={styles.footerSection}>
          <h3 className={styles.sectionTitle}>Support</h3>
          <ul className={styles.linkList}>
            <li><Link href="/" className={styles.link}>Help Center</Link></li>
            <li><Link href="/" className={styles.link}>Documentation</Link></li>
            <li><Link href="/User/TermsOfService" className={styles.link}>Terms of Service</Link></li>
            <li><Link href="/User/PrivacyPolicy" className={styles.link}>Privacy Policy</Link></li>
          </ul>
        </div>

        {/* Hours */}
        <div className={styles.footerSection}>
          <h3 className={styles.sectionTitle}>Business Hours</h3>
          <p className={styles.hours}>Monday - Friday</p>
          <p className={styles.time}>8:30 AM - 4:30 PM</p>
          <p className={styles.hours}>Saturday & Sunday</p>
          <p className={styles.time}>Closed</p>
        </div>
      </div>

      <div className={styles.footerBottom}>
        <p className={styles.copyright}>
          © 2026 Divisional Secretariat Permit System. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
}
