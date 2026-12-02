
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  UserPlus,
  MessageCircle,
  Phone,
  RefreshCw,
  Home,
  BellRing,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Notifications = () => {
  const { token } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchNotifications = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to load notifications."
        );
      }

      const data =
        result.data?.notifications ||
        result.data ||
        [];

      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleAction = async (notificationId, action) => {
    try {
      setActionLoading(`${notificationId}-${action}`);
      setError("");

      const response = await fetch(
        `${API_URL}/notifications/${notificationId}/${action}`,
        {
          method: action === "read" ? "PATCH" : "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to update notification."
        );
      }

      if (action === "read") {
        setNotifications((previous) =>
          previous.map((item) =>
            item._id === notificationId
              ? { ...item, isRead: true }
              : item
          )
        );
      } else {
        setNotifications((previous) =>
          previous.filter((item) => item._id !== notificationId)
        );
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionLoading("");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      setActionLoading("all");
      setError("");

      const response = await fetch(
        `${API_URL}/notifications/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to mark notifications as read."
        );
      }

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setActionLoading("");
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      CONNECTION_REQUEST: UserPlus,
      CONNECTION_ACCEPTED: CheckCheck,
      NEW_MESSAGE: MessageCircle,
      CONTACT_REQUEST: Phone,
      CONTACT_SHARED: Phone,
      LISTING_UPDATE: Home,
    };

    return icons[type] || Bell;
  };

  const unreadCount = notifications.filter(
    (item) => !item.isRead
  ).length;

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <BellRing className="text-indigo-600" size={25} />

            <h1 className="text-2xl font-bold text-gray-900">
              Notifications
            </h1>
          </div>

          <p className="text-sm text-gray-500 mt-2">
            Stay updated with your RoomVibe activity.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchNotifications}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0 || Boolean(actionLoading)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            <CheckCheck size={16} />
            Mark all read
          </button>
        </div>
      </div>

      {/* Unread Count */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
        <p className="text-sm text-indigo-700">
          Unread notifications
        </p>

        <h2 className="text-3xl font-bold text-indigo-700 mt-1">
          {unreadCount}
        </h2>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Notification List */}
      <section className="bg-white border rounded-2xl overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="font-semibold text-gray-900">
            Recent Activity
          </h2>
        </div>

        {loading ? (
          <div className="py-16 text-center text-gray-500">
            <RefreshCw
              size={25}
              className="animate-spin mx-auto mb-3"
            />
            Loading notifications...
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-16 text-center">
            <Bell
              size={42}
              className="mx-auto text-gray-300 mb-3"
            />

            <h3 className="font-semibold text-gray-800">
              No notifications yet
            </h3>

            <p className="text-sm text-gray-500 mt-2">
              Your RoomVibe updates will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {notifications.map((notification) => {
              const Icon = getNotificationIcon(notification.type);

              return (
                <div
                  key={notification._id}
                  className={`flex items-start gap-4 p-5 transition ${
                    notification.isRead
                      ? "bg-white"
                      : "bg-indigo-50/50"
                  }`}
                >
                  <div className="p-3 bg-indigo-100 text-indigo-600 rounded-xl shrink-0">
                    <Icon size={21} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {notification.title}
                      </h3>

                      {!notification.isRead && (
                        <span className="w-2 h-2 bg-indigo-600 rounded-full" />
                      )}
                    </div>

                    <p className="text-sm text-gray-600 mt-1">
                      {notification.message}
                    </p>

                    <p className="text-xs text-gray-400 mt-2">
                      {notification.createdAt
                        ? new Date(notification.createdAt).toLocaleString()
                        : "Date unavailable"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!notification.isRead && (
                      <button
                        type="button"
                        disabled={Boolean(actionLoading)}
                        onClick={() =>
                          handleAction(notification._id, "read")
                        }
                        title="Mark as read"
                        className="p-2 text-indigo-600 hover:bg-indigo-100 rounded-lg disabled:opacity-50"
                      >
                        <CheckCheck size={18} />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={Boolean(actionLoading)}
                      onClick={() =>
                        handleAction(notification._id, "delete")
                      }
                      title="Delete notification"
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Notifications;
