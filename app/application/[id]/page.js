'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { fetchApplication } from '@/lib/api';
import { formatApplicationId } from '@/lib/application-id';
import styles from './detail.module.css';

export default function ApplicationDetail() {
  const router = useRouter();
  const params = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }

    loadApplication(params.id);
  }, [params.id, router]);

  const loadApplication = async (appId) => {
    try {
      const result = await fetchApplication(appId);
      if (result.error) {
        setError(result.error);
      } else {
        setApplication(result.data);
      }
    } catch {
      setError('Failed to load application');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return '#28a745';
      case 'REJECTED': return '#dc3545';
      case 'PENDING': return '#ffc107';
      default: return '#6c757d';
    }
  };

  if (!application && !loading) return null;

  return (
    <div>
      <Navbar hideMainLinks />

      <div className={styles.container}>
        {error ? (
          <div className={styles.error}>{error}</div>
        ) : loading ? (
          <div className={styles.loading}>Loading application details...</div>
        ) : application ? (
          <>
            <button 
              className={styles.backBtn}
              onClick={() => router.push('/my-applications')}
            >
              ← Back to Applications
            </button>

            <div className={styles.header}>
              <div className={styles.headerContent}>
                <h1>{application.permitType}</h1>
                <p className={styles.appId}>Application ID: {formatApplicationId(application.id)}</p>
              </div>
              <span 
                className={styles.status}
                style={{ background: getStatusColor(application.status) }}
              >
                {application.status}
              </span>
            </div>

            <div className={styles.detailsGrid}>
              <div className={styles.section}>
                <h3>Application Information</h3>
                <div className={styles.row}>
                  <label>Permit Type:</label>
                  <span>{application.permitType}</span>
                </div>
                <div className={styles.row}>
                  <label>Location:</label>
                  <span>{application.location}</span>
                </div>
                <div className={styles.row}>
                  <label>Description:</label>
                  <span>{application.description}</span>
                </div>
              </div>

              <div className={styles.section}>
                <h3>Submission Information</h3>
                <div className={styles.row}>
                  <label>Submitted Date:</label>
                  <span>{new Date(application.createdAt).toLocaleDateString()}</span>
                </div>
                <div className={styles.row}>
                  <label>Last Updated:</label>
                  <span>{new Date(application.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className={styles.row}>
                  <label>Status:</label>
                  <span style={{ color: getStatusColor(application.status), fontWeight: 'bold' }}>
                    {application.status}
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.actions}>
              <button 
                className={styles.editBtn}
                onClick={() => router.push('/application')}
              >
                Submit New Application
              </button>
              <button 
                className={styles.listBtn}
                onClick={() => router.push('/my-applications')}
              >
                Back to List
              </button>
            </div>
          </>
        ) : null}
      </div>

      <Footer />
    </div>
  );
}
