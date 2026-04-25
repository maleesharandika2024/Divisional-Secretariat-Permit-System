'use client';

import { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { submitContact } from '@/lib/api';
import styles from './contact.module.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const result = await submitContact(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(result.message || 'Thank you! Your message has been received.');
        setFormData({ name: '', email: '', subject: '', message: '' });
      }
    } catch (err) {
      setError('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Navbar />

      <section className={styles.contactHeader}>
        <h1>Contact Our Support Team</h1>
        <p>Have questions or need assistance with your permit application?</p>
      </section>

      <div className={styles.container}>
        <div className={`${styles.card} ${styles.infoCard}`}>
          <h3>Contact Information</h3>

          <div className={styles.infoItem}>
            <span>📍</span>
            <p>Divisional Secretariat Office,<br />Main Road, Colombo 07,<br />Sri Lanka.</p>
          </div>

          <div className={styles.infoItem}>
            <span>📞</span>
            <p>+94 11 234 5678<br />+94 11 234 5679</p>
          </div>

          <div className={styles.infoItem}>
            <span>✉️</span>
            <p>support@dspsystem.gov.lk<br />info@divsec.gov.lk</p>
          </div>

          <div className={styles.infoItem}>
            <span>🕒</span>
            <p>Monday - Friday<br />8:30 AM - 4:15 PM</p>
          </div>
        </div>

        <div className={`${styles.card} ${styles.formCard}`}>
          <h3>Send us a Message</h3>
          {error && <div style={{ color: '#dc3545', marginBottom: '15px', padding: '10px', background: '#f8d7da', borderRadius: '5px' }}>{error}</div>}
          {success && <div style={{ color: '#28a745', marginBottom: '15px', padding: '10px', background: '#d4edda', borderRadius: '5px' }}>{success}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <div className={styles.formGroup}>
                <label>Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  placeholder="Your name"
                  value={formData.name}
                  onChange={handleChange}
                  required 
                />
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <input 
                  type="email" 
                  name="email"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  required 
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Subject</label>
              <input 
                type="text" 
                name="subject"
                placeholder="Inquiry subject"
                value={formData.subject}
                onChange={handleChange}
                required 
              />
            </div>

            <div className={styles.formGroup}>
              <label>Message</label>
              <textarea 
                name="message"
                placeholder="Your message..."
                rows="5"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>

            <button 
              type="submit" 
              className={styles.btnSend}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>

        
      </div>

      <Footer />
    </div>
  );
}
