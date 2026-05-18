"use client";

import React, { useEffect, useState } from "react";
import { jsPDF } from 'jspdf';
import styles from "./myPermits.module.css";
import UserSidebar from "@/app/components/UserSidebar";
import { fetchApplications } from "@/lib/api";
import {
  FaBuilding,
  FaAngleLeft,
  FaAngleRight,
  FaCalendarAlt,
  FaCheckCircle,
  FaClipboardList,
  FaClock,
  FaDownload,
  FaExclamationTriangle,
  FaEye,
  FaFileAlt,
  FaIndustry,
  FaMapMarkedAlt,
  FaRedoAlt,
  FaTimes,
  FaUser,
} from "react-icons/fa";

const isVerifiedPaymentStatus = (status) => {
  const normalized = String(status || "").toUpperCase();
  return normalized === "VERIFIED" || normalized === "COMPLETED";
};

const PERMITS_PER_PAGE = 5;

const DEFAULT_CONDITIONS = [
  "This permit is valid only for the approved holder, location, activity, and period.",
  "The permit holder must follow all Divisional Secretariat instructions and applicable laws.",
  "This permit must be presented for inspection when requested by an authorized officer.",
];

const parsePermitConditions = (value) => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item || "").trim()).filter(Boolean);
  }

  const text = String(value || "").trim();
  if (!text) return DEFAULT_CONDITIONS;

  return text
    .split(/\r?\n|[;•]/)
    .map((item) => item.replace(/^[-*\d.)\s]+/, "").trim())
    .filter(Boolean);
};

