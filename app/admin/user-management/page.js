"use client"
import { useEffect, useState } from "react";
import styles from "./userManagement.module.css";
import AdminSidebar from "../../components/AdminSidebar";
import {
  FaEye,
  FaFilter,
  FaPause,
  FaPlay,
  FaSearch,
  FaTrashAlt,
  FaUserCheck,
  FaUserSlash,
  FaUsers,
} from "react-icons/fa";

const normalizeUser = (user) => ({
  id: user.id,
  fullName: user.fullName || user.full_name || user.name || user.email || 'Unknown User',
  nic: user.nic || user.nicNumber || user.nic_number || 'N/A',
  email: user.email || 'N/A',
  phone: user.phone || 'N/A',
  status: String(user.status || 'ACTIVE').toUpperCase() === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE',
  joinDate: user.joinDate || user.createdAt || user.created_at || new Date().toISOString(),
  applications: user.applications || 0,
  permits: user.permits || 0,
  lastLogin: user.lastLogin || user.last_login || null,
});

const formatDate = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('en-US');
};

const getInitials = (name) => String(name || 'U')
  .split(' ')
  .filter(Boolean)
  .slice(0, 2)
  .map((part) => part[0])
  .join('')
  .toUpperCase();

export default function UserManagement() {
  const [users, setUsers] = useState([]);

  const [filter, setFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (data.users && Array.isArray(data.users)) {
        setUsers(data.users.map(normalizeUser));
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    if (!confirm(`Are you sure you want to ${currentStatus === 'ACTIVE' ? 'suspend' : 'activate'} this user?`)) return;
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const res = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');
      const updated = data.user || null;
      setUsers(prev => prev.map(u => u.id === userId ? (updated ? normalizeUser(updated) : { ...u, status: newStatus }) : u));
    } catch (err) {
      alert(err.message || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    try {
      const res = await fetch('/api/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete user');
      setUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      alert(err.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(u => {
    const query = searchTerm.toLowerCase();
    const matchesSearch = String(u.fullName || '').toLowerCase().includes(query) ||
                         String(u.email || '').toLowerCase().includes(query) ||
                         String(u.nic || '').toLowerCase().includes(query);
    const matchesFilter = filter === 'All' ? true : u.status === filter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'ACTIVE').length,
    suspended: users.filter(u => u.status === 'SUSPENDED').length,
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="User Management" />
      <main className={styles.mainContent}>
        {/* Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>User Management</h1>
            <p>Monitor and manage user accounts and permissions</p>
          </div>
        </div>

        {/* Statistics */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.totalIcon}`}><FaUsers /></span>
            <div>
              <strong>{stats.total}</strong>
              <span>Total Users</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.activeIcon}`}><FaUserCheck /></span>
            <div>
              <strong>{stats.active}</strong>
              <span>Active</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <span className={`${styles.statIcon} ${styles.suspendedIcon}`}><FaUserSlash /></span>
            <div>
              <strong>{stats.suspended}</strong>
              <span>Suspended</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className={styles.filtersBar}>
          <label className={styles.searchField}>
            <FaSearch />
            <input
              type="text"
              placeholder="Search by name, email, or NIC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </label>
          <label className={styles.selectField}>
            <FaFilter />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className={styles.filterSelect}>
              <option value="All">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="SUSPENDED">Suspended</option>
            </select>
          </label>
        </div>

        {/* Users Table */}
        <div className={styles.card}>
          <h3>Registered Users ({filteredUsers.length})</h3>
          {loading ? (
            <p className={styles.loading}>Loading...</p>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.usersTable}>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>NIC</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Join Date</th>
                    <th>Applications</th>
                    <th>Last Login</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className={user.status === 'SUSPENDED' ? styles.suspended : ''}>
                      <td>
                        <div className={styles.userInfo}>
                          <div className={styles.avatar}>{getInitials(user.fullName)}</div>
                          <strong>{user.fullName}</strong>
                        </div>
                      </td>
                      <td>{user.nic}</td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>{formatDate(user.joinDate)}</td>
                      <td>
                        <span className={styles.badge}>{user.applications || 0}</span>
                      </td>
                      <td>
                        <span>{formatDate(user.lastLogin)}</span>
                      </td>
                      <td>
                        <span className={user.status === 'ACTIVE' ? styles.statusActive : styles.statusSuspended}>
                          {user.status}
                        </span>
                      </td>
                      <td className={styles.actions}>
                        <button className={styles.btnView} onClick={() => setSelectedUser(user)}><FaEye /> View</button>
                        <button 
                          className={user.status === 'ACTIVE' ? styles.btnSuspend : styles.btnActivate}
                          onClick={() => handleToggleStatus(user.id, user.status)}
                        >
                          {user.status === 'ACTIVE' ? <><FaPause /> Suspend</> : <><FaPlay /> Activate</>}
                        </button>
                        <button className={styles.btnDelete} onClick={() => handleDeleteUser(user.id)}><FaTrashAlt /> Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className={styles.tableFooter}>
                <label className={styles.perPageSelect}>
                  <select defaultValue="10">
                    <option>10</option>
                    <option>25</option>
                    <option>50</option>
                  </select>
                  <span>per page</span>
                </label>
                <div className={styles.pagination}>
                  <span>{filteredUsers.length ? `1-${filteredUsers.length} of ${filteredUsers.length}` : '0 of 0'}</span>
                  <button type="button" disabled>{'<'}</button>
                  <button type="button" className={styles.currentPage}>1</button>
                  <button type="button" disabled>{'>'}</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Detail Modal */}
        {selectedUser && (
          <div className={styles.modal}>
            <div className={styles.modalContent}>
              <div className={styles.modalHeader}>
                <h2>User Profile</h2>
                <button className={styles.closeBtn} onClick={() => setSelectedUser(null)}>✕</button>
              </div>
              <div className={styles.modalBody}>
                <div className={styles.detailGrid}>
                  <div className={styles.detailItem}>
                    <span>Full Name</span>
                    <strong>{selectedUser.fullName}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>NIC</span>
                    <strong>{selectedUser.nic}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Email</span>
                    <strong>{selectedUser.email}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Phone</span>
                    <strong>{selectedUser.phone}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Join Date</span>
                    <strong>{formatDate(selectedUser.joinDate)}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Status</span>
                    <strong>{selectedUser.status}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Applications Submitted</span>
                    <strong>{selectedUser.applications}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Permits Approved</span>
                    <strong>{selectedUser.permits}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Last Login</span>
                        <strong>{formatDate(selectedUser.lastLogin)}</strong>
                  </div>
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button className={styles.btnSecondary} onClick={() => setSelectedUser(null)}>Close</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
