'use client';

import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
  FaDatabase,
  FaEnvelope,
  FaEye,
  FaFileAlt,
  FaLock,
  FaShieldAlt,
  FaUserCheck,
  FaUserShield,
} from 'react-icons/fa';
import styles from './privacyPolicy.module.css';

const policySections = [
  {
    title: 'Information We Collect',
    icon: FaDatabase,
    text: 'We collect information needed to create your citizen account, process permit applications, verify documents, manage payments, and communicate application updates.',
    items: [
      'Personal details such as name, email, phone number, and NIC number.',
      'Permit application details, uploaded documents, and supporting information.',
      'Application status history, payment references, and system activity needed for service delivery.',
    ],
  },
  {
    title: 'How We Use Your Information',
    icon: FaFileAlt,
    text: 'Your information is used only for official permit management and support purposes within the Divisional Secretariat Permit System.',
    items: [
      'To review, approve, reject, or request updates for permit applications.',
      'To notify you about application progress, payments, and approved permits.',
      'To improve service reliability, security, and citizen support workflows.',
    ],
  },
  {
    title: 'Data Protection',
    icon: FaLock,
    text: 'We use access controls and secure account practices to help protect citizen records and permit information from unauthorized access.',
    items: [
      'Only authorized users and office staff can access relevant application data.',
      'Account access is protected through login credentials and authentication controls.',
      'Sensitive records should only be uploaded through the official portal.',
    ],
  },
  {
    title: 'Sharing of Information',
    icon: FaUserCheck,
    text: 'Information may be shared with relevant government officers or departments only when required to process, verify, or approve your permit request.',
    items: [
      'We do not sell citizen data.',
      'We share only the information needed for official review or legal compliance.',
      'Support messages may be reviewed by authorized staff to resolve your request.',
    ],
  },
];

const rights = [
  { label: 'View your submitted applications', icon: FaEye },
  { label: 'Keep your profile details accurate', icon: FaUserShield },
  { label: 'Contact support about your records', icon: FaEnvelope },
  { label: 'Use official portal access securely', icon: FaShieldAlt },
];

export default function PrivacyPolicy() {
  return (
    <div className={styles.page}>
      <Navbar />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.badge}>
              <FaShieldAlt />
              Privacy and Security
            </span>
            <h1>Privacy Policy</h1>
            <p>
              Learn how the Divisional Secretariat Permit System handles citizen
              information, application records, documents, and support requests.
            </p>
          </div>
        </section>

        <section className={styles.summaryPanel}>
          <div>
            <h2>Our Privacy Commitment</h2>
            <p>
              We collect and use information only to provide digital permit services,
              support official review, and keep citizens informed about application progress.
            </p>
          </div>
          <span>Last updated: May 12, 2026</span>
        </section>

        <section className={styles.rightsGrid} aria-label="Citizen privacy rights">
          {rights.map((item) => {
            const Icon = item.icon;
            return (
              <article className={styles.rightCard} key={item.label}>
                <span><Icon /></span>
                <p>{item.label}</p>
              </article>
            );
          })}
        </section>

        <section className={styles.policyGrid}>
          {policySections.map((section) => {
            const Icon = section.icon;
            return (
              <article className={styles.policyCard} key={section.title}>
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
            <h2>Questions about privacy?</h2>
            <p>Contact the support team if you need help with your account information or submitted application records.</p>
          </div>
          <Link href="/User/Contact">Contact Support</Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
