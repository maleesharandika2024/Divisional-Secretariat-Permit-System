'use client';

import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import {
  FaCheckCircle,
  FaClock,
  FaCreditCard,
  FaFileAlt,
  FaHeadset,
  FaQuestionCircle,
  FaShieldAlt,
  FaUserPlus,
} from 'react-icons/fa';
import styles from './faq.module.css';

const faqGroups = [
  {
    title: 'Getting Started',
    icon: FaUserPlus,
    questions: [
      {
        question: 'Do I need an account to apply for a permit?',
        answer: 'Yes. Create a citizen account or sign in before starting an application so your requests, documents, and status updates stay linked to your profile.',
      },
      {
        question: 'What information is required during registration?',
        answer: 'You need your full name, email address, phone number, NIC number, and a secure password. Make sure the details match your official documents.',
      },
      {
        question: 'Can I apply for more than one permit?',
        answer: 'Yes. After signing in, you can submit multiple applications and track each request separately from your account dashboard.',
      },
    ],
  },
  {
    title: 'Applications',
    icon: FaFileAlt,
    questions: [
      {
        question: 'Which permit types are available online?',
        answer: 'The portal supports common permit requests such as tree felling, animal transport, business registration, liquor sales, mining permits, and gun powder related permits.',
      },
      {
        question: 'Can I edit an application after submitting it?',
        answer: 'If the office requests corrections, you may be asked to update details or upload additional documents. Otherwise, submitted applications are reviewed as received.',
      },
      {
        question: 'How do I know my application was submitted?',
        answer: 'After submission, your application appears in My Applications with its current status. You should also receive updates as the office processes the request.',
      },
    ],
  },
  {
    title: 'Payments and Approval',
    icon: FaCreditCard,
    questions: [
      {
        question: 'When do I need to make a payment?',
        answer: 'Payment is requested when the relevant permit process requires a fee and the application reaches the payment stage.',
      },
      {
        question: 'How long does approval take?',
        answer: 'Processing time depends on the permit type, document accuracy, and office review requirements. The portal helps you follow each step without visiting the office repeatedly.',
      },
      {
        question: 'Can I download the approved permit?',
        answer: 'Yes. Once approved and any required payment is completed, the permit can be downloaded from your application record.',
      },
    ],
  },
  {
    title: 'Account and Support',
    icon: FaHeadset,
    questions: [
      {
        question: 'What should I do if I forget my password?',
        answer: 'Use the Forgot password option on the login page and follow the reset instructions. Use the same email address registered with your account.',
      },
      {
        question: 'Are my uploaded documents secure?',
        answer: 'The system is designed to protect citizen account access and keep permit information available only to authorized users and office staff.',
      },
      {
        question: 'Who can I contact for help?',
        answer: 'Use the Contact page to send a support message, or reach the Divisional Secretariat during office hours for assistance with your application.',
      },
    ],
  },
];

const highlights = [
  { label: 'Create an account', icon: FaUserPlus },
  { label: 'Submit documents', icon: FaFileAlt },
  { label: 'Track review status', icon: FaClock },
  { label: 'Download approval', icon: FaCheckCircle },
];

export default function FAQ() {
  return (
    <div className={styles.page}>
      <Navbar />

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.badge}>
              <FaQuestionCircle />
              Help Center
            </span>
            <h1>Frequently Asked Questions</h1>
            <p>
              Find quick answers about citizen accounts, permit applications, payments,
              approval steps, and support for the Divisional Secretariat Permit System.
            </p>
          </div>
        </section>

        <section className={styles.quickSteps} aria-label="Permit process overview">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <article className={styles.stepCard} key={item.label}>
                <span><Icon /></span>
                <p>{item.label}</p>
              </article>
            );
          })}
        </section>

        <section className={styles.faqSection}>
          {faqGroups.map((group) => {
            const Icon = group.icon;
            return (
              <article className={styles.faqGroup} key={group.title}>
                <div className={styles.groupHeader}>
                  <span><Icon /></span>
                  <h2>{group.title}</h2>
                </div>

                <div className={styles.questionList}>
                  {group.questions.map((item) => (
                    <details className={styles.questionItem} key={item.question}>
                      <summary>{item.question}</summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              </article>
            );
          })}
        </section>

        <section className={styles.supportBox}>
          <span><FaShieldAlt /></span>
          <div>
            <h2>Still need help?</h2>
            <p>Send your question to the support team and include your application reference if you already submitted a request.</p>
          </div>
          <Link href="/User/Contact">Contact Support</Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
