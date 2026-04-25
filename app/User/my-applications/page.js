"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import styles from "./myApplications.module.css";
import UserSidebar from "@/app/components/UserSidebar";

const MyApplications = () => {
  const router = useRouter();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
      router.push('/User/Login');
      return;
    }

    const currentUser = JSON.parse(rawUser);
    if (currentUser.role === 'STAFF') {
      router.push('/staff/add-application');
      return;
    }

    setAllowed(true);
  }, [router]);

  const [filterStatus, setFilterStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApp, setSelectedApp] = useState(null);

  const handleDownloadPermit = async (appId) => {
    try {
      const response = await fetch(`/api/permits/download/${appId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `permit-${appId}.html`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Failed to download permit. Please try again.');
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('An error occurred while downloading the permit.');
    }
  };

  const [applications, setApplications] = useState([
    {
      id: 1,
      refNumber: "APP-2026-001",
      permitName: "Residential Building Permit",
      status: "Approved",
      submittedDate: "2026-03-15",
      approvalDate: "2026-04-05",
      processingDays: 21,
      permitExpiry: "2027-04-05",
      fee: 5000,
      permitNumber: "PERMIT-RES-2026-001",
      documents: ["Site plan", "Design drawings", "Ownership proof"],
      remarks: "Approved without amendments",
    },
    {
      id: 2,
      refNumber: "APP-2026-002",
      permitName: "Commercial License",
      status: "Pending",
      submittedDate: "2026-04-01",
      approvalDate: null,
      processingDays: 14,
      permitExpiry: null,
      fee: 8000,
      permitNumber: null,
      documents: ["Business plan", "Company reg"],
      remarks: "Under review by admin department",
    },
    {
      id: 3,
      refNumber: "APP-2026-003",
      permitName: "Environmental Clearance",
      status: "In Review",
      submittedDate: "2026-03-20",
      approvalDate: null,
      processingDays: 16,
      permitExpiry: null,
      fee: 12000,
      permitNumber: null,
      documents: ["Impact report", "Site photos"],
      remarks: "Awaiting field inspection by environmental officer",
    },
    {
      id: 4,
      refNumber: "APP-2026-004",
      permitName: "Trade License",
      status: "Rejected",
      submittedDate: "2026-02-10",
      approvalDate: "2026-03-01",
      processingDays: 19,
      permitExpiry: null,
      fee: 3000,
      permitNumber: null,
      documents: ["Shop reg", "Tax docs"],
      remarks: "Rejection: Incomplete documentation. Please resubmit with all required papers.",
    },
    {
      id: 5,
      refNumber: "APP-2026-005",
      permitName: "Land Use Conversion",
      status: "Approved",
      submittedDate: "2026-02-15",
      approvalDate: "2026-03-20",
      processingDays: 33,
      permitExpiry: "2027-03-20",
      fee: 20000,
      permitNumber: "PERMIT-LAND-2026-005",
      documents: ["Land deed", "Use proposal"],
      remarks: "Approved with conditions: Submit quarterly compliance reports",
    },
  ]);

  const statuses = ["All", "Approved", "Pending", "In Review", "Rejected"];

  const filteredApplications = applications.filter((app) => {
    const matchesStatus = filterStatus === "All" || app.status === filterStatus;
    const matchesSearch =
      app.refNumber.includes(searchTerm) || app.permitName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return styles.statusApproved;
      case "Pending":
        return styles.statusPending;
      case "In Review":
        return styles.statusInReview;
      case "Rejected":
        return styles.statusRejected;
      default:
        return "";
    }
  };

  if (!allowed) return null;

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
        <header className={styles.header}>
          <h1>My Applications</h1>
          <p>View and track all your permit applications</p>
        </header>

      <main className={styles.main}>
        {/* Filters */}
        <section className={styles.filterSection}>
          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder="Search by application ID or permit name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
            />
          </div>

          <div className={styles.statusFilters}>
            {statuses.map((status) => (
              <button
                key={status}
                className={`${styles.statusBtn} ${filterStatus === status ? styles.active : ""}`}
                onClick={() => setFilterStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>

          <p className={styles.resultCount}>{filteredApplications.length} applications found</p>
        </section>

        {/* Applications List or Empty State */}
        {filteredApplications.length > 0 ? (
          <section className={styles.applicationsList}>
            {filteredApplications.map((app) => (
              <div key={app.id} className={styles.appCard}>
                <div className={styles.cardTop}>
                  <div className={styles.appInfo}>
                    <h3>{app.permitName}</h3>
                    <p className={styles.refNumber}>{app.refNumber}</p>
                  </div>
                  <span className={`${styles.status} ${getStatusColor(app.status)}`}>{app.status}</span>
                </div>

                <div className={styles.timeline}>
                  <div className={styles.timelineItem}>
                    <span className={styles.label}>Submitted:</span>
                    <span className={styles.value}>{new Date(app.submittedDate).toLocaleDateString()}</span>
                  </div>
                  {app.approvalDate && (
                    <div className={styles.timelineItem}>
                      <span className={styles.label}>Decision:</span>
                      <span className={styles.value}>{new Date(app.approvalDate).toLocaleDateString()}</span>
                    </div>
                  )}
                  <div className={styles.timelineItem}>
                    <span className={styles.label}>Processing:</span>
                    <span className={styles.value}>{app.processingDays} days</span>
                  </div>
                </div>

                <div className={styles.details}>
                  <div className={styles.detailItem}>
                    <span className={styles.label}>Fee Paid:</span>
                    <span className={styles.value}>LKR {app.fee.toLocaleString()}</span>
                  </div>
                  {app.permitNumber && (
                    <div className={styles.detailItem}>
                      <span className={styles.label}>Permit #:</span>
                      <span className={styles.value}>{app.permitNumber}</span>
                    </div>
                  )}
                  {app.permitExpiry && (
                    <div className={styles.detailItem}>
                      <span className={styles.label}>Expires:</span>
                      <span className={styles.value}>{new Date(app.permitExpiry).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                <div className={styles.remarks}>
                  <strong>Remarks:</strong>
                  <p>{app.remarks}</p>
                </div>

                <div className={styles.actions}>
                  <button
                    className={styles.viewBtn}
                    onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                  >
                    {selectedApp === app.id ? "Hide Details" : "View Full Details"}
                  </button>
                  {app.status === "Approved" && (
                    <button
                      className={styles.downloadBtn}
                      onClick={() => handleDownloadPermit(app.id)}
                    >
                      Download Permit
                    </button>
                  )}
                  {app.status === "Rejected" && (
                    <button className={styles.reapplyBtn}>Reapply</button>
                  )}
                </div>
                {selectedApp === app.id && (
                  <div className={styles.expandedDetails}>
                    <div className={styles.documents}>
                      <h4>Submitted Documents</h4>
                      <ul>
                        {app.documents.map((doc, index) => (
                          <li key={index}>{doc}</li>
                        ))}
                      </ul>
                    </div>
                    <div className={styles.detailNotes}>
                      <h4>Application Notes</h4>
                      <p>{app.remarks}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </section>
        ) : (
          <div className={styles.noResults}>
            <p>No applications found matching your search criteria.</p>
          </div>
        )}
      </main>
      </div>
    </>
  );
};

export default MyApplications;
