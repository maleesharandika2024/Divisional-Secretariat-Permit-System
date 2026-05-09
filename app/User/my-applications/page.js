"use client";

import React, { useEffect, useMemo, useSyncExternalStore, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./myApplications.module.css";
import { fetchApplications } from "@/lib/api";
import UserSidebar from "@/app/components/UserSidebar";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaCreditCard,
  FaDownload,
  FaEye,
  FaFileAlt,
  FaHourglassHalf,
  FaRegCommentDots,
  FaSearch,
  FaTimesCircle,
} from "react-icons/fa";

const getStoredUserRaw = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("user");
};

const parseStoredUser = (rawUser) => {
  if (!rawUser) return null;
  try {
    return JSON.parse(rawUser);
  } catch (error) {
    console.error("Failed to parse user data", error);
    return null;
  }
};

const subscribeToUserStore = (callback) => {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
};

const normalizeStatus = (status) => {
  const value = String(status || "PENDING").toUpperCase();
  if (value === "APPROVED") return "Approved";
  if (value === "REJECTED") return "Rejected";
  if (value === "IN_REVIEW" || value === "IN REVIEW") return "In Review";
  return "Pending";
};

const formatDate = (date) => (date ? new Date(date).toLocaleDateString() : "N/A");

export default function MyApplications() {
  const router = useRouter();
  const rawUser = useSyncExternalStore(
    subscribeToUserStore,
    getStoredUserRaw,
    () => null
  );
  const currentUser = useMemo(() => parseStoredUser(rawUser), [rawUser]);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedApp, setSelectedApp] = useState(null);
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    if (!currentUser) {
      router.push("/User/Login");
      return;
    }

    if (currentUser.role === "STAFF") {
      router.push("/staff/add-application");
    }
  }, [currentUser, router]);

  useEffect(() => {
    if (!currentUser) return;

    const load = async () => {
      try {
        const res = await fetchApplications(currentUser.id);
        const apps = res?.data || (Array.isArray(res) ? res : res?.applications || []);
        const mapped = apps.map((app) => ({
          id: app.id,
          refNumber: app.id,
          permitName: app.permitType || app.permit_name || app.permitName || "Application",
          status: normalizeStatus(app.status),
          submittedDate: app.createdAt || app.created_at || null,
          approvalDate: app.updatedAt || app.updated_at || null,
          processingDays: app.processingDays || app.processing_days || "",
          permitExpiry: app.permitExpiry || app.permit_expiry || null,
          fee: app.fee || null,
          permitNumber: app.permitNumber || app.permit_number || null,
          documents: app.documents || [],
          remarks: app.description || app.remarks || "",
        }));
        setApplications(mapped.reverse());
      } catch (error) {
        console.error("Failed to load applications", error);
      }
    };

    load();
  }, [currentUser]);

  const handleDownloadPermit = async (appId) => {
    try {
      const response = await fetch(`/api/permits/download/${appId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `permit-${appId}.html`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert("Failed to download permit. Please try again.");
      }
    } catch (error) {
      console.error("Download error:", error);
      alert("An error occurred while downloading the permit.");
    }
  };

  const statusOptions = [
    { label: "All" },
    { label: "Approved", icon: FaCheckCircle },
    { label: "Pending", icon: FaClock },
    { label: "In Review", icon: FaHourglassHalf },
    { label: "Rejected", icon: FaTimesCircle },
  ];

  const filteredApplications = applications.filter((app) => {
    const matchesStatus = filterStatus === "All" || app.status === filterStatus;
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      String(app.refNumber || "").toLowerCase().includes(query) ||
      String(app.permitName || "").toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status) => {
    if (status === "Approved") return styles.statusApproved;
    if (status === "Pending") return styles.statusPending;
    if (status === "In Review") return styles.statusInReview;
    if (status === "Rejected") return styles.statusRejected;
    return "";
  };

  const getAppIconClass = (status) => {
    if (status === "Approved") return styles.approvedIcon;
    if (status === "Rejected") return styles.rejectedIcon;
    if (status === "In Review") return styles.reviewIcon;
    return styles.pendingIcon;
  };

  if (!currentUser || currentUser.role === "STAFF") return null;

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerIcon}>
            <FaFileAlt />
          </div>
          <div>
            <h1>My Applications</h1>
            <p>View and track all your permit applications</p>
          </div>
        </header>

        <main className={styles.main}>
          <section className={styles.filterSection}>
            <div className={styles.searchBox}>
              <input
                type="text"
                placeholder="Search by application ID or permit name..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className={styles.searchInput}
              />
              <FaSearch />
            </div>

            <div className={styles.statusFilters}>
              {statusOptions.map((status) => {
                const Icon = status.icon;
                return (
                  <button
                    key={status.label}
                    className={`${styles.statusBtn} ${
                      filterStatus === status.label ? styles.active : ""
                    }`}
                    onClick={() => setFilterStatus(status.label)}
                  >
                    {Icon && <Icon />}
                    {status.label}
                  </button>
                );
              })}
            </div>

            <p className={styles.resultCount}>
              {filteredApplications.length} application(s) found
            </p>
          </section>

          {filteredApplications.length > 0 ? (
            <section className={styles.applicationsList}>
              {filteredApplications.map((app) => (
                <article key={app.id} className={styles.appCard}>
                  <div className={styles.cardTop}>
                    <div className={`${styles.appIcon} ${getAppIconClass(app.status)}`}>
                      <FaFileAlt />
                    </div>
                    <div className={styles.appInfo}>
                      <h3>{app.permitName}</h3>
                      <p className={styles.refNumber}>{app.refNumber}</p>
                    </div>
                    <span className={`${styles.status} ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>

                  <div className={styles.timeline}>
                    <div className={styles.timelineItem}>
                      <span className={styles.label}>
                        <FaCalendarAlt /> Submitted:
                      </span>
                      <span className={styles.value}>{formatDate(app.submittedDate)}</span>
                    </div>
                    <div className={styles.timelineItem}>
                      <span className={styles.label}>
                        <FaHourglassHalf /> Processing:
                      </span>
                      <span className={styles.value}>{app.processingDays} days</span>
                    </div>
                    {app.approvalDate && (
                      <div className={styles.timelineItem}>
                        <span className={styles.label}>
                          <FaCheckCircle /> Decision:
                        </span>
                        <span className={styles.value}>{formatDate(app.approvalDate)}</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.details}>
                    <div className={styles.detailItem}>
                      <span className={styles.label}>
                        <FaCreditCard /> Fee Paid:
                      </span>
                      <span className={styles.value}>
                        LKR{" "}
                        {app.fee !== undefined && app.fee !== null
                          ? Number(app.fee).toLocaleString()
                          : "0"}
                      </span>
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
                        <span className={styles.value}>{formatDate(app.permitExpiry)}</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.remarks}>
                    <FaRegCommentDots />
                    <div>
                      <strong>Remarks:</strong>
                      <p>{app.remarks || "No remarks available"}</p>
                    </div>
                  </div>

                  <div className={styles.actions}>
                    <button
                      className={styles.viewBtn}
                      onClick={() => setSelectedApp(selectedApp === app.id ? null : app.id)}
                    >
                      <FaEye />
                      {selectedApp === app.id ? "Hide Details" : "View Full Details"}
                    </button>
                    {app.status === "Approved" && (
                      <button
                        className={styles.downloadBtn}
                        onClick={() => handleDownloadPermit(app.id)}
                      >
                        <FaDownload />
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
                          {app.documents.length > 0 ? (
                            app.documents.map((doc, index) => <li key={index}>{doc}</li>)
                          ) : (
                            <li>No documents listed</li>
                          )}
                        </ul>
                      </div>
                      <div className={styles.detailNotes}>
                        <h4>Application Notes</h4>
                        <p>{app.remarks || "No notes available"}</p>
                      </div>
                    </div>
                  )}
                </article>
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
}
