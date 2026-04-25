"use client"
import { useState, useEffect } from "react";
import styles from "./staffManagement.module.css";
import AdminSidebar from "../../components/AdminSidebar";

export default function StaffManagement() {
  const [staffMembers, setStaffMembers] = useState([
    { id: 1, name: 'K. Perera', email: 'k.perera@mail.com', nic: '123456789V', role: 'Inspector', status: 'Active', joinDate: '2023-06-15', performance: '96%', applications: 156 },
    { id: 2, name: 'R. Silva', email: 'r.silva@mail.com', nic: '234567890X', role: 'Officer', status: 'Active', joinDate: '2023-08-22', performance: '92%', applications: 142 },
    { id: 3, name: 'A. Kumar', email: 'a.kumar@mail.com', nic: '345678901Y', role: 'Supervisor', status: 'Active', joinDate: '2022-11-10', performance: '89%', applications: 138 },
    { id: 4, name: 'M. Fernando', email: 'm.fernando@mail.com', nic: '456789012Z', role: 'Officer', status: 'Inactive', joinDate: '2023-03-05', performance: '85%', applications: 98 },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nic: '',
    role: 'Officer',
    password: '',
  });

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    
    const newStaff = {
      id: Date.now(),
      ...formData,
      status: 'Active',
      joinDate: new Date().toISOString().split('T')[0],
      performance: '0%',
      applications: 0,
    };
    
    setStaffMembers([newStaff, ...staffMembers]);
    setFormData({ name: '', email: '', nic: '', role: 'Officer', password: '' });
    setShowForm(false);
    alert('Staff member added successfully!');
  };

  const handleRemoveStaff = (id) => {
    if (confirm('Are you sure you want to remove this staff member?')) {
      setStaffMembers(staffMembers.filter(s => s.id !== id));
    }
  };

  const handleToggleStatus = (id) => {
    setStaffMembers(staffMembers.map(s => 
      s.id === id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s
    ));
  };

  const filteredStaff = staffMembers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         s.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'All' ? true : s.role === filterRole;
    const matchesStatus = filterStatus === 'All' ? true : s.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const stats = {
    total: staffMembers.length,
    active: staffMembers.filter(s => s.status === 'Active').length,
    inactive: staffMembers.filter(s => s.status === 'Inactive').length,
    avgPerformance: Math.round(staffMembers.reduce((sum, s) => sum + parseInt(s.performance), 0) / staffMembers.length),
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="Staff Management" />
      <main className={styles.mainContent}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Staff Management</h1>
            <p>Manage staff members, roles, and permissions</p>
          </div>
          <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
            + Add Staff Member
          </button>
        </div>

        {/* Statistics */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}><strong>{stats.total}</strong><span>Total Staff</span></div>
          <div className={styles.statCard}><strong>{stats.active}</strong><span>Active</span></div>
          <div className={styles.statCard}><strong>{stats.inactive}</strong><span>Inactive</span></div>
          <div className={styles.statCard}><strong>{stats.avgPerformance}%</strong><span>Avg Performance</span></div>
        </div>

        {/* Add Form */}
        {showForm && (
          <div className={styles.card}>
            <h3>Add New Staff Member</h3>
            <form onSubmit={handleAddStaff} className={styles.staffForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Full Name *</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={(e) => setFormData({...formData, name: e.target.value})} 
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Official Email *</label>
                  <input 
                    type="email" 
                    value={formData.email} 
                    onChange={(e) => setFormData({...formData, email: e.target.value})} 
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>NIC / ID</label>
                  <input 
                    type="text" 
                    value={formData.nic} 
                    onChange={(e) => setFormData({...formData, nic: e.target.value})} 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Role *</label>
                  <select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})}>
                    <option>Officer</option>
                    <option>Inspector</option>
                    <option>Supervisor</option>
                    <option>Manager</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Temporary Password *</label>
                  <input 
                    type="password" 
                    value={formData.password} 
                    onChange={(e) => setFormData({...formData, password: e.target.value})} 
                    required 
                  />
                </div>
              </div>
              <div className={styles.formActions}>
                <button type="submit" className={styles.btnPrimary}>Register Staff</button>
                <button type="button" className={styles.btnSecondary} onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Filters */}
        <div className={styles.filtersBar}>
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className={styles.filterSelect}>
            <option value="All">All Roles</option>
            <option value="Officer">Officer</option>
            <option value="Inspector">Inspector</option>
            <option value="Supervisor">Supervisor</option>
            <option value="Manager">Manager</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={styles.filterSelect}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Staff Table */}
        <div className={styles.card}>
          <h3>Staff Members ({filteredStaff.length})</h3>
          <div className={styles.tableWrapper}>
            <table className={styles.staffTable}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Join Date</th>
                  <th>Performance</th>
                  <th>Applications</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map(staff => (
                  <tr key={staff.id} className={staff.status === 'Inactive' ? styles.inactive : ''}>
                    <td><strong>{staff.name}</strong></td>
                    <td>{staff.email}</td>
                    <td><span className={styles.roleBadge}>{staff.role}</span></td>
                    <td>{new Date(staff.joinDate).toLocaleDateString()}</td>
                    <td><span className={styles.performance}>{staff.performance}</span></td>
                    <td><strong>{staff.applications}</strong></td>
                    <td>
                      <span className={staff.status === 'Active' ? styles.statusActive : styles.statusInactive}>
                        {staff.status}
                      </span>
                    </td>
                    <td className={styles.actions}>
                      <button className={styles.btnEdit}>Edit</button>
                      <button 
                        className={styles.btnToggle}
                        onClick={() => handleToggleStatus(staff.id)}
                      >
                        {staff.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button className={styles.btnDelete} onClick={() => handleRemoveStaff(staff.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
