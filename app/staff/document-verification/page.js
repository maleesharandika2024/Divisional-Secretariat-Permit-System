'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './docver.module.css';

export default function DocumentVerification(){
  const router = useRouter();
  const searchParams = useSearchParams();
  const appId = searchParams?.get('appId') || 'APP-20452';

  const [decision, setDecision] = useState('Approve');
  const [comments, setComments] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [loading, setLoading] = useState(false);

  const applicationData = {
    id: appId,
    applicant: 'Aruna Shantha',
    nic: '19851234456V',
    permitType: 'Tree Felling (Domestic)',
    location: 'No 45, Temple Road, Colombo 07',
    reason: 'Tree is leaning dangerously towards the neighbor\'s roof.',
    submittedDate: 'Apr 8, 2026',
    category: 'Environmental',
  };

  const documents = [
    { name: 'ID Copy.pdf', size: '2.4 MB', uploadedDate: 'Apr 8, 2026', status: 'Verified' },
    { name: 'Property Deed.pdf', size: '1.8 MB', uploadedDate: 'Apr 8, 2026', status: 'Verified' },
    { name: 'Site Photos.zip', size: '15.2 MB', uploadedDate: 'Apr 8, 2026', status: 'Reviewed' },
    { name: 'Arborist Report.pdf', size: '3.1 MB', uploadedDate: 'Apr 9, 2026', status: 'Approved' },
  ];

  const checklist = [
    { item: 'Valid National Identity Card', completed: true },
    { item: 'Property Ownership Document', completed: true },
    { item: 'Detailed Location Map', completed: true },
    { item: 'Professional Assessment', completed: true },
    { item: 'Payment Receipt', completed: false },
  ];

  const handleApprove = async () => {
    setLoading(true);
    try {
      // API call would go here
      console.log('Application approved:', appId);
      setTimeout(() => {
        router.push('/staff/pending');
      }, 1000);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!comments.trim()) {
      alert('Please provide rejection comments');
      return;
    }
    setLoading(true);
    try {
      // API call would go here
      console.log('Application rejected:', appId, comments);
      setTimeout(() => {
        router.push('/staff/pending');
      }, 1000);
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.headerArea}>
        <h1>Verify Application: <span className={styles.appId}>{appId}</span></h1>
        <p>Applicant: <strong>{applicationData.applicant}</strong> | NIC: <strong>{applicationData.nic}</strong></p>
      </div>

      <div className={styles.verificationGrid}>
        <section className={styles.mainSection}>
          {/* Application Details */}
          <div className={styles.card}>
            <h3>📋 Application Details</h3>
            <div className={styles.detailsGrid}>
              <div className={styles.detailItem}>
                <label>Permit Type</label>
                <p>{applicationData.permitType}</p>
              </div>
              <div className={styles.detailItem}>
                <label>Category</label>
                <p>{applicationData.category}</p>
              </div>
              <div className={styles.detailItem}>
                <label>Location</label>
                <p>{applicationData.location}</p>
              </div>
              <div className={styles.detailItem}>
                <label>Submitted Date</label>
                <p>{applicationData.submittedDate}</p>
              </div>
            </div>
            <div className={styles.reason}>
              <label>Reason for Request</label>
              <p>{applicationData.reason}</p>
            </div>
          </div>

          {/* Documents */}
          <div className={styles.card}>
            <h3>📄 Uploaded Documents</h3>
            <div className={styles.documentsList}>
              {documents.map((doc, idx) => (
                <div 
                  key={idx} 
                  className={`${styles.docItem} ${selectedDoc === idx ? styles.selected : ''}`}
                  onClick={() => setSelectedDoc(idx)}
                >
                  <div className={styles.docIcon}>📄</div>
                  <div className={styles.docInfo}>
                    <div className={styles.docName}>{doc.name}</div>
                    <div className={styles.docMeta}>{doc.size} • {doc.uploadedDate}</div>
                  </div>
                  <div className={styles.docStatus}>
                    <span className={`${styles.statusBadge} ${styles[doc.status.toLowerCase().replace(' ', '')]}`}>
                      {doc.status}
                    </span>
                  </div>
                  <button className={styles.viewBtn}>View</button>
                </div>
              ))}
            </div>
          </div>

          {/* Verification Checklist */}
          <div className={styles.card}>
            <h3>✓ Verification Checklist</h3>
            <div className={styles.checklist}>
              {checklist.map((item, idx) => (
                <label key={idx} className={styles.checklistItem}>
                  <input type="checkbox" defaultChecked={item.completed} />
                  <span>{item.item}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        <aside className={styles.sidePanel}>
          {/* Review Decision */}
          <div className={styles.card}>
            <h3>⚖️ Review Decision</h3>
            
            <div className={styles.formGroup}>
              <label>Decision</label>
              <div className={styles.decisionButtons}>
                <button 
                  className={`${styles.decisionBtn} ${decision === 'Approve' ? styles.approved : ''}`}
                  onClick={() => setDecision('Approve')}
                >
                  ✓ Approve
                </button>
                <button 
                  className={`${styles.decisionBtn} ${decision === 'Reject' ? styles.rejected : ''}`}
                  onClick={() => setDecision('Reject')}
                >
                  ✕ Reject
                </button>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Comments & Notes</label>
              <textarea 
                rows={5}
                placeholder="Add your remarks, conditions, or reason for rejection..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className={styles.textarea}
              />
            </div>

            <div className={styles.actionButtons}>
              <button 
                className={styles.btnSubmit}
                onClick={handleApprove}
                disabled={loading}
              >
                {loading ? 'Processing...' : '✓ Submit Decision'}
              </button>
              <button 
                className={styles.btnCancel}
                onClick={() => router.back()}
              >
                ← Cancel
              </button>
            </div>

            <div className={styles.auditInfo}>
              <p>⚠️ This decision will be logged for audit purposes</p>
            </div>
          </div>

          {/* Quick Stats */}
          <div className={styles.card}>
            <h3>📊 Processing Stats</h3>
            <div className={styles.statItem}>
              <span>Processing Time</span>
              <strong>3 days</strong>
            </div>
            <div className={styles.statItem}>
              <span>Documents Verified</span>
              <strong>4 / 4</strong>
            </div>
            <div className={styles.statItem}>
              <span>Application Fee</span>
              <strong>Rs. 2,500</strong>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
