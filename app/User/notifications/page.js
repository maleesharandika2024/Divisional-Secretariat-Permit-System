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
  FaEllipsisV,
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

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filterType, setFilterType] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotifications = async () => {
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
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const filteredNotifications = notifications.filter(
    (notification) => filterType === "All" || notification.type === filterType
  );
  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const handleMarkAsRead = async (id) => {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    } catch (error) {
      console.error("Failed to mark notification as read", error);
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
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, markAll: true }),
      });
    } catch (error) {
      console.error("Failed to mark notifications as read", error);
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
                <p>{loading ? "Loading notifications..." : "No notifications found"}</p>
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
