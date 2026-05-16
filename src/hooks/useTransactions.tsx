import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AppNotification,
  fetchUserNotifications,
  markNotificationAsRead,
} from "../services/firestore/notificationService";
import { useAuth } from "./useAuth";

type NotificationContextType = {
  notifications: AppNotification[];
  loading: boolean;
  unreadCount: number;
  refreshNotifications: () => Promise<void>;
  readNotification: (id: string) => Promise<void>;
};

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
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
    } catch (error) {
      console.log("Failed to fetch notifications:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshNotifications();
  }, [user]);

  const readNotification = async (id: string) => {
    await markNotificationAsRead(id);
    await refreshNotifications();
  };

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications]
  );

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        loading,
        unreadCount,
        refreshNotifications,
        readNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error("useNotifications must be used inside NotificationProvider");
  }

  return context;
}