"use client"
import { useEffect, useState } from "react";
import AdminSidebar from "@/app/components/AdminSidebar";
import styles from "./adminDashboard.module.css";

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalApplications: 12450,
    approvedPermits: 9320,
    pendingRequests: 1280,
    rejectedApplications: 187,
    registeredUsers: 1345,
    activeStaff: 124,
    systemHealth: 98,
    revenueThisMonth: 254800,
    averageProcessingTime: 3.2,
    permitCategoriesActive: 8,
    expiredPermits: 52,
    systemAlerts: 5,
  });

  const [recentActivities] = useState([
    { type: 'application', title: 'New Application Submitted', description: 'A. Fernando submitted Tree Felling permit for Kandy region.', time: '15 min ago', icon: '📄', color: '#1976d2' },
    { type: 'staff', title: 'Staff Member Added', description: 'Officer K. Perera registered to Mining Inspection team.', time: '1 hour ago', icon: '👔', color: '#28a745' },
    { type: 'approved', title: 'Permit Approved', description: '2 Water Usage permits approved for Colombo district.', time: '3 hours ago', icon: '✅', color: '#28a745' },
    { type: 'payment', title: 'Payment Received', description: 'LKR 125,000 payment received for Land Development permit.', time: '5 hours ago', icon: '💰', color: '#ffc107' },
    { type: 'inspection', title: 'Inspection Completed', description: 'Field inspection completed for Mining site (Kurunegala).', time: '2 days ago', icon: '📋', color: '#6c757d' },
    { type: 'user', title: 'User Account Suspended', description: 'Account suspended due to multiple rejected applications.', time: '3 days ago', icon: '⚠️', color: '#dc3545' },
  ]);

  const [systemMetrics] = useState([
    { label: 'Average Processing Time', value: '3.2 days', change: '-0.5 days', positive: true },
    { label: 'System Uptime', value: '99.8%', change: '+0.2%', positive: true },
    { label: 'Staff Efficiency', value: '94%', change: '+2%', positive: true },
    { label: 'User Satisfaction', value: '4.6/5.0', change: '+0.3', positive: true },
  ]);

  const [revenueData] = useState([
    { month: 'Jan', revenue: 185000, permits: 45 },
    { month: 'Feb', revenue: 195000, permits: 52 },
    { month: 'Mar', revenue: 225000, permits: 58 },
    { month: 'Apr', revenue: 240000, permits: 61 },
    { month: 'May', revenue: 254800, permits: 68 },
    { month: 'Jun', revenue: 268000, permits: 72 },
  ]);

  const [topStaff] = useState([
    { name: 'K. Perera', role: 'Inspector', processed: 156, efficiency: '96%' },
    { name: 'R. Silva', role: 'Officer', processed: 142, efficiency: '92%' },
    { name: 'A. Kumar', role: 'Supervisor', processed: 138, efficiency: '89%' },
    { name: 'M. De Silva', role: 'Inspector', processed: 125, efficiency: '91%' },
  ]);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [usersRes, appsRes, permitsRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/applications'),
        fetch('/api/permits')
      ]);

      const usersData = await usersRes.json();
      const appsData = await appsRes.json();
      const permitsData = await permitsRes.json();

      const users = Array.isArray(usersData.users) ? usersData.users : [];
      const apps = Array.isArray(appsData.applications) ? appsData.applications : [];
      const permits = Array.isArray(permitsData.permits) ? permitsData.permits : [];

      setStats(prev => ({
        ...prev,
        totalApplications: apps.length || 12450,
        approvedPermits: apps.filter(a => a.status === 'APPROVED').length || 9320,
        pendingRequests: apps.filter(a => a.status === 'PENDING').length || 1280,
        rejectedApplications: apps.filter(a => a.status === 'REJECTED').length || 187,
        registeredUsers: users.length || 1345,
        permitCategoriesActive: permits.length || 8,
      }));
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className={styles.wrapper}>
      <AdminSidebar active="dashboard" />

      <main className={styles.mainContent}>
        {/* Page Header */}
        <div className={styles.pageHeader}>
          <div>
            <h1>Admin Dashboard</h1>
            <p>System overview and management control panel</p>
          </div>
          <div className={styles.dateRange}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
        </div>

        {/* Key Performance Indicators */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon} style={{ backgroundColor: '#e3f2fd' }}>📋</div>
            <div className={styles.kpiContent}>
              <h3>{stats.totalApplications.toLocaleString()}</h3>
              <p>Total Applications</p>
            </div>
            <span className={styles.kpiTrend}>+8.5%</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon} style={{ backgroundColor: '#e8f5e9' }}>✅</div>
            <div className={styles.kpiContent}>
              <h3>{stats.approvedPermits.toLocaleString()}</h3>
              <p>Approved Permits</p>
            </div>
            <span className={styles.kpiTrend}>+12.2%</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon} style={{ backgroundColor: '#fff3e0' }}>⏳</div>
            <div className={styles.kpiContent}>
              <h3>{stats.pendingRequests.toLocaleString()}</h3>
              <p>Pending Requests</p>
            </div>
            <span className={styles.kpiTrend}>-2.1%</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon} style={{ backgroundColor: '#fce4ec' }}>💰</div>
            <div className={styles.kpiContent}>
              <h3>LKR {(stats.revenueThisMonth / 1000).toFixed(0)}K</h3>
              <p>Revenue This Month</p>
            </div>
            <span className={styles.kpiTrend}>+18.3%</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon} style={{ backgroundColor: '#f3e5f5' }}>👥</div>
            <div className={styles.kpiContent}>
              <h3>{stats.registeredUsers.toLocaleString()}</h3>
              <p>Registered Users</p>
            </div>
            <span className={styles.kpiTrend}>+5.7%</span>
          </div>

          <div className={styles.kpiCard}>
            <div className={styles.kpiIcon} style={{ backgroundColor: '#e0f2f1' }}>📊</div>
            <div className={styles.kpiContent}>
              <h3>{stats.systemHealth}%</h3>
              <p>System Health</p>
            </div>
            <span className={styles.kpiTrend} style={{ color: '#28a745' }}>✓</span>
          </div>
        </div>

        {/* Main Grid */}
        <div className={styles.mainGrid}>
          {/* Left Column */}
          <div className={styles.leftColumn}>
            {/* Revenue Trend Chart */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3>Revenue Trend (Monthly)</h3>
                <select className={styles.filterSelect}>
                  <option>Last 6 Months</option>
                  <option>Last 12 Months</option>
                  <option>This Year</option>
                </select>
              </div>
              <div className={styles.chartContainer}>
                <svg viewBox="0 0 600 250" className={styles.lineChart}>
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" style={{ stopColor: '#1976d2', stopOpacity: 0.3 }} />
                      <stop offset="100%" style={{ stopColor: '#1976d2', stopOpacity: 0 }} />
                    </linearGradient>
                  </defs>
                  <polyline points="50,180 120,140 190,120 260,100 330,90 400,80 470,70 540,60" fill="none" stroke="#1976d2" strokeWidth="3" />
                  <polygon points="50,180 120,140 190,120 260,100 330,90 400,80 470,70 540,60 540,220 470,220 400,220 330,220 260,220 190,220 120,220 50,220" fill="url(#gradient)" opacity="0.5" />
                  {revenueData.map((data, i) => (
                    <circle key={i} cx={50 + i * 70} cy={180 - (data.revenue - 180000) / 1000} r="4" fill="#1976d2" />
                  ))}
                </svg>
                <div className={styles.chartLegend}>
                  <span>Revenue Trend  |  Permits Processed</span>
                </div>
              </div>
            </div>

            {/* Recent Activities */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3>Recent System Activities</h3>
                <a href="/admin/audit-logs" className={styles.viewAll}>View All →</a>
              </div>
              <div className={styles.activitiesList}>
                {recentActivities.map((activity, idx) => (
                  <div key={idx} className={styles.activityItem}>
                    <div className={styles.activityBadge} style={{ backgroundColor: activity.color + '20', color: activity.color }}>
                      {activity.icon}
                    </div>
                    <div className={styles.activityContent}>
                      <h4>{activity.title}</h4>
                      <p>{activity.description}</p>
                    </div>
                    <span className={styles.activityTime}>{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className={styles.rightColumn}>
            {/* System Metrics */}
            <div className={styles.card}>
              <h3>System Performance Metrics</h3>
              <div className={styles.metricsGrid}>
                {systemMetrics.map((metric, idx) => (
                  <div key={idx} className={styles.metricItem}>
                    <p className={styles.metricLabel}>{metric.label}</p>
                    <h4 className={styles.metricValue}>{metric.value}</h4>
                    <span className={styles.metricChange} style={{ color: metric.positive ? '#28a745' : '#dc3545' }}>
                      {metric.change}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Performing Staff */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h3>Top Performing Staff</h3>
                <a href="/admin/staff-management" className={styles.viewAll}>Manage →</a>
              </div>
              <div className={styles.staffList}>
                {topStaff.map((staff, idx) => (
                  <div key={idx} className={styles.staffItem}>
                    <div className={styles.staffInfo}>
                      <div className={styles.staffAvatar}>{staff.name.split(' ').map(s => s[0]).join('')}</div>
                      <div>
                        <h4>{staff.name}</h4>
                        <p>{staff.role}</p>
                      </div>
                    </div>
                    <div className={styles.staffStats}>
                      <div className={styles.stat}>
                        <span>{staff.processed}</span>
                        <p>Processed</p>
                      </div>
                      <div className={styles.stat}>
                        <span>{staff.efficiency}</span>
                        <p>Efficiency</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* System Alerts */}
            <div className={styles.card}>
              <h3>System Alerts & Status</h3>
              <div className={styles.alertsList}>
                <div className={styles.alertItem} style={{ borderLeft: '4px solid #28a745' }}>
                  <span className={styles.alertIcon}>✓</span>
                  <div>
                    <strong>All Services Operational</strong>
                    <p>All system components running normally</p>
                  </div>
                </div>
                <div className={styles.alertItem} style={{ borderLeft: '4px solid #ffc107' }}>
                  <span className={styles.alertIcon}>!</span>
                  <div>
                    <strong>{stats.systemAlerts} Pending Approvals</strong>
                    <p>Require administrative review</p>
                  </div>
                </div>
                <div className={styles.alertItem} style={{ borderLeft: '4px solid #17a2b8' }}>
                  <span className={styles.alertIcon}>i</span>
                  <div>
                    <strong>Database Backup Completed</strong>
                    <p>Last backup: Today at 2:00 AM</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={styles.card}>
              <h3>Quick Actions</h3>
              <div className={styles.quickActionsGrid}>
                <button className={styles.quickActionBtn}>
                  <span>👥</span>
                  <div>
                    <strong>Manage Users</strong>
                    <small>Review & manage accounts</small>
                  </div>
                </button>
                <button className={styles.quickActionBtn}>
                  <span>👔</span>
                  <div>
                    <strong>Manage Staff</strong>
                    <small>Staff assignments & roles</small>
                  </div>
                </button>
                <button className={styles.quickActionBtn}>
                  <span>📊</span>
                  <div>
                    <strong>View Reports</strong>
                    <small>Advanced analytics & data</small>
                  </div>
                </button>
                <button className={styles.quickActionBtn}>
                  <span>⚙️</span>
                  <div>
                    <strong>System Settings</strong>
                    <small>Configuration & preferences</small>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

