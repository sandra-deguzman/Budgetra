import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";

const COLLECTION_NAME = "rewards";

export type RewardData = {
  xp: number;
  coins: number;
};

export async function fetchUserRewards(userId: string): Promise<RewardData> {
  const ref = doc(db, COLLECTION_NAME, userId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return {
      xp: 0,
      coins: 0,
    };
  }

  const data = snapshot.data();

  return {
    xp: typeof data.xp === "number" ? data.xp : 0,
    coins: typeof data.coins === "number" ? data.coins : 0,
  };
}

export async function saveUserRewards(
  userId: string,
  xp: number,
  coins: number
) {
  const ref = doc(db, COLLECTION_NAME, userId);

  await setDoc(
    ref,
    {
      userId,
      xp,
      coins,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function addUserRewards(
  userId: string,
  addXp: number,
  addCoins: number
): Promise<RewardData> {
  const current = await fetchUserRewards(userId);

  const next = {
    xp: current.xp + addXp,
    coins: current.coins + addCoins,
  };

  await saveUserRewards(userId, next.xp, next.coins);

  return next;
}