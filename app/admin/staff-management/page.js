"use client"
import { useState, useEffect } from "react";
import styles from "./staffManagement.module.css";
import AdminSidebar from "../../components/AdminSidebar";
import {
  FaCheckCircle,
  FaCopy,
  FaEdit,
  FaFilter,
  FaExternalLinkAlt,
  FaPlus,
  FaSearch,
  FaSignInAlt,
  FaTimesCircle,
  FaTrashAlt,
  FaUserCheck,
  FaUserPlus,
  FaUsers,
} from 'react-icons/fa';

const normalizeStatus = (status) => {
  const value = String(status || 'Active').toLowerCase();
  return value === 'inactive' ? 'Inactive' : 'Active';
};

const normalizeRole = (role) => {
  const value = String(role || 'staff').toLowerCase();
  if (value === 'manager') return 'manager';
  if (value === 'supervisor') return 'supervisor';
  if (value === 'inspector') return 'inspector';
  if (value === 'officer') return 'officer';
  return 'staff';
};

export default function StaffManagement() {
  const [staffMembers, setStaffMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [staffAccess, setStaffAccess] = useState(null);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [editingStaff, setEditingStaff] = useState({
    name: '',
    email: '',
    role: 'staff',
    status: 'Active',
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nic: '',
    role: 'staff',
    password: '',
  });

  useEffect(() => {
    // fetch staff list from backend
    (async () => {
      try {
        const res = await fetch('/api/staff');
        const json = await res.json();
        if (res.ok && Array.isArray(json.staff)) {
          // normalize to client fields
          const mapped = json.staff.map(s => ({
            id: s.id,
            name: s.name || s.full_name || s.fullName || s.email,
            email: s.email,
            role: normalizeRole(s.role),
            status: normalizeStatus(s.status),
          }));
          setStaffMembers(mapped);
        }
      } catch {
        // ignore for now
      }
    })();
  }, []);

  const handleAddStaff = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) return;
    (async () => {
      try {
        const res = await fetch('/api/staff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const json = await res.json();
        if (!res.ok) return alert(json.error || 'Failed to add staff');
        const s = json.staff;
        const added = {
          id: s.id,
          name: s.name || s.full_name || s.email,
          email: s.email,
          role: normalizeRole(s.role),
          status: normalizeStatus(s.status),
        };
        setStaffMembers([added, ...staffMembers]);
        setStaffAccess({
          name: added.name,
          email: added.email,
          password: formData.password,
        });
        setFormData({ name: '', email: '', nic: '', role: 'staff', password: '' });
        setShowForm(false);
        alert('Staff member added successfully!');
      } catch {
        alert('Failed to add staff');
      }
    })();
  };

  const handleCopyCredentials = async () => {
    if (!staffAccess) return;
    const text = `Staff Login\nEmail: ${staffAccess.email}\nPassword: ${staffAccess.password}`;
    try {
      await navigator.clipboard.writeText(text);
      alert('Staff login credentials copied.');
    } catch {
      alert(text);
    }
  };

  const handleAccessStaffSide = async () => {
    if (!staffAccess) return;
    try {
      const res = await fetch('/api/staff/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: staffAccess.email,
          password: staffAccess.password,
          loginAs: 'staff',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.details || 'Staff login failed');
      if (json.staff) localStorage.setItem('staff', JSON.stringify(json.staff));
      window.location.href = '/staff/dashboard';
    } catch (error) {
      alert(error.message || 'Unable to access staff side with these credentials.');
    }
  };

  const handleRemoveStaff = (id) => {
    if (confirm('Are you sure you want to remove this staff member?')) {
      (async () => {
        try {
          const res = await fetch(`/api/staff/${id}`, { method: 'DELETE' });
          if (!res.ok) return alert('Failed to delete');
          setStaffMembers(staffMembers.filter(s => s.id !== id));
        } catch {
          alert('Failed to delete');
        }
      })();
    }
  };

  const handleEditStaff = (staff) => {
    setEditingStaffId(staff.id);
    setEditingStaff({
      name: staff.name || '',
      email: staff.email || '',
      role: staff.role || 'staff',
      status: staff.status || 'Active',
    });
  };

  const handleCancelEditStaff = () => {
    setEditingStaffId(null);
    setEditingStaff({
      name: '',
      email: '',
      role: 'staff',
      status: 'Active',
    });
  };

  const handleSaveStaff = async (id) => {
    if (!editingStaff.name.trim() || !editingStaff.email.trim()) {
      alert('Name and email are required.');
      return;
    }

    try {
      const res = await fetch(`/api/staff/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editingStaff.name.trim(),
          email: editingStaff.email.trim(),
          role: editingStaff.role,
          status: editingStaff.status.toLowerCase(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || json.details || 'Failed to update staff');

      const s = json.staff;
      const updated = {
        id: s.id,
        name: s.name || s.full_name || s.fullName || s.email,
        email: s.email,
        role: normalizeRole(s.role),
        status: normalizeStatus(s.status),
      };

      setStaffMembers((current) => current.map((staff) => (staff.id === id ? updated : staff)));

      try {
        const storedStaff = JSON.parse(localStorage.getItem('staff') || 'null');
        if (String(storedStaff?.id) === String(id)) {
          localStorage.setItem('staff', JSON.stringify(json.staff));
        }
      } catch {
        // ignore local profile sync failures
      }

      handleCancelEditStaff();
      alert('Staff member updated successfully.');
    } catch (error) {
      alert(error.message || 'Failed to update staff');
    }
  };

  const handleToggleStatus = (id) => {
    const target = staffMembers.find(s => s.id === id);
    if (!target) return;
    const newStatus = target.status === 'Active' ? 'Inactive' : 'Active';
    (async () => {
      try {
        const res = await fetch(`/api/staff/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus }),
        });
        if (!res.ok) return alert('Failed to update status');
        const json = await res.json();
        const s = json.staff;
        setStaffMembers(staffMembers.map(st => st.id === id ? { ...st, status: normalizeStatus(s.status || newStatus) } : st));
      } catch {
        alert('Failed to update status');
      }
    })();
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
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="Staff Management" />
  
      <main className={styles.mainContent}>
        <div className={styles.pageHeader}>
          <div>
            <h1>Staff Management</h1>
            <p>Manage staff members, roles, and permissions</p>
          </div>
          <button className={styles.addBtn} onClick={() => setShowForm(!showForm)}>
            <FaPlus />
            Add Staff Member
          </button>
        </div>

      <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statIcon}><FaUsers /></span>
            <div><strong>{stats.total}</strong><span>Total Staff</span></div>
          </div>
          <div className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.activeIcon}`}><FaCheckCircle /></span>
            <div><strong>{stats.active}</strong><span>Active</span></div>
          </div>
          <div className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.inactiveIcon}`}><FaTimesCircle /></span>
            <div><strong>{stats.inactive}</strong><span>Inactive</span></div>
          </div>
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
                    <option value="staff">staff</option>
                    <option value="officer">officer</option>
                    <option value="inspector">inspector</option>
                    <option value="supervisor">supervisor</option>
                    <option value="manager">manager</option>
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

        {staffAccess && (
          <div className={styles.accessCard}>
            <div>
              <span className={styles.accessLabel}>Staff access ready</span>
              <h3>{staffAccess.name}</h3>
              <p>This staff member can now use these details to access the staff side.</p>
              <div className={styles.credentialGrid}>
                <div>
                  <span>Email</span>
                  <strong>{staffAccess.email}</strong>
                </div>
                <div>
                  <span>Temporary Password</span>
                  <strong>{staffAccess.password}</strong>
                </div>
              </div>
            </div>
            <div className={styles.accessActions}>
              <button type="button" className={styles.copyBtn} onClick={handleCopyCredentials}>
                <FaCopy />
                Copy Credentials
              </button>
              <button type="button" className={styles.loginPageBtn} onClick={() => window.open('/staff-login', '_blank')}>
                <FaExternalLinkAlt />
                Open Staff Login
              </button>
              <button type="button" className={styles.accessBtn} onClick={handleAccessStaffSide}>
                <FaSignInAlt />
                Access Staff Side
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className={styles.filtersBar}>
          <div className={styles.searchBox}>
            <FaSearch />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          <div className={styles.selectWrap}>
            <FaUserCheck />
            <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)} className={styles.filterSelect}>
              <option value="All">All Roles</option>
              <option value="staff">staff</option>
              <option value="officer">officer</option>
              <option value="inspector">inspector</option>
              <option value="supervisor">supervisor</option>
              <option value="manager">manager</option>
            </select>
          </div>
          <div className={styles.selectWrap}>
            <FaFilter />
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className={styles.filterSelect}>
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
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
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.map(staff => {
                  const isEditing = editingStaffId === staff.id;

                  return (
                    <tr key={staff.id} className={staff.status === 'Inactive' ? styles.inactive : ''}>
                      <td>
                        {isEditing ? (
                          <input
                            className={styles.tableInput}
                            value={editingStaff.name}
                            onChange={(event) => setEditingStaff((current) => ({ ...current, name: event.target.value }))}
                          />
                        ) : (
                          <div className={styles.nameCell}>
                            <span className={styles.avatar}>{staff.name?.charAt(0)?.toUpperCase() || 'S'}</span>
                            <strong>{staff.name}</strong>
                          </div>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <input
                            className={styles.tableInput}
                            type="email"
                            value={editingStaff.email}
                            onChange={(event) => setEditingStaff((current) => ({ ...current, email: event.target.value }))}
                          />
                        ) : (
                          staff.email
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            className={styles.tableInput}
                            value={editingStaff.role}
                            onChange={(event) => setEditingStaff((current) => ({ ...current, role: event.target.value }))}
                          >
                            <option value="staff">staff</option>
                            <option value="officer">officer</option>
                            <option value="inspector">inspector</option>
                            <option value="supervisor">supervisor</option>
                            <option value="manager">manager</option>
                          </select>
                        ) : (
                          <span className={styles.roleBadge}>{staff.role}</span>
                        )}
                      </td>
                      <td>
                        {isEditing ? (
                          <select
                            className={styles.tableInput}
                            value={editingStaff.status}
                            onChange={(event) => setEditingStaff((current) => ({ ...current, status: event.target.value }))}
                          >
                            <option>Active</option>
                            <option>Inactive</option>
                          </select>
                        ) : (
                          <span className={staff.status === 'Active' ? styles.statusActive : styles.statusInactive}>
                            <span />
                            {staff.status}
                          </span>
                        )}
                      </td>
                      <td className={styles.actions}>
                        {isEditing ? (
                          <>
                            <button type="button" className={styles.btnEdit} onClick={() => handleSaveStaff(staff.id)}>Save</button>
                            <button type="button" className={styles.btnDelete} onClick={handleCancelEditStaff}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button type="button" className={styles.btnEdit} onClick={() => handleEditStaff(staff)}><FaEdit /> Edit</button>
                            <button
                              type="button"
                              className={styles.btnToggle}
                              onClick={() => handleToggleStatus(staff.id)}
                            >
                              <FaUserPlus />
                              {staff.status === 'Active' ? 'Deactivate' : 'Activate'}
                            </button>
                            <button type="button" className={styles.btnDelete} onClick={() => handleRemoveStaff(staff.id)}><FaTrashAlt /> Remove</button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
        </div>
      </main>
    </div>
  );
}
