"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './docver.module.css';
import { fetchApplication } from '@/lib/api';

const parseDocuments = (documents) => {
  if (Array.isArray(documents)) return documents;
  if (typeof documents !== 'string') return [];

  try {
    const parsed = JSON.parse(documents);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function DocumentVerification(){
  const router = useRouter();
  const searchParams = useSearchParams();
  const appId = searchParams?.get('appId') || null;

  const [decision, setDecision] = useState('Approve');
  const [comments, setComments] = useState('');
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [applicationData, setApplicationData] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!appId) {
      setError('Select an application before verifying documents.');
      return;
    }
    let cancelled = false;
    setError(null);
    const load = async () => {
      try {
        const res = await fetchApplication(appId);
        const app = res && res.data ? res.data : null;
        if (cancelled) return;
        if (!app) {
          setError('Application not found');
          return;
        }
        const uploadedDocuments = parseDocuments(app.documents);
        setApplicationData({
          id: app.id,
          applicant: app.applicantName || app.userName || app.userId || app.user_id || 'Applicant',
          nic: app.applicantNic || app.nic || app.nicNumber || '',
          permitType: app.permitType || app.permit_type || app.permitName || '',
          location: app.location || '',
          reason: app.description || app.reason || '',
          submittedDate: app.createdAt || app.created_at || null,
          category: app.category || null,
        });
        setDocuments(uploadedDocuments);
        setChecklist([
          { item: 'Valid National Identity Card', completed: !!(app.applicantNic || app.nic) },
          { item: 'Property Ownership Document', completed: uploadedDocuments.length > 0 },
          { item: 'Detailed Location Map', completed: true },
          { item: 'Professional Assessment', completed: true },
          { item: 'Payment Receipt', completed: !!app.fee }
        ]);
      } catch (e) {
        console.error(e);
        if (!cancelled) setError('Failed to load application');
      }
    };
    load();
    return () => { cancelled = true; };
  }, [appId]);

  const handleApprove = async () => {
    if (!appId) {
      setError('Select an application before submitting a decision.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/staff/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: appId, action: 'approve', notes: comments }),
        credentials: 'include'
      });
      // try to parse body for better error messages
      let body = null;
      try { body = await res.json(); } catch { body = await res.text().catch(() => null); }
      if (!res.ok) {
        if (res.status === 401) {
          // staff not authenticated -> redirect to staff login
          router.push('/staff-login');
          return;
        }
        const msg = (body && (body.details || body.error || body.message)) ? (body.details || body.error || body.message) : `Request failed with status ${res.status}`;
        throw new Error(msg);
      }
      router.push('/staff/approved');
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || String(err));
      alert('Failed: ' + (err.message || String(err)));
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!appId) {
      setError('Select an application before submitting a decision.');
      return;
    }
    if (!comments.trim()) {
      alert('Please provide rejection comments');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/staff/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ applicationId: appId, action: 'reject', notes: comments }),
        credentials: 'include'
      });
      let body = null;
      try { body = await res.json(); } catch { body = await res.text().catch(() => null); }
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/staff-login');
          return;
        }
        const msg = (body && (body.details || body.error || body.message)) ? (body.details || body.error || body.message) : `Request failed with status ${res.status}`;
        throw new Error(msg);
      }
      router.push('/staff/pending');
    } catch (err) {
      console.error('Error:', err);
      setError(err.message || String(err));
      alert('Failed: ' + (err.message || String(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.headerArea}>
        <h1>Verify Application: <span className={styles.appId}>{appId}</span></h1>
        <p>
          Applicant: <strong>{applicationData ? applicationData.applicant : '—'}</strong>
          {' '}| NIC: <strong>{applicationData ? applicationData.nic || '—' : '—'}</strong>
        </p>
        {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
      </div>

      <div className={styles.verificationGrid}>
        <section className={styles.mainSection}>
          {/* Application Details */}
          <div className={styles.card}>
            <h3>📋 Application Details</h3>
            <div className={styles.detailsGrid}>
              <div className={styles.detailItem}>
                <label>Permit Type</label>
                <p>{applicationData ? applicationData.permitType || '—' : '—'}</p>
              </div>
              <div className={styles.detailItem}>
                <label>Category</label>
                <p>{applicationData ? applicationData.category || '—' : '—'}</p>
              </div>
              <div className={styles.detailItem}>
                <label>Location</label>
                <p>{applicationData ? applicationData.location || '—' : '—'}</p>
              </div>
              <div className={styles.detailItem}>
                <label>Submitted Date</label>
                <p>{applicationData && applicationData.submittedDate ? new Date(applicationData.submittedDate).toLocaleDateString() : '—'}</p>
              </div>
            </div>
            <div className={styles.reason}>
              <label>Reason for Request</label>
              <p>{applicationData ? applicationData.reason || '—' : '—'}</p>
            </div>
          </div>

          {/* Documents */}
          <div className={styles.card}>
            <h3>📄 Uploaded Documents</h3>
            <div className={styles.documentsList}>
              {documents.length > 0 ? documents.map((doc, idx) => (
                <div 
                  key={idx} 
                  className={`${styles.docItem} ${selectedDoc === idx ? styles.selected : ''}`}
                  onClick={() => setSelectedDoc(idx)}
                >
                  <div className={styles.docIcon}>📄</div>
                  <div className={styles.docInfo}>
                    <div className={styles.docName}>{doc.name || `Document ${idx + 1}`}</div>
                    <div className={styles.docMeta}>{doc.size || ''} {doc.uploadedDate ? `• ${doc.uploadedDate}` : ''}</div>
                  </div>
                  <div className={styles.docStatus}>
                    <span className={`${styles.statusBadge} ${styles[(doc.status || 'unknown').toLowerCase().replace(' ', '')]}`}>
                      {doc.status || 'Uploaded'}
                    </span>
                  </div>
                  <button className={styles.viewBtn}>View</button>
                </div>
              )) : <p>No documents uploaded</p>}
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
                onClick={() => decision === 'Approve' ? handleApprove() : handleReject()}
                disabled={loading || !appId}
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
