'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './inspection.module.css';

export default function FieldInspection(){
  const router = useRouter();
  const [inspections, setInspections] = useState([
    { id: 'APP-3201', applicant: 'R. Perera', location: 'Kandy', status: 'Scheduled', date: 'Apr 18, 2026', notes: 'Site assessment pending' },
    { id: 'APP-3187', applicant: 'K. Silva', location: 'Colombo 7', status: 'Completed', date: 'Apr 10, 2026', notes: 'Site approved for permit' },
    { id: 'APP-3165', applicant: 'M. Hewage', location: 'Galle', status: 'In Progress', date: 'Apr 15, 2026', notes: 'Field visit ongoing' },
    { id: 'APP-3142', applicant: 'V. Fernando', location: 'Matara', status: 'Scheduled', date: 'Apr 20, 2026', notes: 'Waiting for applicant' },
    { id: 'APP-3125', applicant: 'J. Dissanayake', location: 'Badulla', status: 'Reschedule', date: 'Apr 16, 2026', notes: 'Weather conditions unfavorable' },
  ]);

  const [activeTab, setActiveTab] = useState('scheduled');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    notes: '',
    photos: [],
    recommendation: 'Proceed',
    priority: 'Normal',
  });

  const filteredInspections = inspections.filter(insp => {
    if (activeTab === 'scheduled') return insp.status === 'Scheduled';
    if (activeTab === 'progress') return insp.status === 'In Progress';
    if (activeTab === 'completed') return insp.status === 'Completed';
    return true;
  });

  const getStatusColor = (status) => {
    switch(status) {
      case 'Scheduled': return '#ffc107';
      case 'In Progress': return '#17a2b8';
      case 'Completed': return '#28a745';
      case 'Reschedule': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const handleStartInspection = (inspection) => {
    setShowForm(true);
    setFormData({
      inspectionId: inspection.id,
      applicant: inspection.applicant,
      location: inspection.location,
      notes: '',
      photos: [],
      recommendation: 'Proceed',
      priority: 'Normal',
    });
  };

  const handleSubmitReport = () => {
    // API call would go here
    console.log('Report submitted:', formData);
    setShowForm(false);
    setFormData({ notes: '', photos: [], recommendation: 'Proceed', priority: 'Normal' });
  };

  return (
    <main className={styles.mainContent}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Field Inspections</h1>
          <p>Manage and track on-site permit verifications</p>
        </div>
        <button className={styles.scheduleBtn}>+ Schedule Inspection</button>
      </div>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Scheduled This Week</div>
          <div className={styles.statValue}>{inspections.filter(i => i.status === 'Scheduled').length}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>In Progress</div>
          <div className={styles.statValue}>{inspections.filter(i => i.status === 'In Progress').length}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Completed This Month</div>
          <div className={styles.statValue}>{inspections.filter(i => i.status === 'Completed').length}</div>
        </div>
      </div>

      {showForm ? (
        <div className={styles.formSection}>
          <div className={styles.formHeader}>
            <h2>Field Inspection Report</h2>
            <button className={styles.closeBtn} onClick={() => setShowForm(false)}>✕</button>
          </div>

          <div className={styles.inspectionForm}>
            <div className={styles.formGrid}>
              <div className={styles.infoBlock}>
                <h4>Site Information</h4>
                <div className={styles.infoRow}>
                  <span>Application ID:</span>
                  <strong>{formData.inspectionId}</strong>
                </div>
                <div className={styles.infoRow}>
                  <span>Applicant:</span>
                  <strong>{formData.applicant}</strong>
                </div>
                <div className={styles.infoRow}>
                  <span>Location:</span>
                  <strong>{formData.location}</strong>
                </div>
              </div>

              <div className={styles.infoBlock}>
                <h4>Inspection Details</h4>
                <div className={styles.formGroup}>
                  <label>Inspector Notes *</label>
                  <textarea 
                    rows={4}
                    placeholder="Document your observations, measurements, and findings..."
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className={styles.textarea}
                  />
                </div>
              </div>

              <div className={styles.infoBlock}>
                <h4>Upload Site Photos</h4>
                <div className={styles.photoUpload}>
                  <div className={styles.photoPlaceholder}>
                    📷 Click to upload photos
                  </div>
                  <p className={styles.photoHint}>Max 3 photos, 5MB each</p>
                </div>
              </div>

              <div className={styles.infoBlock}>
                <h4>Recommendations</h4>
                <div className={styles.formGroup}>
                  <label>Inspection Recommendation *</label>
                  <select 
                    value={formData.recommendation}
                    onChange={(e) => setFormData({...formData, recommendation: e.target.value})}
                    className={styles.select}
                  >
                    <option value="Proceed">✓ Proceed with Permit</option>
                    <option value="Conditional">⚠ Conditional Approval</option>
                    <option value="Reject">✕ Reject Permit</option>
                    <option value="Reschedule">↻ Reschedule Inspection</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label>Priority</label>
                  <select 
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className={styles.select}
                  >
                    <option value="Low">Low</option>
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.formActions}>
              <button className={styles.btnSaveDraft}>📝 Save as Draft</button>
              <button className={styles.btnSubmit} onClick={handleSubmitReport}>✓ Submit Report</button>
              <button className={styles.btnCancel} onClick={() => setShowForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.tabsContainer}>
            <button 
              className={`${styles.tab} ${activeTab === 'scheduled' ? styles.active : ''}`}
              onClick={() => setActiveTab('scheduled')}
            >
              📅 Scheduled
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'progress' ? styles.active : ''}`}
              onClick={() => setActiveTab('progress')}
            >
              🔄 In Progress
            </button>
            <button 
              className={`${styles.tab} ${activeTab === 'completed' ? styles.active : ''}`}
              onClick={() => setActiveTab('completed')}
            >
              ✓ Completed
            </button>
          </div>

          <div className={styles.inspectionsGrid}>
            {filteredInspections.map((inspection, idx) => (
              <div key={idx} className={styles.inspectionCard}>
                <div className={styles.cardHeader}>
                  <div className={styles.headerInfo}>
                    <h4>{inspection.id}</h4>
                    <p className={styles.applicant}>{inspection.applicant}</p>
                  </div>
                  <span 
                    className={styles.statusBadge}
                    style={{backgroundColor: getStatusColor(inspection.status)}}
                  >
                    {inspection.status}
                  </span>
                </div>

                <div className={styles.cardBody}>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Location:</span>
                    <span>{inspection.location}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Date:</span>
                    <span>{inspection.date}</span>
                  </div>
                  <div className={styles.infoItem}>
                    <span className={styles.label}>Notes:</span>
                    <span>{inspection.notes}</span>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  {inspection.status === 'Scheduled' || inspection.status === 'Reschedule' ? (
                    <>
                      <button 
                        className={styles.btnStart}
                        onClick={() => handleStartInspection(inspection)}
                      >
                        ► Start Inspection
                      </button>
                      <button className={styles.btnReschedule}>⟳ Reschedule</button>
                    </>
                  ) : inspection.status === 'In Progress' ? (
                    <>
                      <button 
                        className={styles.btnComplete}
                        onClick={() => handleStartInspection(inspection)}
                      >
                        Complete Report
                      </button>
                    </>
                  ) : (
                    <button className={styles.btnView} onClick={() => router.push(`/application/${inspection.id}`)}>
                      View Report
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
