"use client";

import React, { useEffect, useState } from "react";
import { jsPDF } from 'jspdf';
import styles from "./myPermits.module.css";
import UserSidebar from "@/app/components/UserSidebar";
import { fetchApplications } from "@/lib/api";
import {
  FaBuilding,
  FaCalendarAlt,
  FaClock,
  FaDownload,
  FaExclamationTriangle,
  FaEye,
  FaFileAlt,
  FaIndustry,
  FaMapMarkedAlt,
  FaRedoAlt,
  FaUser,
} from "react-icons/fa";

const MyPermits = () => {
  const [filterStatus, setFilterStatus] = useState("All");
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadPermits = async () => {
      try {
        const rawUser = localStorage.getItem("user");
        if (!rawUser) return;
        const user = JSON.parse(rawUser);
        const res = await fetchApplications(user.id);
        const apps = res?.data || (Array.isArray(res) ? res : res?.applications || []);
        const approvedApps = apps.filter((app) => String(app.status || "").toUpperCase() === "APPROVED");

        if (!mounted) return;
        setPermits(approvedApps.map((app) => {
          const issueDate = app.updatedAt || app.updated_at || app.createdAt || app.created_at || new Date().toISOString();
          const expiry = new Date(issueDate);
          expiry.setFullYear(expiry.getFullYear() + 1);
          const daysUntilExpiry = Math.ceil((expiry - new Date()) / (1000 * 60 * 60 * 24));
          return {
            id: app.id,
            permitNumber: app.permitNumber || app.permit_number || `DS/${app.id}`,
            name: app.permitType || app.permit_type || app.permitName || "Permit Application",
            issueDate,
            expiryDate: app.permitExpiry || app.permit_expiry || expiry.toISOString(),
            status: daysUntilExpiry <= 0 ? "Expired" : daysUntilExpiry <= 30 ? "Expiring Soon" : "Active",
            conditions: app.conditions || app.description || "None",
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

        // Terms & Conditions box
        const boxY = y;
        const boxHeight = 80;
        doc.setLineWidth(0.8);
        doc.setDrawColor(150);
        doc.setLineDash([3, 3], 0);
        doc.rect(60, boxY, w - 120, boxHeight);
        doc.setLineDash([], 0);
        doc.setFont(undefined, 'bold');
        doc.text('Terms & Conditions:', 70, boxY + 18);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);
        const terms = permit.conditions || 'This permit is only valid for the specified location and time. The holder must comply with environmental regulations of the Divisional Secretariat.';
        doc.text(terms, 70, boxY + 36, { maxWidth: w - 160 });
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
                onClick={() => setFilterStatus(status.label)}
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
          {filteredPermits.map((permit) => {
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

                {permit.conditions !== "None" && (
                  <div className={styles.conditions}>
                    <FaExclamationTriangle />
                    <div>
                      <strong>Conditions:</strong>
                      <p>{permit.conditions}</p>
                    </div>
                  </div>
                )}

                <div className={styles.actions}>
                  <button
                    className={styles.downloadBtn}
                    onClick={() => handleDownloadPermit(permit)}
                  >
                    <FaDownload />
                    Download Permit
                  </button>
                  <button className={styles.viewBtn}>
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
        </section>
      </main>
      </div>
    </>
  );
};

export default MyPermits;
