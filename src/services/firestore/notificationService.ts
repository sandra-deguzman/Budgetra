import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/config";

const COLLECTION_NAME = "notifications";

export type NotificationType =
  | "reward"
  | "badge"
  | "budget"
  | "warning"
  | "challenge";

export type AppNotification = {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
};

export async function createUserNotification(
  userId: string,
  data: {
    title: string;
    message: string;
    type: NotificationType;
  }
) {
  await addDoc(collection(db, COLLECTION_NAME), {
    userId,
    title: data.title,
    message: data.message,
    type: data.type,
    isRead: false,
    createdAt: serverTimestamp(),
  });
}

export async function fetchUserNotifications(
  userId: string
): Promise<AppNotification[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => {
    const data = item.data();

    return {
      id: item.id,
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type,
      isRead: data.isRead ?? false,
      createdAt:
        data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
    };
  });
}

export async function markNotificationAsRead(notificationId: string) {
  const ref = doc(db, COLLECTION_NAME, notificationId);
  await updateDoc(ref, {
    isRead: true,
  });
}

export async function markAllNotificationsAsRead(userId: string) {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    where("isRead", "==", false)
  );

  const snapshot = await getDocs(q);

  await Promise.all(
    snapshot.docs.map((item) =>
      updateDoc(doc(db, COLLECTION_NAME, item.id), {
        isRead: true,
      })
    )
  );
}

export async function deleteNotification(notificationId: string) {
  await deleteDoc(doc(db, COLLECTION_NAME, notificationId));
}