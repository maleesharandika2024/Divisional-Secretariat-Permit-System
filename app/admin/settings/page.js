"use client"
import styles from "./settings.module.css";
import AdminSidebar from "../../components/AdminSidebar";
import { useState } from "react";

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

  const [admins, setAdmins] = useState([
    { id: 1, name: 'Admin User', email: 'admin@mail.com', role: 'System Administrator', status: 'Active', lastLogin: '2024-04-14' },
    { id: 2, name: 'Manager User', email: 'manager@mail.com', role: 'Permit Manager', status: 'Active', lastLogin: '2024-04-13' },
  ]);

  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', role: 'Permit Manager', password: '' });

  const handleSettingChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleAddAdmin = (e) => {
    e.preventDefault();
    if (!newAdmin.name || !newAdmin.email || !newAdmin.password) return;
    
    setAdmins([...admins, {
      id: Date.now(),
      ...newAdmin,
      status: 'Active',
      lastLogin: new Date().toISOString().split('T')[0]
    }]);
    
    setNewAdmin({ name: '', email: '', role: 'Permit Manager', password: '' });
    alert('Admin account created successfully!');
  };

  const handleRemoveAdmin = (id) => {
    if (confirm('Are you sure you want to remove this admin?')) {
      setAdmins(admins.filter(a => a.id !== id));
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
            className={`${styles.tab} ${activeTab === 'fees' ? styles.active : ''}`}
            onClick={() => setActiveTab('fees')}
          >
            💰 Fee Management
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'admins' ? styles.active : ''}`}
            onClick={() => setActiveTab('admins')}
          >
            👥 Administrators
          </button>
          <button 
            className={`${styles.tab} ${activeTab === 'backup' ? styles.active : ''}`}
            onClick={() => setActiveTab('backup')}
          >
            💾 Backup & Recovery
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
              <button type="button" className={styles.btnSave}>Save Changes</button>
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

        {/* Fee Management */}
        {activeTab === 'fees' && (
          <div className={styles.card}>
            <h3>Service Fees Configuration</h3>
            <form className={styles.settingsForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Application Processing Fee (LKR)</label>
                  <input 
                    type="number" 
                    value={settings.applicationFee}
                    onChange={(e) => handleSettingChange('applicationFee', e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Inspection Fee (LKR)</label>
                  <input 
                    type="number" 
                    value={settings.inspectionFee}
                    onChange={(e) => handleSettingChange('inspectionFee', e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Permit Renewal Fee (LKR)</label>
                  <input 
                    type="number" 
                    value={settings.renewalFee}
                    onChange={(e) => handleSettingChange('renewalFee', e.target.value)}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Late Payment Fee (LKR)</label>
                  <input 
                    type="number" 
                    value={settings.lateFee}
                    onChange={(e) => handleSettingChange('lateFee', e.target.value)}
                  />
                </div>
              </div>
              <button type="button" className={styles.btnSave}>Update Fee Schedule</button>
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

            <div className={styles.card}>
              <h3>Administrator Accounts</h3>
              <div className={styles.tableWrapper}>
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
                    {admins.map(admin => (
                      <tr key={admin.id}>
                        <td><strong>{admin.name}</strong></td>
                        <td>{admin.email}</td>
                        <td><span className={styles.roleBadge}>{admin.role}</span></td>
                        <td><span className={styles.statusActive}>{admin.status}</span></td>
                        <td>{admin.lastLogin}</td>
                        <td>
                          <button className={styles.btnEdit}>Edit</button>
                          <button className={styles.btnDelete} onClick={() => handleRemoveAdmin(admin.id)}>Remove</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* Backup & Recovery */}
        {activeTab === 'backup' && (
          <div className={styles.card}>
            <h3>Backup & Database Recovery</h3>
            <div className={styles.settingsForm}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    checked={settings.autoBackupEnabled}
                    onChange={(e) => handleSettingChange('autoBackupEnabled', e.target.checked)}
                  />
                  <span>Enable Automatic Backups</span>
                </label>
              </div>
              <div className={styles.divider}></div>
              <div className={styles.formGroup}>
                <label>Backup Frequency</label>
                <select value={settings.backupFrequency} onChange={(e) => handleSettingChange('backupFrequency', e.target.value)}>
                  <option>Hourly</option>
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                </select>
              </div>
              <div className={styles.divider}></div>
              <div className={styles.infoBox}>
                <strong>Last Backup</strong>
                <p>2024-04-14 at 02:00 AM (UTC+5:30)</p>
                <p>Size: 245 MB | Status: ✓ Successful</p>
              </div>
              <div className={styles.buttonGroup}>
                <button type="button" className={styles.btnPrimary}>Run Backup Now</button>
                <button type="button" className={styles.btnSecondary}>Download Latest Backup</button>
                <button type="button" className={styles.btnSecondary}>View Backup History</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
