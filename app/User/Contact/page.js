'use client';

import { useState } from 'react';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import { submitContact } from '@/lib/api';
import {
  FaClock,
  FaEnvelope,
  FaHeadset,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPen,
  FaPhoneAlt,
  FaRegCommentDots,
  FaRegEnvelope,
  FaRegUser,
  FaShieldAlt,
  FaStream,
} from 'react-icons/fa';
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
      console.error('Contact submit error', err);
      setError('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <Navbar />

      <main className={styles.container}>
        <section className={styles.infoCard}>
          <div className={styles.dots} />
          <h1>Contact Information</h1>
          <span className={styles.titleLine} />

          <div className={styles.infoList}>
            <article className={styles.infoItem}>
              <span><FaMapMarkerAlt /></span>
              <p>Divisional Secretariat Office,<br />Main Road, Colombo 07,<br />Sri Lanka.</p>
            </article>

            <article className={styles.infoItem}>
              <span><FaPhoneAlt /></span>
              <p>+94 11 234 5678<br />+94 11 234 5679</p>
            </article>

            <article className={styles.infoItem}>
              <span><FaEnvelope /></span>
              <p>support@dspsystem.gov.lk<br />info@divsec.gov.lk</p>
            </article>

            <article className={styles.infoItem}>
              <span><FaClock /></span>
              <p>Monday - Friday<br />8:30 AM - 4:15 PM</p>
            </article>
          </div>

          <div className={styles.helpBox}>
            <span><FaHeadset /></span>
            <div>
              <h2>We&apos;re here to help!</h2>
              <p>Our team is ready to assist you with any questions or support you need.</p>
            </div>
          </div>
        </section>

        <section className={styles.formCard}>
          <div className={styles.formHeader}>
            <span><FaRegCommentDots /></span>
            <div>
              <h1>Send us a Message</h1>
              <p>Have a question or need assistance? Fill out the form below and we&apos;ll get back to you.</p>
            </div>
          </div>

          {error && <div className={styles.errorAlert}>{error}</div>}
          {success && <div className={styles.successAlert}>{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="name">Full Name <span>*</span></label>
                <div className={styles.inputWrap}>
                  <FaRegUser />
                  <input
                    type="text"
                    id="name"
                    name="name"
                    placeholder="Your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="email">Email <span>*</span></label>
                <div className={styles.inputWrap}>
                  <FaRegEnvelope />
                  <input
                    type="email"
                    id="email"
                    name="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="subject">Subject <span>*</span></label>
              <div className={styles.inputWrap}>
                <FaStream />
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  placeholder="Inquiry subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="message">Message <span>*</span></label>
              <div className={`${styles.inputWrap} ${styles.textareaWrap}`}>
                <FaPen />
                <textarea
                  id="message"
                  name="message"
                  placeholder="Your message..."
                  rows="6"
                  value={formData.message}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className={styles.btnSend} disabled={loading}>
              <FaPaperPlane />
              {loading ? 'Sending...' : 'Send Message'}
            </button>

            <p className={styles.privacyNote}>
              <FaShieldAlt /> Your information is safe with us. We respect your privacy.
            </p>
          </form>
        </section>
      </main>

      <Footer />
    </div>
  );
}
