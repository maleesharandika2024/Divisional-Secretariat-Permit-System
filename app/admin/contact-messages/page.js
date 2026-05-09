'use client';

import { useEffect, useMemo, useState } from 'react';
import AdminSidebar from '@/app/components/AdminSidebar';
import {
  FaCheckCircle,
  FaEnvelope,
  FaEye,
  FaInbox,
  FaRegClock,
  FaReply,
  FaSearch,
} from 'react-icons/fa';
import styles from './contactMessages.module.css';

const splitSubjectAndMessage = (rawMessage) => {
  const message = String(rawMessage || '');
  const subjectMatch = message.match(/^Subject:\s*(.+?)(?:\n\n|$)/);
  const subject = subjectMatch ? subjectMatch[1] : 'Contact Message';
  const body = subjectMatch ? message.replace(/^Subject:\s*.+?(?:\n\n|$)/, '') : message;
  return { subject, body: body || 'No message body provided.' };
};

const formatDate = (date) => (date ? new Date(date).toLocaleString() : 'N/A');

export default function ContactMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadMessages = async () => {
      try {
        const res = await fetch('/api/contact');
        if (!res.ok) throw new Error('Failed to fetch contact messages');
        const json = await res.json();
        if (mounted) setMessages(json.data || []);
      } catch (error) {
        console.error('Failed to load contact messages', error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadMessages();
    return () => {
      mounted = false;
    };
  }, []);

  const normalizedMessages = useMemo(
    () =>
      messages.map((message) => {
        const parsed = splitSubjectAndMessage(message.message);
        return {
          ...message,
          subject: parsed.subject,
          body: parsed.body,
          created: message.createdAt || message.created_at,
          status: String(message.status || 'pending').toLowerCase(),
        };
      }),
    [messages]
  );

  const stats = useMemo(() => {
    const total = normalizedMessages.length;
    const pending = normalizedMessages.filter((message) => message.status === 'pending').length;
    const resolved = normalizedMessages.filter((message) => message.status === 'resolved').length;
    return { total, pending, resolved };
  }, [normalizedMessages]);

  const filteredMessages = normalizedMessages.filter((message) => {
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      String(message.name || '').toLowerCase().includes(query) ||
      String(message.email || '').toLowerCase().includes(query) ||
      String(message.subject || '').toLowerCase().includes(query) ||
      String(message.body || '').toLowerCase().includes(query);
    const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const updateStatus = async (id, status) => {
    try {
      const res = await fetch('/api/contact', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error('Failed to update contact message');
      const json = await res.json();
      setMessages((current) =>
        current.map((message) => (message.id === id ? json.data : message))
      );
      setSelectedMessage((current) => (current?.id === id ? json.data : current));
    } catch (error) {
      console.error('Failed to update message status', error);
      alert('Failed to update message status.');
    }
  };

  return (
    <>
      <AdminSidebar active="contacts" />
      <main className={styles.mainContent}>
        <header className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>Admin Inbox</span>
            <h1>Contact Messages</h1>
            <p>Review messages submitted from the public Contact page.</p>
          </div>
        </header>

        <section className={styles.statsGrid}>
          <article className={styles.statCard}>
            <span><FaInbox /></span>
            <div>
              <p>Total Messages</p>
              <strong>{stats.total}</strong>
            </div>
          </article>
          <article className={styles.statCard}>
            <span><FaRegClock /></span>
            <div>
              <p>Pending</p>
              <strong>{stats.pending}</strong>
            </div>
          </article>
          <article className={styles.statCard}>
            <span><FaCheckCircle /></span>
            <div>
              <p>Resolved</p>
              <strong>{stats.resolved}</strong>
            </div>
          </article>
        </section>

        <section className={styles.filterPanel}>
          <div className={styles.searchBox}>
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name, email, subject, or message..."
            />
            <FaSearch />
          </div>
          <div className={styles.tabs}>
            {['all', 'pending', 'resolved'].map((status) => (
              <button
                key={status}
                className={`${styles.tab} ${statusFilter === status ? styles.activeTab : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status}
              </button>
            ))}
          </div>
          <p className={styles.resultCount}>
            {loading ? 'Loading messages...' : `${filteredMessages.length} message(s) found`}
          </p>
        </section>

        <section className={styles.contentGrid}>
          <div className={styles.messageList}>
            {filteredMessages.length > 0 ? (
              filteredMessages.map((message) => (
                <article
                  key={message.id}
                  className={`${styles.messageCard} ${selectedMessage?.id === message.id ? styles.selected : ''}`}
                  onClick={() => setSelectedMessage(message)}
                >
                  <div className={styles.messageIcon}>
                    <FaEnvelope />
                  </div>
                  <div>
                    <div className={styles.cardTop}>
                      <h2>{message.subject}</h2>
                      <span className={`${styles.statusBadge} ${message.status === 'resolved' ? styles.resolved : styles.pending}`}>
                        {message.status}
                      </span>
                    </div>
                    <p className={styles.sender}>{message.name} • {message.email}</p>
                    <p className={styles.preview}>{message.body}</p>
                    <span className={styles.date}>{formatDate(message.created)}</span>
                  </div>
                </article>
              ))
            ) : (
              <div className={styles.emptyState}>No contact messages found.</div>
            )}
          </div>

          <aside className={styles.detailPanel}>
            {selectedMessage ? (
              <>
                <div className={styles.detailHeader}>
                  <span><FaEye /></span>
                  <div>
                    <h2>{selectedMessage.subject}</h2>
                    <p>{formatDate(selectedMessage.created)}</p>
                  </div>
                </div>
                <dl className={styles.metaList}>
                  <div>
                    <dt>Name</dt>
                    <dd>{selectedMessage.name}</dd>
                  </div>
                  <div>
                    <dt>Email</dt>
                    <dd>{selectedMessage.email}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>{selectedMessage.status}</dd>
                  </div>
                </dl>
                <div className={styles.messageBody}>
                  <h3>Message</h3>
                  <p>{selectedMessage.body}</p>
                </div>
                <div className={styles.detailActions}>
                  <a className={styles.replyBtn} href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}>
                    <FaReply />
                    Reply by Email
                  </a>
                  <button
                    className={styles.resolveBtn}
                    onClick={() => updateStatus(selectedMessage.id, selectedMessage.status === 'resolved' ? 'pending' : 'resolved')}
                  >
                    <FaCheckCircle />
                    {selectedMessage.status === 'resolved' ? 'Mark Pending' : 'Mark Resolved'}
                  </button>
                </div>
              </>
            ) : (
              <div className={styles.placeholder}>
                <FaEnvelope />
                <p>Select a message to view details.</p>
              </div>
            )}
          </aside>
        </section>
      </main>
    </>
  );
}
