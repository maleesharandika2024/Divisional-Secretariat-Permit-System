"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './docver.module.css';
import { fetchApplication } from '@/lib/api';
import { formatApplicationId } from '@/lib/application-id';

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

const defaultProcessingStats = {
  processingTime: '3 days',
  documentsVerified: '4 / 4',
  applicationFee: 'Rs. 2,500',
};

const defaultPermitConditions = [
  'This permit is valid only for the approved holder, location, activity, and period.',
  'The permit holder must follow all Divisional Secretariat instructions and applicable laws.',
  'This permit must be presented for inspection when requested by an authorized officer.',
];

const parseCurrencyAmount = (value) => {
  const amount = Number(String(value || '').replace(/[^0-9.]/g, ''));
  return Number.isFinite(amount) ? amount : 0;
};

const parseApplicationResponses = (description) => {
  if (Array.isArray(description)) return description;
  if (typeof description !== 'string') return [];

  try {
    const parsed = JSON.parse(description);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getReasonDetails = (app) => {
  const responses = parseApplicationResponses(app.description);
  const textResponses = responses.filter((field) => field.type !== 'file' && String(field.value || '').trim());
  const reasonField = textResponses.find((field) => /reason|description|request|purpose/i.test(field.label || ''));
  const fallbackReason = app.reason || (!responses.length ? app.description : '') || '';

  return {
    reason: reasonField?.value || fallbackReason || '',
    submittedDetails: textResponses.filter((field) => field !== reasonField),
  };
};

const getDocumentName = (document, index) => {
  if (typeof document === 'string') return document || `Document ${index + 1}`;
  return document?.fileName || document?.filename || document?.name || document?.value || document?.label || `Document ${index + 1}`;
};

const isPreviewUrl = (value) => /^(data:|https?:|\/)/i.test(String(value || ''));

const getDocumentUrl = (document) => {
  if (!document || typeof document === 'string') return '';
  const possibleUrl = document.dataUrl || document.url || document.fileUrl || document.value || '';
  return isPreviewUrl(possibleUrl) ? possibleUrl : '';
};

const getDocumentKind = (document) => {
  const type = String(document?.fileType || document?.type || '').toLowerCase();
  const url = String(getDocumentUrl(document)).toLowerCase();
  if (type.includes('pdf') || url.includes('application/pdf') || url.endsWith('.pdf')) return 'pdf';
  return 'image';
};

export default function DocumentVerification(){
  const router = useRouter();
  const searchParams = useSearchParams();
  const appId = searchParams?.get('appId') || null;

  const [decision, setDecision] = useState('Approve');
  const [comments, setComments] = useState('');
  const [conditions, setConditions] = useState(defaultPermitConditions.join('\n'));
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [activeDocument, setActiveDocument] = useState(null);
  const [loading, setLoading] = useState(false);
  const [applicationData, setApplicationData] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [checklist, setChecklist] = useState([]);
  const [processingStats, setProcessingStats] = useState(defaultProcessingStats);
  const [statsDraft, setStatsDraft] = useState(defaultProcessingStats);
  const [isEditingStats, setIsEditingStats] = useState(false);
  const [statsSaving, setStatsSaving] = useState(false);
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
        const reasonDetails = getReasonDetails(app);
        setApplicationData({
          id: app.id,
          displayId: formatApplicationId(app.id),
          applicant: app.applicantName || app.userName || app.userId || app.user_id || 'Applicant',
          nic: app.applicantNic || app.nic || app.nicNumber || '',
          permitType: app.permitType || app.permit_type || app.permitName || '',
          location: app.location || '',
          reason: reasonDetails.reason,
          submittedDetails: reasonDetails.submittedDetails,
          submittedDate: app.createdAt || app.created_at || null,
          category: app.category || null,
          userId: app.userId || app.user_id || null,
        });
        setConditions(String(app.conditions || '').trim() || defaultPermitConditions.join('\n'));
        setDocuments(uploadedDocuments);
        const nextChecklist = [
          { item: 'Valid National Identity Card', completed: !!(app.applicantNic || app.nic) },
          { item: 'Property Ownership Document', completed: uploadedDocuments.length > 0 },
          { item: 'Detailed Location Map', completed: true },
          { item: 'Professional Assessment', completed: true },
          { item: 'Payment Receipt', completed: !!app.fee }
        ];
        const completedDocuments = nextChecklist.filter((item) => item.completed).length;
        const submittedDate = app.createdAt || app.created_at;
        const processingDays = submittedDate
          ? Math.max(1, Math.ceil((new Date() - new Date(submittedDate)) / (1000 * 60 * 60 * 24)))
          : 3;
        const calculatedStats = {
          processingTime: `${processingDays} ${processingDays === 1 ? 'day' : 'days'}`,
          documentsVerified: `${completedDocuments} / ${nextChecklist.length}`,
          applicationFee: `Rs. ${Number(app.fee || 2500).toLocaleString()}`,
        };
        const savedStats = app.processing_stats || app.processingStats || null;
        const nextStats = savedStats ? { ...calculatedStats, ...savedStats } : calculatedStats;
        setChecklist(nextChecklist);
        setProcessingStats(nextStats);
        setStatsDraft(nextStats);
      } catch (e) {
        console.error(e);
        if (!cancelled) setError('Failed to load application');
      }
    };
    load();
    return () => { cancelled = true; };
  }, [appId]);

  const handleStatsDraftChange = (field, value) => {
    setStatsDraft((current) => ({ ...current, [field]: value }));
  };

  const handleEditStats = () => {
    setStatsDraft(processingStats);
    setIsEditingStats(true);
  };

  const handleCancelStats = () => {
    setStatsDraft(processingStats);
    setIsEditingStats(false);
  };

  const handleSaveStats = async () => {
    const nextStats = {
      processingTime: statsDraft.processingTime.trim() || defaultProcessingStats.processingTime,
      documentsVerified: statsDraft.documentsVerified.trim() || defaultProcessingStats.documentsVerified,
      applicationFee: statsDraft.applicationFee.trim() || defaultProcessingStats.applicationFee,
    };
    const feeAmount = parseCurrencyAmount(nextStats.applicationFee);

    setStatsSaving(true);
    try {
      if (appId) {
        const applicationResponse = await fetch(`/api/applications/${appId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fee: feeAmount, processingStats: nextStats }),
        });
        const applicationJson = await applicationResponse.json().catch(() => ({}));
        if (!applicationResponse.ok) {
          throw new Error(applicationJson.error || applicationJson.details || 'Failed to update application fee');
        }

        const paymentResponse = await fetch(`/api/staff/payments?applicationId=${encodeURIComponent(appId)}`, {
          credentials: 'include',
        });
        const paymentJson = await paymentResponse.json().catch(() => ({}));
        if (!paymentResponse.ok) {
          throw new Error(paymentJson.error || paymentJson.details || 'Failed to load payment record');
        }

        const existingPayment = (paymentJson.payments || [])[0];
        if (existingPayment?.id) {
          const updatePaymentResponse = await fetch('/api/staff/payments', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ id: existingPayment.id, updates: { amount: feeAmount } }),
          });
          const updatePaymentJson = await updatePaymentResponse.json().catch(() => ({}));
          if (!updatePaymentResponse.ok) {
            throw new Error(updatePaymentJson.error || updatePaymentJson.details || 'Failed to update payment amount');
          }
        } else if (applicationData?.userId) {
          const createPaymentResponse = await fetch('/api/payments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              applicationId: appId,
              userId: applicationData.userId,
              amount: feeAmount,
              paymentMethod: 'Cash Deposit',
              transactionId: `PENDING-${String(appId).slice(0, 8)}`,
              status: 'Pending',
              paidAt: null,
            }),
          });
          const createPaymentJson = await createPaymentResponse.json().catch(() => ({}));
          if (!createPaymentResponse.ok) {
            throw new Error(createPaymentJson.error || createPaymentJson.details || 'Failed to create payment amount');
          }
        }

      }
      setProcessingStats(nextStats);
      setStatsDraft(nextStats);
      setIsEditingStats(false);
    } catch (saveError) {
      console.error('Failed to save processing stats', saveError);
      alert(saveError.message || 'Failed to save processing stats.');
    } finally {
      setStatsSaving(false);
    }
  };

  const handleViewDocument = (document, index) => {
    const url = getDocumentUrl(document);
    setActiveDocument({
      name: getDocumentName(document, index),
      url,
      kind: getDocumentKind(document),
      hasPreview: Boolean(url),
    });
  };

  const handleApprove = async () => {
    if (!appId) {
      setError('Select an application before submitting a decision.');
      return;
    }
    if (!conditions.trim()) {
      alert('Please add permit conditions before approval');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/staff/documents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: appId,
          action: 'approve',
          notes: comments,
          conditions,
        }),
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
        <h1>Verify Application: <span className={styles.appId}>{applicationData?.displayId || formatApplicationId(appId)}</span></h1>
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
              {applicationData?.submittedDetails?.length > 0 && (
                <dl className={styles.reasonDetails}>
                  {applicationData.submittedDetails.map((field, index) => (
                    <div key={`${field.label || 'field'}-${index}`}>
                      <dt>{field.label || `Detail ${index + 1}`}</dt>
                      <dd>{String(field.value || '—')}</dd>
                    </div>
                  ))}
                </dl>
              )}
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
                    <div className={styles.docName}>{getDocumentName(doc, idx)}</div>
                    <div className={styles.docMeta}>{doc.size || ''} {doc.uploadedDate ? `• ${doc.uploadedDate}` : ''}</div>
                  </div>
                  <div className={styles.docStatus}>
                    <span className={`${styles.statusBadge} ${styles[(doc.status || 'unknown').toLowerCase().replace(' ', '')]}`}>
                      {doc.status || 'Uploaded'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={styles.viewBtn}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleViewDocument(doc, idx);
                    }}
                  >
                    View
                  </button>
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
              <label>Permit Conditions</label>
              <textarea
                rows={6}
                placeholder="Enter each condition on a new line..."
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                className={`${styles.textarea} ${styles.conditionsTextarea}`}
                disabled={decision !== 'Approve'}
              />
              <p className={styles.fieldHint}>
                These conditions will appear on the citizen&apos;s My Permits page and downloaded permit.
              </p>
            </div>

            <div className={styles.formGroup}>
              <label>{decision === 'Approve' ? 'Review Comments' : 'Rejection Reason'}</label>
              <textarea 
                rows={5}
                placeholder={decision === 'Approve' ? 'Add internal approval remarks...' : 'Add the reason for rejection...'}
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
            {!isEditingStats && (
              <button type="button" className={styles.editStatsBtn} onClick={handleEditStats}>
                Edit
              </button>
            )}
            <div className={styles.statItem}>
              <span>Processing Time</span>
              {isEditingStats ? (
                <input
                  value={statsDraft.processingTime}
                  onChange={(event) => handleStatsDraftChange('processingTime', event.target.value)}
                />
              ) : (
                <strong>{processingStats.processingTime}</strong>
              )}
            </div>
            <div className={styles.statItem}>
              <span>Documents Verified</span>
              {isEditingStats ? (
                <input
                  value={statsDraft.documentsVerified}
                  onChange={(event) => handleStatsDraftChange('documentsVerified', event.target.value)}
                />
              ) : (
                <strong>{processingStats.documentsVerified}</strong>
              )}
            </div>
            <div className={styles.statItem}>
              <span>Application Fee</span>
              {isEditingStats ? (
                <input
                  value={statsDraft.applicationFee}
                  onChange={(event) => handleStatsDraftChange('applicationFee', event.target.value)}
                />
              ) : (
                <strong>{processingStats.applicationFee}</strong>
              )}
            </div>
            {isEditingStats && (
              <div className={styles.statsActions}>
                <button type="button" className={styles.saveStatsBtn} onClick={handleSaveStats} disabled={statsSaving}>
                  {statsSaving ? 'Saving...' : 'Save'}
                </button>
                <button type="button" className={styles.cancelStatsBtn} onClick={handleCancelStats} disabled={statsSaving}>
                  Cancel
                </button>
              </div>
            )}
          </div>
        </aside>
      </div>
      {activeDocument && (
        <div className={styles.documentModalOverlay} onClick={() => setActiveDocument(null)}>
          <div className={styles.documentModal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.documentModalHeader}>
              <div>
                <strong>{activeDocument.name}</strong>
                <span>Uploaded document preview</span>
              </div>
              <div className={styles.documentModalActions}>
                {activeDocument.hasPreview && (
                  <a href={activeDocument.url} target="_blank" rel="noreferrer">Open</a>
                )}
                <button type="button" onClick={() => setActiveDocument(null)}>Close</button>
              </div>
            </div>
            <div className={styles.documentViewer}>
              {!activeDocument.hasPreview ? (
                <div className={styles.documentUnavailable}>
                  <strong>Preview not available</strong>
                  <p>This record only saved the document name. New applications submitted after the latest update will save the actual uploaded file for preview.</p>
                </div>
              ) : activeDocument.kind === 'pdf' ? (
                <iframe title={activeDocument.name} src={activeDocument.url}></iframe>
              ) : (
                <Image
                  src={activeDocument.url}
                  alt={activeDocument.name}
                  width={900}
                  height={1100}
                  unoptimized
                />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
