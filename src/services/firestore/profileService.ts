import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updateEmail,
} from "firebase/auth";
import { auth, db } from "../firebase/config";

const COLLECTION_NAME = "profiles";

export type UserProfile = {
  uid: string;
  fullName: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
};

export async function createUserProfile(data: {
  uid: string;
  fullName: string;
  email: string;
}) {
  const ref = doc(db, COLLECTION_NAME, data.uid);

  await setDoc(ref, {
    uid: data.uid,
    fullName: data.fullName,
    email: data.email,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function fetchUserProfile(
  userId: string
): Promise<UserProfile | null> {
  const ref = doc(db, COLLECTION_NAME, userId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return null;
  }

  const data = snapshot.data();

  return {
    uid: data.uid,
    fullName: data.fullName || "",
    email: data.email || "",
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() || "",
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || "",
  };
}

export async function updateUserProfile(
  userId: string,
  data: {
    fullName?: string;
    email?: string;
  }
) {
  const ref = doc(db, COLLECTION_NAME, userId);

  await updateDoc(ref, {
    ...(data.fullName !== undefined ? { fullName: data.fullName } : {}),
    ...(data.email !== undefined ? { email: data.email } : {}),
    updatedAt: serverTimestamp(),
  });
}

export async function reauthenticateCurrentUser(password: string) {
  const currentUser = auth.currentUser;

  if (!currentUser || !currentUser.email) {
    throw new Error("User not authenticated.");
  }

  const credential = EmailAuthProvider.credential(
    currentUser.email,
    password.trim()
  );

  await reauthenticateWithCredential(currentUser, credential);
}

export async function updateUserProfileWithEmailSync(data: {
  userId: string;
  fullName: string;
  email: string;
}) {
  const currentUser = auth.currentUser;

  if (!currentUser || currentUser.uid !== data.userId) {
    throw new Error("User not authenticated.");
  }

  const currentEmail = (currentUser.email || "").trim().toLowerCase();
  const newEmail = data.email.trim().toLowerCase();

  if (newEmail && newEmail !== currentEmail) {
    await updateEmail(currentUser, data.email.trim());
  }

  await updateUserProfile(data.userId, {
    fullName: data.fullName.trim(),
    email: data.email.trim(),
  });
}