"use client";

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import styles from './styles/home.module.css';
import Link from 'next/link';
import { jsPDF } from 'jspdf';

export default function Home() {
  const permitTypes = [
    {
      id: 1,
      title: 'Tree Felling',
      description: 'Request permission for cutting down trees within your premises.',
      details: [
        'Used when a citizen or business needs approval to cut, remove, or trim regulated trees.',
        'Required documents include NIC copy, proof of land ownership, location details, and supporting photographs.',
        'Applications are reviewed by the Divisional Secretariat before approval or rejection.',
      ],
    },
    {
      id: 2,
      title: 'Animal Transport',
      description: 'Obtain legal clearance for transporting livestock or domestic animals.',
      details: [
        'Used for legal movement of livestock or domestic animals between locations.',
        'Required documents include applicant identification, animal ownership details, destination information, and veterinary clearance where required.',
        'Approval confirms that the transport request has been reviewed by the relevant authority.',
      ],
    },
    {
      id: 3,
      title: 'Business Registration',
      description: 'Register a new business name under the Divisional Secretariat.',
      details: [
        'Used to register a business name or obtain related local administrative clearance.',
        'Required documents include NIC copy, business address details, business nature, and ownership or lease documents.',
        'The approved permit can be used as an official registration reference.',
      ],
    },
    {
      id: 4,
      title: 'Liquor Sales',
      description: 'Apply for or renew permits regarding the sale of liquor.',
      details: [
        'Used for new applications or renewals related to liquor sales permissions.',
        'Required documents include applicant identification, business registration details, premises information, and required authority clearances.',
        'Applications may require additional inspection before approval.',
      ],
    },
    {
      id: 5,
      title: 'Mining Permit',
      description: 'Permission for sand, soil, or mineral extraction activities.',
      details: [
        'Used for requesting approval for sand, soil, or mineral extraction activities.',
        'Required documents include NIC copy, land or location details, environmental or technical clearances, and extraction purpose.',
        'The request is reviewed for eligibility, location suitability, and compliance requirements.',
      ],
    },
    {
      id: 6,
      title: 'Gun Powder',
      description: 'Permission for storage and use of gun powder.',
      details: [
        'Used for regulated storage, transport, or use of gun powder for approved activities.',
        'Required documents include applicant identification, purpose of use, storage details, and safety or police clearances where required.',
        'Approval is subject to strict safety and administrative verification.',
      ],
    },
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

  const openPermitDetailsPdf = (permit) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const blue = '#0b49b5';
    const dark = '#10172f';
    const margin = 44;
    const permitNo = `DS/${String(permit.title).slice(0, 2).toUpperCase()}/${new Date().getFullYear()}/${String(permit.id).padStart(4, '0')}`;

    doc.setDrawColor(11, 73, 181);
    doc.setLineWidth(2);
    doc.roundedRect(2, 2, pageWidth - 4, pageHeight - 4, 6, 6);

    doc.setTextColor(blue);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.text('DIVISIONAL SECRETARIAT', pageWidth / 2, 88, { align: 'center' });

    doc.setTextColor(dark);
    doc.setFontSize(16);
    doc.text(`License Details - ${permit.title}`, pageWidth / 2, 120, { align: 'center' });

    doc.setDrawColor(11, 73, 181);
    doc.setLineWidth(2);
    doc.line(margin, 150, pageWidth - margin, 150);

    doc.setFillColor(248, 251, 255);
    doc.setDrawColor(217, 226, 239);
    doc.roundedRect(margin, 180, pageWidth - margin * 2, 138, 8, 8, 'FD');

    const rows = [
      ['License / Permit Number', permitNo],
      ['License Type', permit.title],
      ['Description', permit.description],
    ];

    let y = 212;
    rows.forEach(([label, value]) => {
      doc.setTextColor(blue);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(label, margin + 20, y);
      doc.setTextColor(dark);
      doc.setFont('helvetica', label.includes('Number') ? 'bold' : 'normal');
      doc.setFontSize(label.includes('Number') ? 14 : 11);
      doc.text(doc.splitTextToSize(String(value), pageWidth - 260), margin + 190, y);
      y += label === 'Description' ? 44 : 34;
    });

    doc.setTextColor(blue);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.text('Further Details', margin, 360);

    doc.setTextColor(dark);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    y = 388;
    permit.details.forEach((detail, index) => {
      const lines = doc.splitTextToSize(`${index + 1}. ${detail}`, pageWidth - margin * 2);
      doc.text(lines, margin, y);
      y += lines.length * 15 + 12;
    });

    doc.setFillColor(247, 251, 255);
    doc.setDrawColor(172, 205, 248);
    doc.roundedRect(margin, y + 14, pageWidth - margin * 2, 92, 8, 8, 'FD');
    doc.setTextColor(blue);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text('How to Apply', margin + 18, y + 42);
    doc.setTextColor(dark);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const applyText = 'Register or log in to the online portal, select the relevant permit, complete the application form, upload the required documents, and submit for verification.';
    doc.text(doc.splitTextToSize(applyText, pageWidth - margin * 2 - 36), margin + 18, y + 62);

    doc.setTextColor('#516079');
    doc.setFontSize(10);
    doc.text('Generated from the Divisional Secretariat Permit System home page.', pageWidth / 2, pageHeight - 58, { align: 'center' });
    doc.setFillColor(11, 73, 181);
    doc.triangle(0, pageHeight - 34, 0, pageHeight, pageWidth, pageHeight, 'F');

    const pdfUrl = doc.output('bloburl');
    window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  };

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
              <Link href="/User/register" className={`${styles.button} ${styles.primaryBtn}`}>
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
                <button
                  type="button"
                  className={styles.cardButton}
                  onClick={() => openPermitDetailsPdf(permit)}
                >
                  Details
                </button>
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
            <Link href="/User/register" className={`${styles.button} ${styles.ctaBtn}`}>
              Begin Application
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
