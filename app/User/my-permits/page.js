"use client";

import React, { useState } from "react";
import styles from "./myPermits.module.css";
import UserSidebar from "@/app/components/UserSidebar";

const MyPermits = () => {
  const [filterStatus, setFilterStatus] = useState("All");
  const [permits, setPermits] = useState([
    {
      id: 1,
      permitNumber: "PERMIT-RES-2026-001",
      name: "Residential Building Permit",
      issueDate: "2026-04-05",
      expiryDate: "2027-04-05",
      status: "Active",
      conditions: "None",
      inspector: "S.M. Perera",
    },
    {
      id: 2,
      permitNumber: "PERMIT-LAND-2026-005",
      name: "Land Use Conversion",
      issueDate: "2026-03-20",
      expiryDate: "2027-03-20",
      status: "Active",
      conditions: "Submit quarterly compliance reports",
      inspector: "A.K. Fernando",
    },
    {
      id: 3,
      permitNumber: "PERMIT-OLD-2023-001",
      name: "Old Industrial License",
      issueDate: "2023-06-10",
      expiryDate: "2024-06-10",
      status: "Expired",
      conditions: "None",
      inspector: "M.J. Silva",
    },
  ]);

  const handleDownloadPermit = async (permitId) => {
    try {
      // For my-permits page, we need to find the corresponding application
      // For now, we'll use the permit ID directly
      const response = await fetch(`/api/permits/download/${permitId}`);
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `permit-${permitId}.html`;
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

  const getStatusColor = (status) => {
    if (status === "Active") return styles.statusActive;
    if (status === "Expiring Soon") return styles.statusExpiring;
    if (status === "Expired") return styles.statusExpired;
    return "";
  };

  const filteredPermits = permits.filter(
    (p) => filterStatus === "All" || p.status === filterStatus
  );

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
      <header className={styles.header}>
        <h1>My Permits</h1>
        <p>Manage and renew your active permits</p>
      </header>

      <main className={styles.main}>
        <div className={styles.filterSection}>
          <div className={styles.statusFilters}>
            {["All", "Active", "Expiring Soon", "Expired"].map((status) => (
              <button
                key={status}
                className={`${styles.statusBtn} ${
                  filterStatus === status ? styles.active : ""
                }`}
                onClick={() => setFilterStatus(status)}
              >
                {status}
              </button>
            ))}
          </div>
          <p className={styles.resultCount}>
            {filteredPermits.length} permit(s) found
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

            return (
              <div key={permit.id} className={styles.permitCard}>
                <div className={styles.cardHeader}>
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
                    <span className={styles.label}>Issued:</span>
                    <span className={styles.value}>
                      {new Date(permit.issueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.label}>Expires:</span>
                    <span className={styles.value}>
                      {new Date(permit.expiryDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.label}>Days Left:</span>
                    <span className={styles.value}>
                      {daysUntilExpiry > 0 ? daysUntilExpiry : "Expired"}
                    </span>
                  </div>
                  <div className={styles.detail}>
                    <span className={styles.label}>Inspector:</span>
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
                    <strong>Conditions:</strong>
                    <p>{permit.conditions}</p>
                  </div>
                )}

                <div className={styles.actions}>
                  <button
                    className={styles.downloadBtn}
                    onClick={() => handleDownloadPermit(permit.id)}
                  >
                    Download Permit
                  </button>
                  <button className={styles.viewBtn}>View Details</button>
                  {permit.status === "Expiring Soon" && (
                    <button className={styles.renewBtn}>Renew Permit</button>
                  )}
                  {permit.status === "Expired" && (
                    <button className={styles.renewBtn}>Apply for Renewal</button>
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
