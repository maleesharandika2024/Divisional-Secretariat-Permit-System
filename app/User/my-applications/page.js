"use client";

import React, { useEffect, useMemo, useSyncExternalStore, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./myApplications.module.css";
import { fetchApplications } from "@/lib/api";
import { formatApplicationId } from "@/lib/application-id";
import UserSidebar from "@/app/components/UserSidebar";
import {
  FaCalendarAlt,
  FaCheckCircle,
  FaClock,
  FaCreditCard,
  FaAngleLeft,
  FaAngleRight,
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
const APPLICATIONS_PER_PAGE = 5;

const parseApplicationResponses = (description) => {
  if (Array.isArray(description)) return description;
  if (typeof description !== "string") return [];

  try {
    const parsed = JSON.parse(description);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const formatRemarks = (app) => {
  const directRemark = app.rejection_reason || app.rejectionReason || app.notes || app.remarks;
  if (directRemark) return directRemark;

  const responses = parseApplicationResponses(app.description);
  const reasonField = responses.find((field) => (
    field.type !== "file" &&
    /reason|description|request|purpose/i.test(field.label || "") &&
    String(field.value || "").trim()
  ));

  if (reasonField?.value) return reasonField.value;
  if (!responses.length && app.description) return app.description;
  return "No remarks available";
};

const formatDocument = (document) => {
  if (typeof document === "string") return document;
  if (!document || typeof document !== "object") return "Document";

  const label = document.label || document.name || document.type || "Document";
  const value = document.value || document.fileName || document.filename || document.url || "";
  return value ? `${label}: ${value}` : label;
};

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
  const [currentPage, setCurrentPage] = useState(1);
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
          refNumber: formatApplicationId(app.id),
          permitName: app.permitType || app.permit_name || app.permitName || "Application",
          status: normalizeStatus(app.status),
          submittedDate: app.createdAt || app.created_at || null,
          approvalDate: app.updatedAt || app.updated_at || null,
          processingDays: app.processingDays || app.processing_days || "",
          permitExpiry: app.permitExpiry || app.permit_expiry || null,
          fee: app.fee || null,
          permitNumber: app.permitNumber || app.permit_number || null,
          documents: app.documents || [],
          remarks: formatRemarks(app),
        }));
        setApplications(mapped.reverse());
      } catch (error) {
        console.error("Failed to load applications", error);
      }
    };

    load();
  }, [currentUser]);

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
  const totalPages = Math.max(1, Math.ceil(filteredApplications.length / APPLICATIONS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * APPLICATIONS_PER_PAGE;
  const pageEnd = pageStart + APPLICATIONS_PER_PAGE;
  const paginatedApplications = filteredApplications.slice(pageStart, pageEnd);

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
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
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
                    onClick={() => {
                      setFilterStatus(status.label);
                      setCurrentPage(1);
                    }}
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
              {paginatedApplications.map((app) => (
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
                            app.documents.map((doc, index) => <li key={index}>{formatDocument(doc)}</li>)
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
              <div className={styles.paginationFooter}>
                <p>
                  Showing {filteredApplications.length ? pageStart + 1 : 0} to {Math.min(pageEnd, filteredApplications.length)} of {filteredApplications.length} applications
                </p>
                <nav className={styles.pagination} aria-label="Applications pagination">
                  <button type="button" onClick={() => setCurrentPage(1)} disabled={safeCurrentPage === 1}>
                    <FaAngleLeft /><FaAngleLeft />
                  </button>
                  <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safeCurrentPage === 1}>
                    <FaAngleLeft />
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={safeCurrentPage === page ? styles.currentPage : ""}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button type="button" onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))} disabled={safeCurrentPage === totalPages}>
                    <FaAngleRight />
                  </button>
                  <button type="button" onClick={() => setCurrentPage(totalPages)} disabled={safeCurrentPage === totalPages}>
                    <FaAngleRight /><FaAngleRight />
                  </button>
                </nav>
              </div>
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
