import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";

const COLLECTION_NAME = "badges";

export type BadgeKey =
  | "first_transaction"
  | "five_transactions"
  | "ten_transactions"
  | "fifty_transactions"
  | "first_income"
  | "under_budget"
  | "coin_100"
  | "coin_500"
  | "level_5"
  | "level_10"
  | "level_25"
  | "level_50"
  | "level_100"
  | "level_150"
  | "level_200"
  | "level_300"
  | "level_400"
  | "level_500"
  | "level_600"
  | "level_700"
  | "level_800"
  | "level_900"
  | "level_1000";

export type Badge = {
  key: BadgeKey;
  title: string;
  description: string;
};

export const ALL_BADGES: Badge[] = [
  {
    key: "first_transaction",
    title: "First Step",
    description: "Logged your first transaction.",
  },
  {
    key: "five_transactions",
    title: "Getting Consistent",
    description: "Logged 5 transactions.",
  },
  {
    key: "ten_transactions",
    title: "Momentum Builder",
    description: "Logged 10 transactions.",
  },
  {
    key: "fifty_transactions",
    title: "Budget Tracker Pro",
    description: "Logged 50 transactions.",
  },
  {
    key: "first_income",
    title: "Money In",
    description: "Logged your first income.",
  },
  {
    key: "under_budget",
    title: "Disciplined Spender",
    description: "Stayed within your budget.",
  },
  {
    key: "coin_100",
    title: "Coin Collector",
    description: "Collected 100 coins.",
  },
  {
    key: "coin_500",
    title: "Treasure Saver",
    description: "Collected 500 coins.",
  },

  {
    key: "level_5",
    title: "Early Spark",
    description: "Reached level 5.",
  },
  {
    key: "level_10",
    title: "Rising Starter",
    description: "Reached level 10.",
  },
  {
    key: "level_25",
    title: "Habit Builder",
    description: "Reached level 25.",
  },
  {
    key: "level_50",
    title: "Budget Explorer",
    description: "Reached level 50.",
  },
  {
    key: "level_100",
    title: "Smart Tracker",
    description: "Reached level 100.",
  },
  {
    key: "level_150",
    title: "Steady Climber",
    description: "Reached level 150.",
  },
  {
    key: "level_200",
    title: "Progress Keeper",
    description: "Reached level 200.",
  },
  {
    key: "level_300",
    title: "Focused Saver",
    description: "Reached level 300.",
  },
  {
    key: "level_400",
    title: "Driven Planner",
    description: "Reached level 400.",
  },
  {
    key: "level_500",
    title: "Budget Warrior",
    description: "Reached level 500.",
  },
  {
    key: "level_600",
    title: "Strategy Master",
    description: "Reached level 600.",
  },
  {
    key: "level_700",
    title: "Elite Planner",
    description: "Reached level 700.",
  },
  {
    key: "level_800",
    title: "Master of Balance",
    description: "Reached level 800.",
  },
  {
    key: "level_900",
    title: "Financial Titan",
    description: "Reached level 900.",
  },
  {
    key: "level_1000",
    title: "Budgetra Legend",
    description: "Reached level 1000.",
  },
];

export async function fetchUserBadges(userId: string): Promise<BadgeKey[]> {
  const ref = doc(db, COLLECTION_NAME, userId);
  const snapshot = await getDoc(ref);

  if (!snapshot.exists()) {
    return [];
  }

  const data = snapshot.data();
  return Array.isArray(data.unlocked) ? data.unlocked : [];
}

export async function saveUserBadges(userId: string, unlocked: BadgeKey[]) {
  const ref = doc(db, COLLECTION_NAME, userId);

  await setDoc(
    ref,
    {
      userId,
      unlocked,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}