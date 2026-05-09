"use client";

import React, { useState } from "react";
import UserSidebar from "@/app/components/UserSidebar";
import styles from "./notifications.module.css";
import {
  FaBell,
  FaCheck,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaCreditCard,
  FaEllipsisV,
  FaExclamationTriangle,
  FaFileAlt,
  FaInfo,
  FaRegFileAlt,
} from "react-icons/fa";

const initialNotifications = [
  {
    id: 1,
    type: "approval",
    title: "Application Approved",
    message: "Your Residential Building Permit has been approved.",
    date: "2026-04-05",
    time: "10:30 AM",
    read: false,
  },
  {
    id: 2,
    type: "alert",
    title: "Permit Expiring Soon",
    message: "Your Environmental Clearance certificate will expire in 30 days.",
    date: "2026-04-01",
    time: "09:15 AM",
    read: false,
  },
  {
    id: 3,
    type: "payment",
    title: "Payment Received",
    message: "We have received your payment for Land Use Conversion.",
    date: "2026-03-20",
    time: "02:45 PM",
    read: true,
  },
  {
    id: 4,
    type: "info",
    title: "System Maintenance",
    message: "The portal will be under maintenance on 2026-04-20 from 10 PM to 2 AM.",
    date: "2026-03-15",
    time: "04:00 PM",
    read: true,
  },
  {
    id: 5,
    type: "document",
    title: "Document Requested",
    message: "Additional documents are required for your Commercial License application.",
    date: "2026-03-10",
    time: "11:20 AM",
    read: true,
  },
];

const filters = [
  { key: "All", label: "All" },
  { key: "approval", label: "Approval", icon: FaCheckCircle },
  { key: "alert", label: "Alert", icon: FaExclamationTriangle },
  { key: "payment", label: "Payment", icon: FaCreditCard },
  { key: "info", label: "Info", icon: FaInfo },
  { key: "document", label: "Document", icon: FaRegFileAlt },
];

const typeIcons = {
  approval: FaCheck,
  alert: FaExclamationTriangle,
  payment: FaCreditCard,
  info: FaInfo,
  document: FaFileAlt,
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filterType, setFilterType] = useState("All");

  const filteredNotifications = notifications.filter(
    (notification) => filterType === "All" || notification.type === filterType
  );
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const handleMarkAsRead = (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true }))
    );
  };

  return (
    <>
      <UserSidebar />
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.heroIcon}>
            <FaBell />
          </div>
          <div className={styles.headerContent}>
            <h1>Notifications</h1>
            <p>Stay updated with your permits and applications</p>
          </div>
          {unreadCount > 0 && (
            <button className={styles.markAllBtn} onClick={handleMarkAllAsRead}>
              <FaCheckCircle />
              Mark all as read ({unreadCount})
            </button>
          )}
        </header>

        <main className={styles.main}>
          <section className={styles.filterSection}>
            <div className={styles.typeFilters}>
              {filters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <button
                    key={filter.key}
                    className={`${styles.typeBtn} ${
                      filterType === filter.key ? styles.active : ""
                    }`}
                    onClick={() => setFilterType(filter.key)}
                  >
                    {Icon && <Icon />}
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className={styles.notificationsList}>
            {filteredNotifications.length > 0 ? (
              filteredNotifications.map((notification) => {
                const Icon = typeIcons[notification.type] || FaBell;
                const typeClass = styles[`type${notification.type[0].toUpperCase()}${notification.type.slice(1)}`];

                return (
                  <article
                    key={notification.id}
                    className={`${styles.notificationCard} ${
                      !notification.read ? styles.unread : ""
                    }`}
                  >
                    <div className={`${styles.typeIcon} ${typeClass}`}>
                      <Icon />
                    </div>

                    <div className={styles.notificationContent}>
                      <h3>{notification.title}</h3>
                      <p>{notification.message}</p>
                      <span className={styles.date}>
                        {formatDate(notification.date)}
                        <span className={styles.dot}>•</span>
                        {notification.time}
                      </span>
                    </div>

                    {!notification.read && (
                      <span className={`${styles.newBadge} ${typeClass}`}>New</span>
                    )}

                    <button
                      className={`${styles.markBtn} ${typeClass}`}
                      onClick={() => handleMarkAsRead(notification.id)}
                      disabled={notification.read}
                    >
                      Mark as read
                    </button>

                    <button className={styles.moreBtn} aria-label="More notification options">
                      <FaEllipsisV />
                    </button>
                  </article>
                );
              })
            ) : (
              <div className={styles.noResults}>
                <p>No notifications found</p>
              </div>
            )}
          </section>

          <nav className={styles.pagination} aria-label="Notifications pagination">
            <button>
              <FaChevronLeft />
              <FaChevronLeft />
            </button>
            <button>
              <FaChevronLeft />
            </button>
            <button className={styles.currentPage}>1</button>
            <button>2</button>
            <button>3</button>
            <span>...</span>
            <button>8</button>
            <button>
              <FaChevronRight />
            </button>
            <button>
              <FaChevronRight />
              <FaChevronRight />
            </button>
          </nav>
        </main>
      </div>
    </>
  );
}
