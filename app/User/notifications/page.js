"use client";

import React, { useEffect, useState } from "react";
import UserSidebar from "@/app/components/UserSidebar";
import styles from "./notifications.module.css";
import {
  FaBell,
  FaCheck,
  FaCheckCircle,
  FaChevronLeft,
  FaChevronRight,
  FaCreditCard,
  FaExclamationTriangle,
  FaFileAlt,
  FaInfo,
  FaRegFileAlt,
} from "react-icons/fa";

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

const NOTIFICATIONS_PER_PAGE = 5;

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState("All");
  const [readFilter, setReadFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [markingIds, setMarkingIds] = useState(new Set());

  useEffect(() => {
    const loadNotifications = async () => {
      setLoading(true);
      setError("");
      try {
        const rawUser = localStorage.getItem("user");
        if (!rawUser) return;
        const user = JSON.parse(rawUser);
        if (!user?.id) return;

        const response = await fetch(`/api/notifications?userId=${encodeURIComponent(user.id)}`);
        if (!response.ok) throw new Error("Failed to load notifications");
        const data = await response.json();
        const serverNotifications = (data.notifications || []).map((notification) => {
          const createdAt = notification.createdAt || notification.created_at || new Date().toISOString();
          const createdDate = new Date(createdAt);
          return {
            id: notification.id,
            type: notification.type || "info",
            title: notification.title || "Notification",
            message: notification.message || "",
            date: createdAt,
            time: createdDate.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            read: Boolean(notification.read || notification.is_read),
          };
        });

        setNotifications(serverNotifications);
      } catch (error) {
        console.error("Failed to load notifications", error);
        setError("Notifications could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const filteredNotifications = notifications.filter((notification) => {
    const matchesType = filterType === "All" || notification.type === filterType;
    const matchesRead =
      readFilter === "All" ||
      (readFilter === "Unread" && !notification.read) ||
      (readFilter === "Read" && notification.read);
    return matchesType && matchesRead;
  });
  const totalPages = Math.max(1, Math.ceil(filteredNotifications.length / NOTIFICATIONS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pageStart = (safeCurrentPage - 1) * NOTIFICATIONS_PER_PAGE;
  const pageEnd = pageStart + NOTIFICATIONS_PER_PAGE;
  const paginatedNotifications = filteredNotifications.slice(pageStart, pageEnd);
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const handleMarkAsRead = async (id) => {
    if (!id || markingIds.has(id)) return;

    const previousNotifications = notifications;
    setMarkingIds((current) => new Set(current).add(id));
    setError("");
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
    try {
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || data.details || "Failed to mark notification as read");
      }
    } catch (error) {
      console.error("Failed to mark notification as read", error);
      setNotifications(previousNotifications);
      setError(error.message || "Notification could not be marked as read.");
    } finally {
      setMarkingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, read: true }))
    );
    try {
      const rawUser = localStorage.getItem("user");
      const user = rawUser ? JSON.parse(rawUser) : null;
      if (!user?.id) return;
      const response = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, markAll: true }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || data.details || "Failed to mark all notifications as read");
      }
    } catch (error) {
      console.error("Failed to mark notifications as read", error);
      setError(error.message || "Notifications could not be marked as read.");
    }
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
                    onClick={() => {
                      setFilterType(filter.key);
                      setCurrentPage(1);
                    }}
                  >
                    {Icon && <Icon />}
                    {filter.label}
                  </button>
                );
              })}
            </div>
            <div className={styles.readFilters}>
              {["All", "Unread", "Read"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`${styles.readFilterBtn} ${readFilter === status ? styles.active : ""}`}
                  onClick={() => {
                    setReadFilter(status);
                    setCurrentPage(1);
                  }}
                >
                  {status}
                  {status === "Unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}
                </button>
              ))}
            </div>
          </section>

          <section className={styles.notificationsList}>
            {error && <div className={styles.noResults}><p>{error}</p></div>}
            {!error && filteredNotifications.length > 0 ? (
              paginatedNotifications.map((notification) => {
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
                    {notification.read && (
                      <span className={styles.readBadge}>Read</span>
                    )}

                    <button
                      className={`${styles.markBtn} ${typeClass}`}
                      onClick={() => handleMarkAsRead(notification.id)}
                      disabled={notification.read || markingIds.has(notification.id)}
                    >
                      {notification.read ? "Read" : markingIds.has(notification.id) ? "Saving..." : "Mark as read"}
                    </button>

                  </article>
                );
              })
            ) : !error && (
              <div className={styles.noResults}>
                <p>{loading ? "Loading notifications..." : "No notifications found"}</p>
              </div>
            )}
          </section>

          <nav className={styles.pagination} aria-label="Notifications pagination">
            <button type="button" onClick={() => setCurrentPage(1)} disabled={safeCurrentPage === 1}>
              <FaChevronLeft />
              <FaChevronLeft />
            </button>
            <button type="button" onClick={() => setCurrentPage((page) => Math.max(1, page - 1))} disabled={safeCurrentPage === 1}>
              <FaChevronLeft />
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
              <FaChevronRight />
            </button>
            <button type="button" onClick={() => setCurrentPage(totalPages)} disabled={safeCurrentPage === totalPages}>
              <FaChevronRight />
              <FaChevronRight />
            </button>
          </nav>
        </main>
      </div>
    </>
  );
}
