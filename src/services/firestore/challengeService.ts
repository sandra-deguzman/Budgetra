import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

const COLLECTION_NAME = "challengeClaims";

export type ClaimedChallengesMap = Record<string, boolean>;

export async function fetchClaimedChallenges(
  userId: string
): Promise<ClaimedChallengesMap> {
  const ref = doc(db, COLLECTION_NAME, userId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return {};
  }

  const data = snapshot.data();
  return data.claimed || {};
}

export async function claimChallengeReward(
  userId: string,
  challengeId: string
) {
  const ref = doc(db, COLLECTION_NAME, userId);
  const snapshot = await getDoc(ref);

  const existing = snapshot.exists() ? snapshot.data().claimed || {} : {};

  await setDoc(
    ref,
    {
      userId,
      claimed: {
        ...existing,
        [challengeId]: true,
      },
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}