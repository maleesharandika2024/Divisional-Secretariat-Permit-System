'use client';

import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
  FaBalanceScale,
  FaCheckCircle,
  FaClipboardList,
  FaEnvelope,
  FaExclamationTriangle,
  FaFileSignature,
  FaLock,
  FaMoneyCheckAlt,
  FaUserShield,
} from 'react-icons/fa';
import styles from './termsOfService.module.css';

const termsSections = [
  {
    title: 'Use of the Portal',
    icon: FaClipboardList,
    text: 'The Divisional Secretariat Permit System is provided for citizens and businesses to submit, track, and manage official permit requests online.',
    items: [
      'Use the portal only for accurate and lawful permit-related requests.',
      'Do not submit false, misleading, incomplete, or unauthorized information.',
      'Follow all instructions shown during registration, application submission, payment, and document upload.',
    ],
  },
  {
    title: 'Account Responsibilities',
    icon: FaUserShield,
    text: 'You are responsible for keeping your account details correct and protecting access to your login credentials.',
    items: [
      'Use your own email address, phone number, NIC number, and official identity information.',
      'Keep your password confidential and notify support if you suspect unauthorized access.',
      'Update or correct application information when requested by authorized staff.',
    ],
  },
  {
    title: 'Applications and Documents',
    icon: FaFileSignature,
    text: 'Permit decisions depend on the information and documents you submit, plus the review requirements of the relevant office.',
    items: [
      'Uploaded documents must be readable, valid, and relevant to the selected permit type.',
      'Submitting an application does not guarantee approval.',
      'The office may reject, delay, or request corrections when required information is missing or invalid.',
    ],
  },
  {
    title: 'Payments and Fees',
    icon: FaMoneyCheckAlt,
    text: 'Some permits may require payment before approval, issuance, or download of the final permit document.',
    items: [
      'Pay only through the official payment options provided by the system.',
      'Payment references may be stored for application tracking and audit purposes.',
      'Refunds, if applicable, are handled according to the relevant government office process.',
    ],
  },
  {
    title: 'Security and Availability',
    icon: FaLock,
    text: 'We aim to keep the system secure and available, but access may be interrupted for maintenance, technical issues, or administrative reasons.',
    items: [
      'Do not attempt to bypass security controls or access another user account.',
      'Do not upload harmful files, scripts, or content unrelated to your permit request.',
      'Service availability may change during updates, outages, or office maintenance windows.',
    ],
  },
  {
    title: 'Limitations',
    icon: FaExclamationTriangle,
    text: 'The portal supports digital service delivery, but final administrative decisions remain subject to official rules, verification, and office review.',
    items: [
      'The system does not replace legal requirements attached to each permit type.',
      'You may still need to provide additional documents or attend an office process when requested.',
      'The Divisional Secretariat may update these terms as digital services evolve.',
    ],
  },
];

const principles = [
  { label: 'Submit accurate details', icon: FaCheckCircle },
  { label: 'Use official documents', icon: FaFileSignature },
  { label: 'Protect account access', icon: FaLock },
  { label: 'Follow permit rules', icon: FaBalanceScale },
];

export default function TermsOfService() {
  return (
    <div className={styles.page}>
      <Navbar />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.badge}>
              <FaBalanceScale />
              User Agreement
            </span>
            <h1>Terms of Service</h1>
            <p>
              These terms explain the expected use of the Divisional Secretariat
              Permit System for accounts, applications, documents, payments, and support.
            </p>
          </div>
        </section>

        <section className={styles.summaryPanel}>
          <div>
            <h2>Using This Service</h2>
            <p>
              By using this portal, you agree to provide truthful information, protect
              your account, and follow the official requirements for each permit request.
            </p>
          </div>
          <span>Last updated: May 12, 2026</span>
        </section>

        <section className={styles.principlesGrid} aria-label="Service use principles">
          {principles.map((item) => {
            const Icon = item.icon;
            return (
              <article className={styles.principleCard} key={item.label}>
                <span><Icon /></span>
                <p>{item.label}</p>
              </article>
            );
          })}
        </section>

        <section className={styles.termsGrid}>
          {termsSections.map((section) => {
            const Icon = section.icon;
            return (
              <article className={styles.termsCard} key={section.title}>
                <div className={styles.cardHeader}>
                  <span><Icon /></span>
                  <h2>{section.title}</h2>
                </div>
                <p>{section.text}</p>
                <ul>
                  {section.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        <section className={styles.contactBox}>
          <span><FaEnvelope /></span>
          <div>
            <h2>Need clarification?</h2>
            <p>Contact support if you have questions about using the portal or your permit application responsibilities.</p>
          </div>
          <Link href="/User/Contact">Contact Support</Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
