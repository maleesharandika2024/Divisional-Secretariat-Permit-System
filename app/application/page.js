'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { submitApplication } from '@/lib/api';
import styles from './application.module.css';

export default function Application() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    permitType: '',
    location: '',
    description: '',
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
    } else {
      setUser(JSON.parse(userData));
    }
  }, [router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!user) {
        setError('User not authenticated');
        return;
      }

      const result = await submitApplication({
        userId: user.id,
        permitType: formData.permitType,
        location: formData.location,
        description: formData.description,
      });

      if (result.error) {
        setError(result.error);
      } else {
        // Redirect to applications page
        router.push('/my-applications');
      }
    } catch (err) {
      setError('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div>
      <Navbar />

      <div className={styles.container}>
        <div className={styles.formHeader}>
          <h1>General Permit Application Form</h1>
          <p>Please ensure all details are accurate before submission.</p>
        </div>

        {error && <div style={{ color: '#dc3545', marginBottom: '15px', padding: '10px', background: '#f8d7da', borderRadius: '5px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Section 1: Applicant Information */}
          <div className={styles.formSection}>
            <h3>1. Applicant Information</h3>
            <div className={styles.gridRow}>
              <div className={styles.formGroup}>
                <label>Full Name</label>
                <input type="text" value={user.fullName} disabled style={{ background: '#f0f0f0' }} />
              </div>
              <div className={styles.formGroup}>
                <label>NIC Number</label>
                <input type="text" value={user.nic} disabled style={{ background: '#f0f0f0' }} />
              </div>
            </div>
            <div className={styles.gridRow}>
              <div className={styles.formGroup}>
                <label>Email Address</label>
                <input type="email" value={user.email} disabled style={{ background: '#f0f0f0' }} />
              </div>
            </div>
          </div>

          {/* Section 2: Application Details */}
          <div className={styles.formSection}>
            <h3>2. Application Details</h3>
            <div className={styles.gridRow}>
              <div className={styles.formGroup}>
                <label htmlFor="permitType">Permit Type</label>
                <select 
                  id="permitType" 
                  name="permitType"
                  value={formData.permitType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a permit type</option>
                  <option value="tree">Tree Felling</option>
                  <option value="animal">Animal Transport</option>
                  <option value="business">Business Registration</option>
                  <option value="liquor">Liquor Sales</option>
                  <option value="mining">Mining Permit</option>
                  <option value="powder">Gun Powder</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="location">Location/Area</label>
                <input 
                  type="text" 
                  id="location"
                  name="location"
                  placeholder="Enter location"
                  value={formData.location}
                  onChange={handleChange}
                  required 
                />
              </div>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="description">Description of Request</label>
              <textarea 
                id="description"
                name="description"
                rows="5"
                placeholder="Describe your permit request"
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>

          {/* Buttons */}
          <div className={styles.buttonGroup}>
            <button 
              type="submit" 
              className={styles.btnSubmit}
              disabled={loading}
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
            <button 
              type="reset" 
              className={styles.btnCancel}
              onClick={() => setFormData({ permitType: '', location: '', description: '' })}
            >
              Clear Form
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}
