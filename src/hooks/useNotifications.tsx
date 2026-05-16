import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./useAuth";
import {
  AppNotification,
  deleteNotification,
  fetchUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "../services/firestore/notificationService";

type NotificationsContextType = {
  notifications: AppNotification[];
  loading: boolean;
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  readNotification: (notificationId: string) => Promise<void>;
  readAllNotifications: () => Promise<void>;
  removeNotification: (notificationId: string) => Promise<void>;
};

const NotificationsContext = createContext<NotificationsContextType | undefined>(
  undefined
);

export function NotificationsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshNotifications = async () => {
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchUserNotifications(user.uid);
      setNotifications(data);
    } catch (error: any) {
      const message = error?.message || "";

      if (
        message.includes("query requires an index") ||
        message.includes("currently building")
      ) {
        setNotifications([]);
        return;
      }

      console.log("Failed to fetch notifications:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshNotifications();
  }, [user]);

  const readNotification = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId);

      setNotifications((prev) =>
        prev.map((item) =>
          item.id === notificationId ? { ...item, isRead: true } : item
        )
      );
    } catch (error) {
      console.log("Failed to mark notification as read:", error);
    }
  };

  const readAllNotifications = async () => {
    if (!user) return;

    try {
      await markAllNotificationsAsRead(user.uid);

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
        }))
      );
    } catch (error) {
      console.log("Failed to mark all notifications as read:", error);
    }
  };

  const removeNotification = async (notificationId: string) => {
    try {
      await deleteNotification(notificationId);

      setNotifications((prev) =>
        prev.filter((item) => item.id !== notificationId)
      );
    } catch (error) {
      console.log("Failed to delete notification:", error);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        loading,
        unreadCount,
        refreshNotifications,
        readNotification,
        readAllNotifications,
        removeNotification,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error("useNotifications must be used inside NotificationsProvider");
  }

  return context;
}