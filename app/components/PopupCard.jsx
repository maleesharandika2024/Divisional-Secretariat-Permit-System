"use client";

import React from "react";
import styles from "../User/payments/paymentSlip.module.css";

const PopupCard = ({ title, subTitle, onClose, children, compact = false }) => {
  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={`${styles.modal} ${compact ? styles.small : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className={`${styles.card} ${compact ? styles.compact : ""}`}>
          <div className={styles["card-header"]}>
            <h2>{title}</h2>
            <button className={styles["close-btn"]} onClick={onClose} aria-label="Close">×</button>
          </div>

          <div className={`${styles["card-body"]} ${compact ? styles.compactBody : ""}`}>
            {subTitle && <p style={{ marginTop: 0, marginBottom: 12, color: '#fff', opacity: 0.9 }}>{subTitle}</p>}
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PopupCard;
