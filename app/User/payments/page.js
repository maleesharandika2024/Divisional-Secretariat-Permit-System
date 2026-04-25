"use client";

import React, { useState } from "react";
import styles from "./payments.module.css";
import UserSidebar from "@/app/components/UserSidebar";

const MyPayments = () => {
  const [filterStatus, setFilterStatus] = useState("All");
  const [payments, setPayments] = useState([
    {
      id: 1,
      reference: "PAY-2026-001",
      permitName: "Residential Building Permit",
      amount: 5000,
      date: "2026-04-05",
      status: "Completed",
      paymentMethod: "Online",
    },
    {
      id: 2,
      reference: "PAY-2026-002",
      permitName: "Land Use Conversion",
      amount: 20000,
      date: "2026-03-20",
      status: "Completed",
      paymentMethod: "Bank Transfer",
    },
    {
      id: 3,
      reference: "PAY-2026-003",
      permitName: "Commercial License",
      amount: 8000,
      date: "2026-04-01",
      status: "Pending",
      paymentMethod: "Cheque",
    },
    {
      id: 4,
      reference: "PAY-2026-004",
      permitName: "Environmental Clearance",
      amount: 12000,
      date: "2026-03-20",
      status: "Completed",
      paymentMethod: "Online",
    },
  ]);

  const [totalPaid] = useState(45000);
  const [totalPending] = useState(8000);

  const statuses = ["All", "Completed", "Pending", "Failed"];
  const filteredPayments = payments.filter(
    (p) => filterStatus === "All" || p.status === filterStatus
  );

  const getStatusColor = (status) => {
    if (status === "Completed") return styles.statusCompleted;
    if (status === "Pending") return styles.statusPending;
    if (status === "Failed") return styles.statusFailed;
    return "";
  };

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
      <header className={styles.header}>
        <h1>My Payments</h1>
        <p>Track your payment history and invoices</p>
      </header>

      <main className={styles.main}>
        {/* Payment Summary */}
        <section className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <h3>Total Paid</h3>
            <p className={styles.amount}>LKR {totalPaid.toLocaleString()}</p>
            <span className={styles.period}>All time</span>
          </div>

          <div className={styles.summaryCard}>
            <h3>Pending Payments</h3>
            <p className={styles.amount}>LKR {totalPending.toLocaleString()}</p>
            <span className={styles.period}>Due now</span>
          </div>

          <div className={styles.summaryCard}>
            <h3>Recent Payment</h3>
            <p className={styles.amount}>LKR 12,000</p>
            <span className={styles.period}>2026-03-20</span>
          </div>
        </section>

        {/* Filters */}
        <section className={styles.filterSection}>
          <div className={styles.statusFilters}>
            {statuses.map((status) => (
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
        </section>

        {/* Payments Table */}
        <section className={styles.paymentsList}>
          {filteredPayments.length > 0 ? (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Permit</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td className={styles.reference}>{payment.reference}</td>
                    <td>{payment.permitName}</td>
                    <td className={styles.amount}>
                      LKR {payment.amount.toLocaleString()}
                    </td>
                    <td>{new Date(payment.date).toLocaleDateString()}</td>
                    <td>
                      <span className={styles.badge}>{payment.paymentMethod}</span>
                    </td>
                    <td>
                      <span
                        className={`${styles.status} ${getStatusColor(
                          payment.status
                        )}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      <button className={styles.actionBtn}>
                        {payment.status === "Completed"
                          ? "Receipt"
                          : "Pay Now"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className={styles.noResults}>
              <p>No payments found</p>
            </div>
          )}
        </section>
      </main>
      </div>
    </>
  );
};

export default MyPayments;
