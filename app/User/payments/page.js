"use client";

import React, { useEffect, useState } from "react";
import styles from "./payments.module.css";
import slipStyles from "./paymentSlip.module.css";
import UserSidebar from "@/app/components/UserSidebar";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatApplicationId } from "@/lib/application-id";
import {
  FaAngleLeft,
  FaAngleRight,
  FaBuildingColumns,
  FaCalendarDays,
  FaCloudArrowUp,
  FaFileInvoiceDollar,
  FaPaperPlane,
  FaReceipt,
  FaRegClock,
  FaWallet,
} from "react-icons/fa6";

const getReceiptKind = (payment) => {
  const type = String(payment.receiptType || payment.receipt_type || "").toLowerCase();
  const url = String(payment.receiptUrl || payment.receipt_url || payment.receipt || "").toLowerCase();

  if (type.includes("pdf") || url.includes("application/pdf") || url.endsWith(".pdf")) {
    return "pdf";
  }
  return "image";
};

const PAYMENTS_PER_PAGE = 5;

const MyPayments = () => {
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const router = useRouter();
  const [showSlipForm, setShowSlipForm] = useState(false);
  const [slipData, setSlipData] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [payments, setPayments] = useState([]);
  const [activeReceipt, setActiveReceipt] = useState(null);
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
          const receiptUrl = payment.receipt_data || payment.receiptData || payment.receipt_url || payment.receiptUrl || payment.receipt || "";
          const receiptType = payment.receipt_type || payment.receiptType || "";
          return {
            id: payment.id,
            applicationId: payment.application_id || payment.applicationId,
            displayApplicationId: formatApplicationId(payment.application_id || payment.applicationId),
            reference: payment.transaction_id || payment.transactionId || payment.id,
            permitName: payment.permit_type || payment.permitType || "Permit Payment",
            amount: Number(payment.amount || 0),
            date: paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toISOString().slice(0, 10) : "",
            time: paidDate && !Number.isNaN(paidDate.getTime()) ? paidDate.toLocaleTimeString("en-LK", { hour: "2-digit", minute: "2-digit" }) : "",
            status: payment.status || "Pending",
            paymentMethod: payment.payment_method || payment.paymentMethod || "Cash Deposit",
            receiptName: payment.receipt_name || payment.receiptName || "",
            receiptUrl,
            receiptType,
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
  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAYMENTS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * PAYMENTS_PER_PAGE;
  const pageEnd = pageStart + PAYMENTS_PER_PAGE;
  const paginatedPayments = filteredPayments.slice(pageStart, pageEnd);

  useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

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

  const openReceiptViewer = (payment) => {
    if (!payment.receiptUrl) {
      alert("Receipt file is not available for " + payment.reference);
      return;
    }

    setActiveReceipt({
      ...payment,
      receiptKind: getReceiptKind(payment),
    });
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

    if (!uploadedFile?.dataUrl) {
      alert("Please wait until the receipt file is ready, then submit again.");
      return;
    }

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
          receiptUrl: uploadedFile?.dataUrl || null,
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
                  <label htmlFor="slip-upload" className={slipStyles.uploadFieldLabel}>
                    <FaCloudArrowUp />
                    Upload Scanned Slip / Photo <b>*</b>
                  </label>
                  <label className={slipStyles.uploadBox} htmlFor="slip-upload">
                    
                    <strong className={slipStyles.uploadPrompt}>
                      <FaCloudArrowUp />
                      {uploadedFile ? uploadedFile.name : "Click to upload or drag and drop"}
                    </strong>
                    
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
                        const reader = new FileReader();
                        reader.onload = () => {
                          const dataUrl = String(reader.result || "");
                          setUploadedFile({
                            name: f.name,
                            type: f.type,
                            preview: f.type && f.type.startsWith("image/") ? dataUrl : null,
                            dataUrl,
                          });
                        };
                        reader.readAsDataURL(f);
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

          <section className={styles.paymentsList}>
            {filteredPayments.length > 0 ? (
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Application ID</th>
                    <th>Permit</th>
                    <th>Amount</th>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedPayments.map((payment) => (
                    <tr key={payment.id}>
                      <td>
                        <div className={styles.referenceCell}>
                          <span className={`${styles.rowIcon} ${getStatusColor(payment.status)}`}>
                            <FaRegClock />
                          </span>
                          <span className={styles.reference}>{payment.displayApplicationId}</span>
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
                              openReceiptViewer(payment);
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
              <p>
                Showing {filteredPayments.length ? pageStart + 1 : 0} to {Math.min(pageEnd, filteredPayments.length)} of {filteredPayments.length} results
              </p>
              <nav className={styles.pagination} aria-label="Payment pagination">
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  disabled={safeCurrentPage === 1}
                >
                  <FaAngleLeft /><FaAngleLeft />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={safeCurrentPage === 1}
                >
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
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={safeCurrentPage === totalPages}
                >
                  <FaAngleRight />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={safeCurrentPage === totalPages}
                >
                  <FaAngleRight /><FaAngleRight />
                </button>
              </nav>
            </div>
          </section>
        </main>

        {activeReceipt && (
          <div className={styles.receiptModalOverlay} onClick={() => setActiveReceipt(null)}>
            <div className={styles.receiptModal} onClick={(event) => event.stopPropagation()}>
              <div className={styles.receiptModalHeader}>
                <div>
                  <strong>Receipt - {activeReceipt.reference}</strong>
                  <span>{activeReceipt.permitName}</span>
                </div>
                <div className={styles.receiptModalActions}>
                  <a href={activeReceipt.receiptUrl} target="_blank" rel="noreferrer">
                    Open
                  </a>
                  <button type="button" onClick={() => setActiveReceipt(null)}>
                    Close
                  </button>
                </div>
              </div>

              <div className={styles.receiptViewer}>
                {activeReceipt.receiptKind === "pdf" ? (
                  <iframe title={`Receipt ${activeReceipt.reference}`} src={activeReceipt.receiptUrl} />
                ) : (
                  <Image
                    src={activeReceipt.receiptUrl}
                    alt={`Receipt for ${activeReceipt.reference}`}
                    width={900}
                    height={1100}
                    unoptimized
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default MyPayments;