const MyPermits = () => {
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPermit, setSelectedPermit] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadPermits = async () => {
      try {
        const rawUser = localStorage.getItem("user");
        if (!rawUser) return;
        const user = JSON.parse(rawUser);
        const [res, paymentsResponse] = await Promise.all([
          fetchApplications(user.id),
          fetch(`/api/payments?userId=${encodeURIComponent(user.id)}`),
        ]);
        const apps = res?.data || (Array.isArray(res) ? res : res?.applications || []);
        const paymentsJson = paymentsResponse.ok ? await paymentsResponse.json() : { payments: [] };
        const verifiedPaymentApplicationIds = new Set(
          (paymentsJson.payments || [])
            .filter((payment) => isVerifiedPaymentStatus(payment.status))
            .map((payment) => String(payment.application_id || payment.applicationId || ""))
        );
        const approvedApps = apps.filter((app) => (
          String(app.status || "").toUpperCase() === "APPROVED" &&
          verifiedPaymentApplicationIds.has(String(app.id))
        ));

        if (!mounted) return;
        setPermits(approvedApps.map((app) => {
          const issueDate = app.updatedAt || app.updated_at || app.createdAt || app.created_at || new Date().toISOString();
          const expiry = new Date(issueDate);
          expiry.setFullYear(expiry.getFullYear() + 1);
          const daysUntilExpiry = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));
          return {
            id: app.id,
            permitNumber: app.permitNo || app.permit_no || app.permitNumber || app.permit_number || `DS/${app.id}`,
            name: app.permitType || app.permit_type || app.permitName || "Permit Application",
            issueDate,
            expiryDate: app.permitExpiry || app.permit_expiry || expiry.toISOString(),
            status: daysUntilExpiry <= 0 ? "Expired" : daysUntilExpiry <= 30 ? "Expiring Soon" : "Active",
            conditions: parsePermitConditions(app.conditions),
            inspector: app.inspector || app.reviewed_by || "Divisional Secretariat",
            location: app.location || "N/A",
            holder: user.fullName || user.full_name || user.name || user.email,
            nic: user.nic || "N/A",
            address: user.address || "N/A",
          };
        }));
      } catch (error) {
        console.error("Failed to load permits", error);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadPermits();
    return () => {
      mounted = false;
    };
  }, []);

  const handleDownloadPermit = async (permit) => {
    try {
      // Request PDF from server when possible
      const response = await fetch(`/api/permits/download/${permit.id}?format=pdf`);
      if (response.ok) {
        const contentType = response.headers.get('content-type') || '';
        // If server returned a real PDF, download it. Otherwise fall back to client PDF.
        if (contentType.includes('pdf')) {
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `permit-${permit.id}.pdf`;
          document.body.appendChild(a);
          a.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(a);
          return;
        }
        // server returned HTML or other; fall through to client PDF generation
      }

      // Fallback: generate PDF client-side using jsPDF
      // helper: load image URL and convert to PNG data URL via canvas
      const loadImageDataUrl = async (url) => {
        try {
          return await new Promise((resolve) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              try {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth || img.width;
                canvas.height = img.naturalHeight || img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                resolve(canvas.toDataURL('image/png'));
              } catch {
                resolve(null);
              }
            };
            img.onerror = () => resolve(null);
            img.src = url;
          });
        } catch {
          return null;
        }
      };

      try {
        const doc = new jsPDF({ unit: 'pt', format: 'a4' });
        const w = doc.internal.pageSize.getWidth();
        let y = 60;

        // Try to load logo and add to top center
        const logoData = await loadImageDataUrl('/logo.avif');
        if (logoData) {
          const logoW = 64;
          const logoH = 64;
          doc.addImage(logoData, 'PNG', (w - logoW) / 2, 18, logoW, logoH);
          y += 40;
        }

        // Watermark
        doc.setFontSize(60);
        doc.setTextColor(220, 220, 220);
        doc.text('OFFICIAL PERMIT', w / 2 + 80, 330, { angle: -30, align: 'center' });

        // Header
        doc.setFontSize(18);
        doc.setTextColor(2, 57, 150);
        doc.setFont('helvetica', 'bold');
        doc.text('DIVISIONAL SECRETARIAT', w / 2, y, { align: 'center' });
        y += 26;
        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.text(`Official Permit for ${permit.name}`, w / 2, y, { align: 'center' });
        y += 18;

        // separator
        doc.setDrawColor(2, 57, 150);
        doc.setLineWidth(1);
        doc.line(60, y, w - 60, y);
        y += 20;

        // Permit details (two-column style)
        const leftX = 80;
        const rightX = 300;
        const lineHeight = 20;

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(0, 0, 0);
        doc.text('Permit Number:', leftX, y);
        doc.setTextColor(200, 0, 0);
        doc.setFont('helvetica', 'normal');
        doc.text(permit.permitNumber || `DS/${permit.id || '000'}`, rightX, y);
        y += lineHeight;

        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.text('Permit Holder:', leftX, y);
        doc.setFont('helvetica', 'normal');
        doc.text(permit.holder || permit.holderName || permit.holder_name || 'N/A', rightX, y);
        y += lineHeight;

        doc.setFont('helvetica', 'bold');
        doc.text('NIC Number:', leftX, y);
        doc.setFont('helvetica', 'normal');
        doc.text(permit.nic || permit.nicNumber || permit.nic_number || 'N/A', rightX, y);
        y += lineHeight;

        doc.setFont('helvetica', 'bold');
        doc.text('Address:', leftX, y);
        doc.setFont('helvetica', 'normal');
        doc.text(permit.address || permit.addr || 'N/A', rightX, y);
        y += lineHeight;

        doc.setFont(undefined, 'bold');
        doc.text('Location of Activity:', leftX, y);
        doc.setFont(undefined, 'normal');
        doc.text(permit.location || 'N/A', rightX, y);
        y += lineHeight;

        doc.setFont('helvetica', 'bold');
        doc.text('Issue Date:', leftX, y);
        doc.setFont('helvetica', 'normal');
        doc.text(permit.issueDate ? new Date(permit.issueDate).toLocaleDateString() : new Date().toLocaleDateString(), rightX, y);
        y += lineHeight;

        doc.setFont('helvetica', 'bold');
        doc.text('Expiry Date:', leftX, y);
        doc.setFont('helvetica', 'normal');
        const fallbackExpiry = new Date();
        fallbackExpiry.setFullYear(fallbackExpiry.getFullYear() + 1);
        doc.text(permit.expiryDate ? new Date(permit.expiryDate).toLocaleDateString() : fallbackExpiry.toLocaleDateString(), rightX, y);
        y += lineHeight + 10;

        // Permit conditions are part of the official permit body.
        const boxY = y;
        const conditionItems = permit.conditions?.length ? permit.conditions : DEFAULT_CONDITIONS;
        const conditionLines = conditionItems.flatMap((condition, index) => (
          doc.splitTextToSize(`${index + 1}. ${condition}`, w - 160)
        ));
        const boxHeight = Math.max(96, Math.min(170, 34 + (conditionLines.length * 13)));
        doc.setLineWidth(0.8);
        doc.setDrawColor(255, 138, 0);
        doc.setFillColor(255, 250, 240);
        doc.rect(60, boxY, w - 120, boxHeight);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(0, 0, 0);
        doc.text('Permit Conditions:', 70, boxY + 20);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text(conditionLines.slice(0, 10), 70, boxY + 39, { lineHeightFactor: 1.25 });
        y = boxY + boxHeight + 30;

        // QR placeholder and seal/signature area
        doc.setDrawColor(200);
        doc.setFillColor(245, 245, 245);
        doc.rect(70, y, 100, 80, 'FD');
        doc.setFontSize(9);
        doc.setTextColor(120);
        doc.text('QR CODE\nFOR\nVERIFICATION', 120, y + 35, { align: 'center' });

        // Seal circle
        const sealX = w - 140;
        doc.setDrawColor(220, 50, 50);
        doc.circle(sealX + 30, y + 30, 28);
        doc.setFontSize(8);
        doc.setTextColor(220, 50, 50);
        doc.text('OFFICIAL\nSEAL', sealX + 30, y + 32, { align: 'center' });

        // Authorized Officer text
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.text('Authorized Officer', sealX - 10, y + 80);
        doc.text('Divisional Secretariat Office', sealX - 10, y + 95);

        // Footer note
        doc.setFontSize(9);
        doc.setTextColor(150);
        doc.text('This is a computer-generated document. No physical signature is required for digital verification.', w / 2, 780, { align: 'center' });

        const filename = `${permit.permitNumber || 'permit'}-${permit.id}.pdf`;
        doc.save(filename);
        return;
      } catch (err) {
        console.error('Client PDF generation failed', err);
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('An error occurred while downloading the permit.');
    }
  };

  const getStatusColor = (status) => {
    if (status === "Active") return styles.statusActive;
    if (status === "Expiring Soon") return styles.statusExpiring;
    if (status === "Expired") return styles.statusExpired;
    return "";
  };

  const filteredPermits = permits.filter(
    (p) => filterStatus === "All" || p.status === filterStatus
  );
  const totalPages = Math.max(1, Math.ceil(filteredPermits.length / PERMITS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * PERMITS_PER_PAGE;
  const pageEnd = pageStart + PERMITS_PER_PAGE;
  const paginatedPermits = filteredPermits.slice(pageStart, pageEnd);

  const getPermitIcon = (permitName) => {
    if (permitName.toLowerCase().includes("land")) return FaMapMarkedAlt;
    if (permitName.toLowerCase().includes("industrial")) return FaIndustry;
    return FaBuilding;
  };

  const getPermitIconClass = (status) => {
    if (status === "Expired") return styles.expiredIcon;
    if (status === "Expiring Soon") return styles.warningIcon;
    return styles.activeIcon;
  };

  const filterOptions = [
    { label: "All" },
    { label: "Active", dotClass: styles.greenDot },
    { label: "Expiring Soon", dotClass: styles.orangeDot },
    { label: "Expired", dotClass: styles.redDot },
  ];

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerIcon}>
          <FaFileAlt />
        </div>
        <div>
          <h1>My Permits</h1>
          <p>Manage and renew your active permits</p>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.filterSection}>
          <div className={styles.statusFilters}>
            {filterOptions.map((status) => (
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
                {status.dotClass && <span className={`${styles.filterDot} ${status.dotClass}`} />}
                {status.label}
              </button>
            ))}
          </div>
          <p className={styles.resultCount}>
            {loading ? "Loading permits..." : `${filteredPermits.length} permit(s) found`}
          </p>
        </div>

        <section className={styles.permitsList}>
          {paginatedPermits.map((permit) => {
            const daysUntilExpiry = Math.ceil(
              (new Date(permit.expiryDate) - new Date()) / (1000 * 60 * 60 * 24)
            );
            const progressPercent = Math.min(
              (daysUntilExpiry / 365) * 100,
              100
            );
            const PermitIcon = getPermitIcon(permit.name);

            return (
              <div key={permit.id} className={styles.permitCard}>
                <div className={styles.cardHeader}>
                  <div className={`${styles.permitIcon} ${getPermitIconClass(permit.status)}`}>
                    <PermitIcon />
                  </div>
                  <div className={styles.permitInfo}>
                    <h3>{permit.name}</h3>
                    <p className={styles.permitNumber}>
                      {permit.permitNumber}
                    </p>
                  </div>
                  <span
                    className={`${styles.status} ${getStatusColor(
                      permit.status
                    )}`}
                  >
                    {permit.status}
                  </span>
                </div>

                <div className={styles.permitDetails}>
                  <div className={styles.detail}>
                    <span className={styles.label}><FaCalendarAlt /> Issued:</span>
                    <span className={styles.value}>
                      {new Date(permit.issueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.label}><FaCalendarAlt /> Expires:</span>
                    <span className={styles.value}>
                      {new Date(permit.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.label}><FaClock /> Days Left:</span>
                    <span className={`${styles.value} ${daysUntilExpiry <= 0 ? styles.expiredText : ""}`}>
                      {daysUntilExpiry > 0 ? daysUntilExpiry : "Expired"}
                    </span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.label}><FaUser /> Inspector:</span>
                    <span className={styles.value}>{permit.inspector}</span>
                  </div>
                </div>

                <div className={styles.progressBar}>
                  <div
                    className={styles.progress}
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>

                <div className={styles.conditions}>
                  <FaExclamationTriangle />
                  <div>
                    <strong>Conditions:</strong>
                    <ul>
                      {permit.conditions.slice(0, 3).map((condition, index) => (
                        <li key={`${permit.id}-condition-${index}`}>{condition}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className={styles.conditionSummary}>
                  <span><FaClipboardList /> {permit.conditions.length} condition(s)</span>
                  <button type="button" onClick={() => setSelectedPermit(permit)}>
                    View conditions
                  </button>
                </div>

                <div className={styles.actions}>
                  <button
                    className={styles.downloadBtn}
                    onClick={() => handleDownloadPermit(permit)}
                  >
                    <FaDownload />
                    Download Permit
                  </button>
                  <button className={styles.viewBtn} onClick={() => setSelectedPermit(permit)}>
                    <FaEye />
                    View Details
                  </button>
                  {permit.status === "Expiring Soon" && (
                    <button className={styles.renewBtn}>
                      <FaRedoAlt />
                      Renew Permit
                    </button>
                  )}
                  {permit.status === "Expired" && (
                    <button className={styles.renewBtn}>
                      <FaRedoAlt />
                      Apply for Renewal
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {!loading && filteredPermits.length === 0 && (
            <div className={styles.emptyState}>
              <FaFileAlt />
              <h2>No issued permits yet</h2>
              <p>Approved applications appear here after payment verification.</p>
            </div>
          )}
          <div className={styles.paginationFooter}>
            <p>
              Showing {filteredPermits.length ? pageStart + 1 : 0} to {Math.min(pageEnd, filteredPermits.length)} of {filteredPermits.length} permits
            </p>
            <nav className={styles.pagination} aria-label="Permits pagination">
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
      </main>

      {selectedPermit && (
        <div className={styles.modalOverlay} role="presentation" onClick={() => setSelectedPermit(null)}>
          <section
            className={styles.detailsModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="permit-details-title"
            onClick={(event) => event.stopPropagation()}
          >
            <header className={styles.modalHeader}>
              <div>
                <span className={styles.modalEyebrow}>Permit conditions</span>
                <h2 id="permit-details-title">{selectedPermit.name}</h2>
                <p>{selectedPermit.permitNumber}</p>
              </div>
              <button type="button" className={styles.closeButton} onClick={() => setSelectedPermit(null)} aria-label="Close details">
                <FaTimes />
              </button>
            </header>

            <div className={styles.modalGrid}>
              <div>
                <span>Holder</span>
                <strong>{selectedPermit.holder}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{selectedPermit.location}</strong>
              </div>
              <div>
                <span>Issued</span>
                <strong>{new Date(selectedPermit.issueDate).toLocaleDateString()}</strong>
              </div>
              <div>
                <span>Expires</span>
                <strong>{new Date(selectedPermit.expiryDate).toLocaleDateString()}</strong>
              </div>
            </div>

            <div className={styles.modalConditions}>
              <h3><FaClipboardList /> Conditions</h3>
              <ul>
                {selectedPermit.conditions.map((condition, index) => (
                  <li key={`modal-condition-${index}`}>
                    <FaCheckCircle />
                    <span>{condition}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}
      </div>
    </>
  );
};

export default MyPermits;
