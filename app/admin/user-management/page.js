"use client"
import { useEffect, useState } from "react";
import styles from "./userManagement.module.css";
import AdminSidebar from "../../components/AdminSidebar";

export default function UserManagement() {
  const [users, setUsers] = useState([
    { id: 1, fullName: 'John Silva', nic: '123456789V', email: 'john.silva@mail.com', phone: '0771234567', status: 'ACTIVE', joinDate: '2023-06-15', applications: 5, permits: 2, lastLogin: '2024-04-14', verified: true },
    { id: 2, fullName: 'Maria fernand', nic: '234567890X', email: 'maria.f@mail.com', phone: '0772345678', status: 'ACTIVE', joinDate: '2023-09-22', applications: 8, permits: 3, lastLogin: '2024-04-13', verified: true },
    { id: 3, fullName: 'Ravi Kumar', nic: '345678901Y', email: 'ravi.k@mail.com', phone: '0773456789', status: 'SUSPENDED', joinDate: '2023-03-05', applications: 2, permits: 0, lastLogin: '2024-02-15', verified: false },
    { id: 4, fullName: 'Anna Williams', nic: '456789012Z', email: 'anna.w@mail.com', phone: '0774567890', status: 'ACTIVE', joinDate: '2023-11-10', applications: 3, permits: 1, lastLogin: '2024-04-14', verified: true },
  ]);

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
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to fetch users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = (userId, currentStatus) => {
    if (confirm(`Are you sure you want to ${currentStatus === 'ACTIVE' ? 'suspend' : 'activate'} this user?`)) {
      setUsers(users.map(u => 
        u.id === userId ? { ...u, status: currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' } : u
      ));
    }
  };

  const handleDeleteUser = (userId) => {
    if (confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      setUsers(users.filter(u => u.id !== userId));
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.nic.includes(searchTerm);
    const matchesFilter = filter === 'All' ? true : u.status === filter;
    return matchesSearch && matchesFilter;
  });

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'ACTIVE').length,
    suspended: users.filter(u => u.status === 'SUSPENDED').length,
    verified: users.filter(u => u.verified).length,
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
            <strong>{stats.total}</strong>
            <span>Total Users</span>
          </div>
          <div className={styles.statCard}>
            <strong>{stats.active}</strong>
            <span>Active</span>
          </div>
          <div className={styles.statCard}>
            <strong>{stats.suspended}</strong>
            <span>Suspended</span>
          </div>
          <div className={styles.statCard}>
            <strong>{stats.verified}</strong>
            <span>Verified</span>
          </div>
        </div>

        {/* Filters */}
        <div className={styles.filtersBar}>
          <input 
            type="text"
            placeholder="Search by name, email, or NIC..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className={styles.filterSelect}>
            <option value="All">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
          <button className={styles.exportBtn}>📥 Export CSV</button>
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
                    <th>Verified</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className={user.status === 'SUSPENDED' ? styles.suspended : ''}>
                      <td>
                        <div className={styles.userInfo}>
                          <div className={styles.avatar}>{user.fullName.split(' ').map(s => s[0]).join('')}</div>
                          <strong>{user.fullName}</strong>
                        </div>
                      </td>
                      <td>{user.nic}</td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>{new Date(user.joinDate).toLocaleDateString()}</td>
                      <td>
                        <span className={styles.badge}>{user.applications || 0}</span>
                      </td>
                      <td>
                        <span className={user.verified ? styles.verified : styles.unverified}>
                          {user.verified ? '✓ Yes' : '✗ No'}
                        </span>
                      </td>
                      <td>
                        <span className={user.status === 'ACTIVE' ? styles.statusActive : styles.statusSuspended}>
                          {user.status}
                        </span>
                      </td>
                      <td className={styles.actions}>
                        <button className={styles.btnView} onClick={() => setSelectedUser(user)}>View</button>
                        <button 
                          className={styles.btnToggle}
                          onClick={() => handleToggleStatus(user.id, user.status)}
                        >
                          {user.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                        <button className={styles.btnDelete} onClick={() => handleDeleteUser(user.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
                    <strong>{new Date(selectedUser.joinDate).toLocaleDateString()}</strong>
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
                    <strong>{new Date(selectedUser.lastLogin).toLocaleDateString()}</strong>
                  </div>
                  <div className={styles.detailItem}>
                    <span>Email Verified</span>
                    <strong>{selectedUser.verified ? 'Yes ✓' : 'No ✗'}</strong>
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
