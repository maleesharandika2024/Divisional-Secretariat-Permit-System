"use client";

import React, { useEffect, useMemo, useState } from "react";
import styles from "./payments.module.css";
import slipStyles from "./paymentSlip.module.css";
import UserSidebar from "@/app/components/UserSidebar";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  FaAngleDown,
  FaAngleLeft,
  FaAngleRight,
  FaBuildingColumns,
  FaCalendarDays,
  FaCircleCheck,
  FaCircleInfo,
  FaCloudArrowUp,
  FaDownload,
  FaFileInvoiceDollar,
  FaPaperPlane,
  FaReceipt,
  FaRegClock,
  FaWallet,
} from "react-icons/fa6";

const MyPayments = () => {
  const [filterStatus, setFilterStatus] = useState("All");
  const router = useRouter();
  const [showSlipForm, setShowSlipForm] = useState(false);
  const [slipData, setSlipData] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [payments, setPayments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("user");
      if (!rawUser) {
        router.push("/User/Login");
        return;
      }
      setCurrentUser(JSON.parse(rawUser));
    } catch (parseError) {
      console.error("Failed to parse current user", parseError);
      router.push("/User/Login");
    }
  }, [router]);

  useEffect(() => {
    if (!currentUser?.id) return;

    let mounted = true;

    const loadPayments = async () => {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(`/api/payments?userId=${encodeURIComponent(currentUser.id)}`);
        if (!res.ok) throw new Error("Failed to fetch payments");
        const json = await res.json();
        if (!mounted) return;

        setPayments((json.payments || []).map((payment) => {
          const paidAt = payment.paid_at || payment.paidAt || payment.created_at || payment.createdAt;
          const paidDate = paidAt ? new Date(paidAt) : null;
          return {
            id: payment.id,
            applicationId: payment.application_id || payment.applicationId,
            reference: payment.transaction_id || payment.transactionId || payment.id,
            permitName: payment.permit_type || payment.permitType || "Permit Payment",
            amount: Number(payment.amount || 0),
            date: paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toISOString().slice(0, 10) : "",
            time: paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toLocaleTimeString("en-LK", { hour: "2-digit", minute: "2-digit" }) : "",
            status: payment.status || "Pending",
            paymentMethod: payment.payment_method || payment.paymentMethod || "Cash Deposit",
            receiptName: payment.receipt_name || payment.receiptName || "",
          };
        }));
      } catch (loadError) {
        if (!mounted) return;
        console.error("Failed to load user payments", loadError);
        setError("Payment records could not be loaded from the database.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadPayments();
    return () => {
      mounted = false;
    };
  }, [currentUser]);

  const statuses = ["All", "Completed", "Verified", "Pending", "Failed"];
  const filteredPayments = payments.filter(
    (p) => filterStatus === "All" || p.status === filterStatus
  );
  const totalPaid = useMemo(
    () => payments.filter((payment) => payment.status === "Completed" || payment.status === "Verified").reduce((sum, payment) => sum + payment.amount, 0),
    [payments]
  );
  const totalPending = useMemo(
    () => payments.filter((payment) => payment.status === "Pending").reduce((sum, payment) => sum + payment.amount, 0),
    [payments]
  );
  const recentPayment = payments
    .filter((payment) => payment.status === "Completed" || payment.status === "Verified")
    .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

  const getStatusColor = (status) => {
    if (status === "Completed") return styles.statusCompleted;
    if (status === "Verified") return styles.statusCompleted;
    if (status === "Pending") return styles.statusPending;
    if (status === "Failed") return styles.statusFailed;
    return "";
  };

  const openSlipForm = (payment) => {
    setSlipData({ id: payment.id, applicationId: payment.applicationId, amount: payment.amount });
    setUploadedFile(null);
    setShowSlipForm(true);
  };

  const handleSlipSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser?.id || !slipData?.applicationId) {
      alert("Payment cannot be saved because the application or user is missing.");
      return;
    }

    const form = new FormData(e.currentTarget);
    const reference = String(form.get("reference") || "").trim();
    const paymentMethod = String(form.get("paymentMethod") || "Cash Deposit");
    const paymentDate = String(form.get("paymentDate") || new Date().toISOString().slice(0, 10));

    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicationId: slipData.applicationId,
          userId: currentUser.id,
          amount: slipData.amount,
          paymentMethod,
          transactionId: reference,
          receiptName: uploadedFile?.name || null,
          receiptType: uploadedFile?.type || null,
          status: "Pending",
          paidAt: paymentDate,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to submit payment slip");

      alert("Payment slip submitted for verification.");
      setShowSlipForm(false);
      router.push("/User/my-applications");
    } catch (submitError) {
      console.error("Payment slip submit failed", submitError);
      alert(submitError.message || "Payment slip submit failed.");
    }
  };

  if (showSlipForm && slipData) {
    return (
      <>
        <div className={slipStyles.paymentPage}>
          <section className={slipStyles.bankSummary}>
            <div className={slipStyles.bankIcon}>
              <FaBuildingColumns />
            </div>

            <div className={slipStyles.bankDetailsPanel}>
              <h2>Official Bank Details</h2>
              <div className={slipStyles.bankInfoGrid}>
                <div>
                  <span>Bank</span>
                  <strong>Bank of Ceylon (BOC)</strong>
                </div>
                <div>
                  <span>Branch</span>
                  <strong>Colombo Fort</strong>
                </div>
                <div>
                  <span>Account Name</span>
                  <strong>Divisional Secretariat</strong>
                </div>
                <div>
                  <span>Account No.</span>
                  <strong>000123456789</strong>
                </div>
              </div>
            </div>

            <div className={slipStyles.summaryDivider} />

            <div className={slipStyles.paymentSummaryIcon}>
              <FaFileInvoiceDollar />
            </div>
            <div className={slipStyles.paymentSummary}>
              <h2>Payment Summary</h2>
              <span>Total Payable</span>
              <strong>LKR {slipData.amount.toLocaleString()}.00</strong>
              <p>All amounts are in LKR</p>
            </div>
          </section>

          <div className={slipStyles.slipGrid}>
            <section className={slipStyles.slipCard}>
              <div className={slipStyles.sectionTitle}>
                <span>
                  <FaReceipt />
                </span>
                <h2>Payment Slip Details</h2>
              </div>

              <form onSubmit={handleSlipSubmit}>
                <div className={slipStyles.formGroup}>
                  <label htmlFor="reference">
                    Reference Number (From Slip) <b>*</b>
                  </label>
                  <div className={slipStyles.inputWrap}>
                    <input
                      id="reference"
                      name="reference"
                      type="text"
                      placeholder="Enter the transaction or sequence number"
                      required
                    />
                    <FaReceipt />
                  </div>
                </div>

                <div className={slipStyles.twoColumn}>
                  <div className={slipStyles.formGroup}>
                    <label htmlFor="paymentMethod">
                      Payment Method <b>*</b>
                    </label>
                    <select id="paymentMethod" name="paymentMethod" required>
                      <option value="Cash Deposit">Cash Deposit</option>
                      <option value="Online Transfer">Online Transfer</option>
                    </select>
                  </div>

                  <div className={slipStyles.formGroup}>
                    <label htmlFor="paymentDate">
                      Date of Payment <b>*</b>
                    </label>
                    <div className={slipStyles.inputWrap}>
                      <input id="paymentDate" name="paymentDate" type="date" required />
                      <FaCalendarDays />
                    </div>
                  </div>

                  <div className={slipStyles.formGroup}>
                    <label htmlFor="amount">
                      Paid Amount (Rs.) <b>*</b>
                    </label>
                    <input id="amount" type="number" value={slipData.amount} readOnly />
                  </div>
                </div>

                <div className={slipStyles.formGroup}>
                  <label htmlFor="slip-upload">
                    Upload Scanned Slip / Photo <b>*</b>
                  </label>
                  <label className={slipStyles.uploadBox} htmlFor="slip-upload">
                    <span className={slipStyles.uploadIcon}>
                      <FaCloudArrowUp />
                    </span>
                    <strong>
                      {uploadedFile ? uploadedFile.name : "Click to upload or drag and drop"}
                    </strong>
                    <small>JPG, PNG or PDF (Max size: 2MB)</small>
                    {uploadedFile?.preview && (
                      <Image
                        src={uploadedFile.preview}
                        alt={uploadedFile.name}
                        width={560}
                        height={150}
                        unoptimized
                      />
                    )}
                  </label>
                  <input
                    type="file"
                    id="slip-upload"
                    accept=".jpg,.jpeg,.png,.pdf"
                    hidden
                    required
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0];
                      if (f) {
                        const preview =
                          f.type && f.type.startsWith("image/")
                            ? URL.createObjectURL(f)
                            : null;
                        setUploadedFile({ name: f.name, type: f.type, preview });
                      }
                    }}
                  />
                </div>

                <p className={slipStyles.helperText}>
                  Please upload a clear image of the payment slip
                </p>

                <div className={slipStyles.formActions}>
                  <button
                    type="button"
                    className={slipStyles.cancelButton}
                    onClick={() => setShowSlipForm(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className={slipStyles.submitButton}>
                    <FaPaperPlane /> Submit Payment Slip
                  </button>
                </div>
              </form>
            </section>

            <aside className={slipStyles.exampleCard}>
              <div className={slipStyles.sectionTitle}>
                <span className={slipStyles.successIcon}>
                  <FaCircleCheck />
                </span>
                <h2>Payment Slip Example</h2>
              </div>
              <p>Your payment slip should include the following details</p>

              <div className={slipStyles.receiptExample}>
                <div className={slipStyles.receiptHeader}>
                  <strong>BANK OF CEYLON</strong>
                  <span>BOC</span>
                </div>
                <dl>
                  <div>
                    <dt>Date</dt>
                    <dd>20/03/2026</dd>
                  </div>
                  <div>
                    <dt>Reference No.</dt>
                    <dd>20260320001</dd>
                  </div>
                  <div>
                    <dt>Account Name</dt>
                    <dd>Divisional Secretariat</dd>
                  </div>
                  <div>
                    <dt>Account No.</dt>
                    <dd>000123456789</dd>
                  </div>
                </dl>
                <div className={slipStyles.receiptAmount}>
                  <span>Amount</span>
                  <strong>LKR {slipData.amount.toLocaleString()}.00</strong>
                </div>
              </div>

              <ul className={slipStyles.checkList}>
                <li>
                  <FaCircleCheck /> Clear and readable image
                </li>
                <li>
                  <FaCircleCheck /> All details must be visible
                </li>
                <li>
                  <FaCircleCheck /> Supported formats: JPG, PNG, PDF
                </li>
                <li>
                  <FaCircleCheck /> Maximum file size: 2MB
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerIcon}>
            <FaWallet />
          </div>
          <div>
            <h1>My Payments</h1>
            <p>Track your payment history and invoices</p>
            {error && <p className={styles.errorText}>{error}</p>}
          </div>
        </header>

        <main className={styles.main}>
          <section className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={styles.summaryIcon}>
                <FaWallet />
              </div>
              <div>
                <h3>Total Paid</h3>
                <p className={styles.summaryAmount}>LKR {totalPaid.toLocaleString()}</p>
                <span className={styles.period}>All time <FaCircleInfo /></span>
              </div>
            </div>

            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.pendingIcon}`}>
                <FaRegClock />
              </div>
              <div>
                <h3>Pending Payments</h3>
                <p className={styles.summaryAmount}>LKR {totalPending.toLocaleString()}</p>
                <span className={`${styles.period} ${styles.warningText}`}>Due now <FaCircleInfo /></span>
              </div>
            </div>

            <div className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.recentIcon}`}>
                <FaReceipt />
              </div>
              <div>
                <h3>Recent Payment</h3>
                <p className={styles.summaryAmount}>
                  LKR {(recentPayment?.amount || 0).toLocaleString()}
                </p>
                <span className={`${styles.period} ${styles.successText}`}>
                  {recentPayment?.date || "N/A"} <FaCircleInfo />
                </span>
              </div>
            </div>
          </section>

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
            <button className={styles.exportBtn}>
              <FaDownload />
              Export
              <FaAngleDown />
            </button>
          </section>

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
                      <td>
                        <div className={styles.referenceCell}>
                          <span className={`${styles.rowIcon} ${getStatusColor(payment.status)}`}>
                            <FaRegClock />
                          </span>
                          <span className={styles.reference}>{payment.reference}</span>
                        </div>
                      </td>
                      <td>{payment.permitName}</td>
                      <td className={styles.amount}>
                        LKR {payment.amount.toLocaleString()}
                      </td>
                      <td>
                        <span className={styles.dateText}>
                          {payment.date ? new Date(payment.date).toLocaleDateString() : "N/A"}
                          <small>{payment.time}</small>
                        </span>
                      </td>
                      <td>
                        <span className={styles.badge}>{payment.paymentMethod}</span>
                      </td>
                      <td>
                        <span
                          className={`${styles.status} ${getStatusColor(
                            payment.status
                          )}`}
                        >
                          <span />
                          {payment.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className={styles.actionBtn}
                          onClick={() => {
                            if (payment.status === "Completed" || payment.status === "Verified") {
                              alert("Open receipt for " + payment.reference);
                            } else {
                              openSlipForm(payment);
                            }
                          }}
                        >
                          {payment.status === "Completed" || payment.status === "Verified" ? <FaReceipt /> : <FaWallet />}
                          {payment.status === "Completed" || payment.status === "Verified" ? "Receipt" : "Pay Now"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={styles.noResults}>
                <p>{loading ? "Loading payments..." : "No payments found"}</p>
              </div>
            )}
            <div className={styles.tableFooter}>
              <p>Showing 1 to {filteredPayments.length} of {filteredPayments.length} results</p>
              <nav className={styles.pagination} aria-label="Payment pagination">
                <button><FaAngleLeft /><FaAngleLeft /></button>
                <button><FaAngleLeft /></button>
                <button className={styles.currentPage}>1</button>
                <button><FaAngleRight /></button>
                <button><FaAngleRight /><FaAngleRight /></button>
              </nav>
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default MyPayments;
