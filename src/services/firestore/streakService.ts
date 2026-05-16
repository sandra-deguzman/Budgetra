import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";

const COLLECTION_NAME = "streaks";

export type StreakData = {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null;
};

export async function fetchUserStreak(userId: string): Promise<StreakData> {
  const ref = doc(db, COLLECTION_NAME, userId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastLoggedDate: null,
    };
  }

  const data = snapshot.data();

  return {
    currentStreak:
      typeof data.currentStreak === "number" ? data.currentStreak : 0,
    longestStreak:
      typeof data.longestStreak === "number" ? data.longestStreak : 0,
    lastLoggedDate:
      typeof data.lastLoggedDate === "string" ? data.lastLoggedDate : null,
  };
}

export async function saveUserStreak(
  userId: string,
  streak: StreakData
): Promise<void> {
  const ref = doc(db, COLLECTION_NAME, userId);

  await setDoc(
    ref,
    {
      userId,
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastLoggedDate: streak.lastLoggedDate,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}