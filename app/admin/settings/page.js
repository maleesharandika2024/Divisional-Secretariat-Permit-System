"use client"
import styles from "./settings.module.css";
import AdminSidebar from "../../components/AdminSidebar";
import { useEffect, useState } from "react";

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('system');
  const [settings, setSettings] = useState({
    systemName: 'Divisional Secretariat Permit System',
    supportEmail: 'support@permits.gov.lk',
    phoneNumber: '+94 11 2 123456',
    timezone: 'Asia/Colombo',
    language: 'English',
    dateFormat: 'DD/MM/YYYY',
    autoBackupEnabled: true,
    backupFrequency: 'Daily',
    notificationsEnabled: true,
    emailNotifications: true,
    smsNotifications: false,
    applicationFee: 5000,
    inspectionFee: 2000,
    renewalFee: 3000,
    lateFee: 1000,
  });

  const [admins, setAdmins] = useState([]);
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', role: 'System Administrator', password: '' });
  const [adminAccess, setAdminAccess] = useState(null);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [editingAdmin, setEditingAdmin] = useState({
    name: '',
    email: '',
    role: 'System Administrator',
    status: 'Active',
  });

  const normalizeAdmin = (admin) => ({
    id: admin.id,
    name: admin.name || admin.full_name || admin.fullName || admin.email,
    email: admin.email,
    role: admin.designation || admin.role || 'System Administrator',
    status: String(admin.status || 'active').toLowerCase() === 'inactive' ? 'Inactive' : 'Active',
    lastLogin: admin.lastLogin || admin.last_login || 'N/A',
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const res = await fetch('/api/settings');
        const json = await res.json();
        if (res.ok && json.settings) {
          setSettings((current) => ({ ...current, ...json.settings }));
        }
      } catch (error) {
        console.error('Failed to load system settings', error);
      }
    };

    const loadAdmins = async () => {
      setLoadingAdmins(true);
      try {
        const res = await fetch('/api/admins');
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load administrators');
        const adminRows = (json.admins || []).map(normalizeAdmin);
        setAdmins(adminRows);
      } catch (error) {
        console.error('Failed to load administrators', error);
      } finally {
        setLoadingAdmins(false);
      }
    };

    loadSettings();
    loadAdmins();
  }, []);

  const handleSettingChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveSettings = async () => {
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.details || 'Failed to save settings');
      setSettings((current) => ({ ...current, ...json.settings }));
      alert('System settings saved. Footer contact details updated.');
    } catch (error) {
      alert(error.message || 'Failed to save system settings');
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) return;

    try {
      const res = await fetch('/api/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newAdmin.name,
          email: newAdmin.email,
          password: newAdmin.password,
          department: 'Administration',
          designation: newAdmin.role,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.details || 'Failed to create administrator');

      const added = normalizeAdmin(json.admin);
      setAdmins((prev) => [added, ...prev.filter((admin) => admin.id !== added.id)]);
      setAdminAccess({
        name: added.name,
        email: added.email,
        password: newAdmin.password,
      });
      setNewAdmin({ name: '', email: '', role: 'System Administrator', password: '' });
      alert('Administrator account created successfully!');
    } catch (error) {
      alert(error.message || 'Failed to create administrator account');
    }
  };

  const handleRemoveAdmin = async (id) => {
    if (confirm('Are you sure you want to remove this admin?')) {
      try {
        const res = await fetch(`/api/admins/${id}`, { method: 'DELETE' });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.error || json.details || 'Failed to remove administrator');
        setAdmins(admins.filter(a => a.id !== id));
      } catch (error) {
        alert(error.message || 'Failed to remove administrator');
      }
    }
  };

  const handleEditAdmin = (admin) => {
    setEditingAdminId(admin.id);
    setEditingAdmin({
      name: admin.name || '',
      email: admin.email || '',
      role: admin.role || 'System Administrator',
      status: admin.status || 'Active',
    });
  };

  const handleCancelEditAdmin = () => {
    setEditingAdminId(null);
    setEditingAdmin({
      name: '',
      email: '',
      role: 'System Administrator',
      status: 'Active',
    });
  };

  const handleSaveAdmin = async (id) => {
    if (!editingAdmin.name.trim() || !editingAdmin.email.trim()) {
      alert('Name and email are required.');
      return;
    }

    try {
      const res = await fetch(`/api/admins/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editingAdmin.name.trim(),
          email: editingAdmin.email.trim(),
          designation: editingAdmin.role,
          status: editingAdmin.status.toLowerCase(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.details || 'Failed to update administrator');

      const updated = normalizeAdmin(json.admin);
      setAdmins((current) => current.map((admin) => (admin.id === id ? updated : admin)));

      try {
        const storedAdmin = JSON.parse(localStorage.getItem('admin') || 'null');
        if (String(storedAdmin?.id) === String(id)) {
          localStorage.setItem('admin', JSON.stringify(json.admin));
          window.dispatchEvent(new StorageEvent('storage', { key: 'admin', newValue: JSON.stringify(json.admin) }));
        }
      } catch {
        // ignore local profile sync failures
      }

      handleCancelEditAdmin();
      alert('Administrator updated successfully.');
    } catch (error) {
      alert(error.message || 'Failed to update administrator');
    }
  };

  const handleCopyAdminCredentials = async () => {
    if (!adminAccess) return;
    const text = `Administrator Login\nEmail: ${adminAccess.email}\nPassword: ${adminAccess.password}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('Administrator login credentials copied.');
    } catch {
      alert(text);
    }
  };

  const handleAccessAdminSide = async () => {
    if (!adminAccess) return;
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: adminAccess.email,
          password: adminAccess.password,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.details || 'Admin login failed');
      if (String(json.admin?.role || '').toLowerCase() !== 'admin') {
        throw new Error('This account is not an administrator account');
      }
      localStorage.setItem('admin', JSON.stringify(json.admin));
      window.location.href = '/admin/dashboard';
    } catch (error) {
      alert(error.message || 'Unable to access administrator side with these credentials.');
    }
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="Settings" />
      <main className={styles.mainContent}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>System Settings</h1>
            <p>Configure system parameters and manage administrator accounts</p>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabsBar}>
          <button 
            className={`${styles.tab} ${activeTab === 'system' ? styles.active : ''}`}
            onClick={() => setActiveTab('system')}
          >
            ⚙️ System Configuration
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'notifications' ? styles.active : ''}`}
            onClick={() => setActiveTab('notifications')}
          >
            🔔 Notifications
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'admins' ? styles.active : ''}`}
            onClick={() => setActiveTab('admins')}
          >
            👥 Administrators
          </button>
        </div>

        {/* System Configuration */}
        {activeTab === 'system' && (
          <div className={styles.card}>
            <h3>System Information</h3>
            <form className={styles.settingsForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>System Name</label>
                  <input 
                    type="text" 
                    value={settings.systemName}
                    onChange={(e) => handleSettingChange('systemName', e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Support Email</label>
                  <input 
                    type="email" 
                    value={settings.supportEmail}
                    onChange={(e) => handleSettingChange('supportEmail', e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    value={settings.phoneNumber}
                    onChange={(e) => handleSettingChange('phoneNumber', e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Timezone</label>
                  <select value={settings.timezone} onChange={(e) => handleSettingChange('timezone', e.target.value)}>
                    <option>Asia/Colombo</option>
                    <option>UTC</option>
                    <option>Asia/Kolkata</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Language</label>
                  <select value={settings.language} onChange={(e) => handleSettingChange('language', e.target.value)}>
                    <option>English</option>
                    <option>Sinhala</option>
                    <option>Tamil</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Date Format</label>
                  <select value={settings.dateFormat} onChange={(e) => handleSettingChange('dateFormat', e.target.value)}>
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
              <button type="button" className={styles.btnSave} onClick={handleSaveSettings}>Save Changes</button>
            </form>
          </div>
        )}

        {/* Notifications */}
        {activeTab === 'notifications' && (
          <div className={styles.card}>
            <h3>Notification Settings</h3>
            <form className={styles.settingsForm}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={settings.notificationsEnabled}
                    onChange={(e) => handleSettingChange('notificationsEnabled', e.target.checked)}
                  />
                  <span>Enable All Notifications</span>
                </label>
              </div>
              <div className={styles.divider}></div>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={settings.emailNotifications}
                    onChange={(e) => handleSettingChange('emailNotifications', e.target.checked)}
                    disabled={!settings.notificationsEnabled}
                  />
                  <span>Email Notifications</span>
                </label>
                <p className={styles.helperText}>Send email notifications for application updates and approvals</p>
              </div>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={settings.smsNotifications}
                    onChange={(e) => handleSettingChange('smsNotifications', e.target.checked)}
                    disabled={!settings.notificationsEnabled}
                  />
                  <span>SMS Notifications</span>
                </label>
                <p className={styles.helperText}>Send SMS notifications for urgent updates (additional charges may apply)</p>
              </div>
              <button type="button" className={styles.btnSave}>Save Notification Settings</button>
            </form>
          </div>
        )}

        

        {/* Administrators */}
        {activeTab === 'admins' && (
          <>
            <div className={styles.card}>
              <h3>Create Administrator Account</h3>
              <form onSubmit={handleAddAdmin} className={styles.settingsForm}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Full Name *</label>
                    <input 
                      type="text" 
                      value={newAdmin.name}
                      onChange={(e) => setNewAdmin({...newAdmin, name: e.target.value})}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Email Address *</label>
                    <input 
                      type="email" 
                      value={newAdmin.email}
                      onChange={(e) => setNewAdmin({...newAdmin, email: e.target.value})}
                      required
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Role *</label>
                    <select value={newAdmin.role} onChange={(e) => setNewAdmin({...newAdmin, role: e.target.value})}>
                      <option>System Administrator</option>
                      <option>Permit Manager</option>
                      <option>Officer Supervisor</option>
                    </select>
                  </div>
                  <div className={styles.formGroup}>
                    <label>Temporary Password *</label>
                    <input 
                      type="password" 
                      value={newAdmin.password}
                      onChange={(e) => setNewAdmin({...newAdmin, password: e.target.value})}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className={styles.btnCreate}>Create Admin Account</button>
              </form>
            </div>

            {adminAccess && (
              <div className={styles.accessCard}>
                <div>
                  <span className={styles.accessLabel}>Administrator access ready</span>
                  <h3>{adminAccess.name}</h3>
                  <p>This administrator can now sign in through the administrator login page.</p>
                  <div className={styles.credentialGrid}>
                    <div>
                      <span>Email</span>
                      <strong>{adminAccess.email}</strong>
                    </div>
                    <div>
                      <span>Temporary Password</span>
                      <strong>{adminAccess.password}</strong>
                    </div>
                  </div>
                </div>
                <div className={styles.accessActions}>
                  <button type="button" className={styles.btnSecondary} onClick={handleCopyAdminCredentials}>Copy Credentials</button>
                  <button type="button" className={styles.btnSecondary} onClick={() => window.open('/admin-login', '_blank')}>Open Admin Login</button>
                  <button type="button" className={styles.btnPrimary} onClick={handleAccessAdminSide}>Access Admin Side</button>
                </div>
              </div>
            )}

            <div className={styles.card}>
              <h3>Administrator Accounts</h3>
              <div className={styles.tableWrapper}>
                {loadingAdmins ? (
                  <p className={styles.helperText}>Loading administrator accounts...</p>
                ) : (
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {admins.map(admin => {
                      const isEditing = editingAdminId === admin.id;

                      return (
                        <tr key={admin.id}>
                          <td>
                            {isEditing ? (
                              <input
                                className={styles.tableInput}
                                value={editingAdmin.name}
                                onChange={(event) => setEditingAdmin((current) => ({ ...current, name: event.target.value }))}
                              />
                            ) : (
                              <strong>{admin.name}</strong>
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <input
                                className={styles.tableInput}
                                type="email"
                                value={editingAdmin.email}
                                onChange={(event) => setEditingAdmin((current) => ({ ...current, email: event.target.value }))}
                              />
                            ) : (
                              admin.email
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <select
                                className={styles.tableInput}
                                value={editingAdmin.role}
                                onChange={(event) => setEditingAdmin((current) => ({ ...current, role: event.target.value }))}
                              >
                                <option>System Administrator</option>
                                <option>Permit Manager</option>
                                <option>Officer Supervisor</option>
                              </select>
                            ) : (
                              <span className={styles.roleBadge}>{admin.role}</span>
                            )}
                          </td>
                          <td>
                            {isEditing ? (
                              <select
                                className={styles.tableInput}
                                value={editingAdmin.status}
                                onChange={(event) => setEditingAdmin((current) => ({ ...current, status: event.target.value }))}
                              >
                                <option>Active</option>
                                <option>Inactive</option>
                              </select>
                            ) : (
                              <span className={styles.statusActive}>{admin.status}</span>
                            )}
                          </td>
                          <td>{admin.lastLogin}</td>
                          <td>
                            {isEditing ? (
                              <>
                                <button type="button" className={styles.btnEdit} onClick={() => handleSaveAdmin(admin.id)}>Save</button>
                                <button type="button" className={styles.btnDelete} onClick={handleCancelEditAdmin}>Cancel</button>
                              </>
                            ) : (
                              <>
                                <button type="button" className={styles.btnEdit} onClick={() => handleEditAdmin(admin)}>Edit</button>
                                <button type="button" className={styles.btnDelete} onClick={() => handleRemoveAdmin(admin.id)}>Remove</button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                )}
              </div>
            </div>
          </>
        )}

        
      </main>
    </div>
  );
}
