'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FaEdit, FaEnvelope, FaSave, FaSignOutAlt, FaTimes, FaUserTie } from 'react-icons/fa';
import styles from './StaffTopbar.module.css';

export default function StaffTopbar({ staff }) {
  const router = useRouter();
  const [profile, setProfile] = useState(staff || {});
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({
    name: staff?.name || staff?.fullName || '',
    email: staff?.email || '',
    phone: staff?.phone || '',
    department: staff?.department || '',
    designation: staff?.designation || '',
    avatar: staff?.avatar || '',
  });
  const displayName = profile?.name || profile?.fullName || profile?.email || 'Staff Member';
  const displayEmail = profile?.email || 'staff account';
  const displayRole = profile?.role || 'staff';
  const avatar = profile?.avatar || '';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'S';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const openEditor = () => {
    setMessage('');
    setFormData({
      name: profile?.name || profile?.fullName || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
      department: profile?.department || '',
      designation: profile?.designation || '',
      avatar: profile?.avatar || '',
    });
    setIsEditing(true);
  };

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please choose an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData((current) => ({ ...current, avatar: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!formData.name.trim() || !formData.email.trim()) {
      setMessage('Name and email are required.');
      return;
    }

    setSaving(true);
    const updates = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
      designation: formData.designation.trim(),
    };

    try {
      let nextProfile = { ...profile, ...updates, avatar: formData.avatar };

      if (profile?.id && !String(profile.id).startsWith('dev-')) {
        const res = await fetch(`/api/staff/${profile.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || data.details || 'Failed to update profile');
        }
        nextProfile = { ...(data.staff || nextProfile), avatar: formData.avatar };
      }

      setProfile(nextProfile);
      localStorage.setItem('user', JSON.stringify(nextProfile));
      localStorage.setItem('staff', JSON.stringify(nextProfile));
      setIsEditing(false);
    } catch (error) {
      setMessage(error.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    (async () => {
      try {
        await fetch('/api/staff/auth/logout', { method: 'POST' });
      } catch {
        // ignore
      }
      localStorage.removeItem('user');
      localStorage.removeItem('staff');
      router.push('/staff-login');
    })();
  };

  return (
    <header className={styles.topbar}>
      <div className={styles.titleArea}>
        <span>Staff Workspace</span>
        <h1>Divisional Secretariat Permit System</h1>
      </div>

      <div className={styles.profileArea}>
        <div className={styles.profileAvatar}>
          {avatar ? <Image src={avatar} alt="" width={48} height={48} unoptimized /> : initials}
        </div>
        <div className={styles.profileDetails}>
          <p>{displayName}</p>
          <span><FaUserTie /> {displayRole}</span>
          <span><FaEnvelope /> {displayEmail}</span>
        </div>
        <button type="button" className={styles.editButton} onClick={openEditor}>
          <FaEdit />
          <span>Edit</span>
        </button>
        <button type="button" className={styles.logoutButton} onClick={handleLogout}>
          <FaSignOutAlt />
          <span>Logout</span>
        </button>
      </div>

      {isEditing && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Edit staff profile">
          <form className={styles.profileModal} onSubmit={handleSaveProfile}>
            <div className={styles.modalHeader}>
              <div>
                <span>Edit Profile</span>
                <h2>Staff login profile</h2>
              </div>
              <button type="button" className={styles.closeButton} onClick={() => setIsEditing(false)}>
                <FaTimes />
              </button>
            </div>

            {message && <div className={styles.modalMessage}>{message}</div>}

            <div className={styles.avatarEditor}>
              <div className={styles.avatarPreview}>
                {formData.avatar ? <Image src={formData.avatar} alt="" width={72} height={72} unoptimized /> : initials}
              </div>
              <label className={styles.avatarUpload}>
                <span>Profile picture</span>
                <input type="file" accept="image/*" onChange={handleAvatarChange} disabled={saving} />
              </label>
            </div>

            <div className={styles.formGrid}>
              <label>
                <span>Name</span>
                <input name="name" value={formData.name} onChange={handleChange} disabled={saving} />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" value={formData.email} onChange={handleChange} disabled={saving} />
              </label>
              <label>
                <span>Phone</span>
                <input name="phone" value={formData.phone} onChange={handleChange} disabled={saving} />
              </label>
              <label>
                <span>Department</span>
                <input name="department" value={formData.department} onChange={handleChange} disabled={saving} />
              </label>
              <label className={styles.fullField}>
                <span>Designation</span>
                <input name="designation" value={formData.designation} onChange={handleChange} disabled={saving} />
              </label>
            </div>

            <div className={styles.modalActions}>
              <button type="button" className={styles.cancelButton} onClick={() => setIsEditing(false)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className={styles.saveButton} disabled={saving}>
                <FaSave />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      )}
    </header>
  );
}
