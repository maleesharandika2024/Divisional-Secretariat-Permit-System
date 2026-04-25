"use client";

import React, { useState } from "react";
import styles from "./notifications.module.css";
import UserSidebar from "@/app/components/UserSidebar";

const Notifications = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: "approval",
      title: "Application Approved",
      message: "Your Residential Building Permit has been approved.",
      date: "2026-04-05",
      read: false,
    },
    {
      id: 2,
      type: "alert",
      title: "Permit Expiring Soon",
      message: "Your Environmental Clearance certificate will expire in 30 days.",
      date: "2026-04-01",
      read: false,
    },
    {
      id: 3,
      type: "payment",
      title: "Payment Received",
      message: "We have received your payment for Land Use Conversion.",
      date: "2026-03-20",
      read: true,
    },
    {
      id: 4,
      type: "info",
      title: "System Maintenance",
      message: "The portal will be under maintenance on 2026-04-20 from 10 PM to 2 AM.",
      date: "2026-03-15",
      read: true,
    },
    {
      id: 5,
      type: "document",
      title: "Document Requested",
      message: "Additional documents are required for your Commercial License application.",
      date: "2026-03-10",
      read: true,
    },
  ]);

  const [filterType, setFilterType] = useState("All");

  const types = ["All", "approval", "alert", "payment", "info", "document"];
  const filteredNotifications = notifications.filter(
    (n) => filterType === "All" || n.type === filterType
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const getTypeColor = (type) => {
    switch (type) {
      case "approval":
        return styles.typeApproval;
      case "alert":
        return styles.typeAlert;
      case "payment":
        return styles.typePayment;
      case "info":
        return styles.typeInfo;
      case "document":
        return styles.typeDocument;
      default:
        return "";
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case "approval":
        return "✓";
      case "alert":
        return "⚠";
      case "payment":
        return "💳";
      case "info":
        return "ℹ";
      case "document":
        return "📄";
      default:
        return "•";
    }
  };

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <h1>Notifications</h1>
          <p>Stay updated with your permits and applications</p>
        </div>
        {unreadCount > 0 && (
          <button className={styles.markAllBtn} onClick={handleMarkAllAsRead}>
            Mark all as read ({unreadCount})
          </button>
        )}
      </header>

      <main className={styles.main}>
        {/* Filter Section */}
        <section className={styles.filterSection}>
          <div className={styles.typeFilters}>
            {types.map((type) => (
              <button
                key={type}
                className={`${styles.typeBtn} ${
                  filterType === type ? styles.active : ""
                }`}
                onClick={() => setFilterType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        </section>

        {/* Notifications List */}
        <section className={styles.notificationsList}>
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`${styles.notificationCard} ${
                  !notification.read ? styles.unread : ""
                }`}
              >
                <div
                  className={`${styles.typeIcon} ${getTypeColor(
                    notification.type
                  )}`}
                >
                  {getTypeIcon(notification.type)}
                </div>

                <div className={styles.notificationContent}>
                  <h3>{notification.title}</h3>
                  <p>{notification.message}</p>
                  <span className={styles.date}>
                    {new Date(notification.date).toLocaleDateString()}
                  </span>
                </div>

                {!notification.read && (
                  <button
                    className={styles.markBtn}
                    onClick={() => handleMarkAsRead(notification.id)}
                  >
                    Mark as read
                  </button>
                )}
              </div>
            ))
          ) : (
            <div className={styles.noResults}>
              <p>No notifications found</p>
            </div>
          )}
        </section>
      </main>
    </div>
    </>
  );
};

export default Notifications;
