import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Transaction, TransactionCategory, TransactionType } from "../types/transaction";
import { BudgetCycle, CategoryBudget } from "../types/budget";
import {
  createUserTransaction,
  editUserTransaction,
  fetchUserTransactions,
  removeUserTransaction,
} from "../services/firestore/transactionService";
import {
  deleteCategoryBudget,
  fetchUserCategoryBudgets,
  saveCategoryBudget,
} from "../services/firestore/budgetService";
import { fetchUserRewards, saveUserRewards } from "../services/firestore/rewardService";
import {
  BadgeKey,
  fetchUserBadges,
  saveUserBadges,
} from "../services/firestore/badgeService";
import { createUserNotification } from "../services/firestore/notificationService";
import { fetchUserStreak, saveUserStreak } from "../services/firestore/streakService";
import { useAuth } from "./useAuth";

type BudgetContextType = {
  transactions: Transaction[];
  loading: boolean;
  categoryBudgets: CategoryBudget[];
  xp: number;
  coins: number;
  level: number;
  levelProgress: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  badges: BadgeKey[];
  currentStreak: number;
  longestStreak: number;
  addTransaction: (data: {
    title: string;
    amount: number;
    category: TransactionCategory;
    type: TransactionType;
    note?: string;
  }) => Promise<void>;
  updateTransaction: (
    id: string,
    data: {
      title: string;
      amount: number;
      category: TransactionCategory;
      type: TransactionType;
      note?: string;
    }
  ) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  getTransactionById: (id: string) => Transaction | undefined;
  refreshTransactions: () => Promise<void>;
  saveBudgetForCategory: (
    category: TransactionCategory,
    amount: number,
    cycle: BudgetCycle
  ) => Promise<void>;
  removeBudgetById: (budgetId: string) => Promise<void>;
  getBudgetForCategory: (category: TransactionCategory) => CategoryBudget | undefined;
  hasBudgetForCategory: (category: TransactionCategory) => boolean;
  getSpentForCategory: (category: TransactionCategory, cycle: BudgetCycle) => number;
  totalIncome: number;
  totalExpenses: number;
  totalBalance: number;
};

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

const XP_PER_LOG = 5;
const COINS_PER_LOG = 2;
const MAX_LEVEL = 1000;
const XP_PER_LEVEL = 50;

function getLevelFromXp(totalXp: number) {
  const safeXp = Math.max(0, totalXp);
  const calculatedLevel = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  return Math.min(calculatedLevel, MAX_LEVEL);
}

function getXpBoundsForLevel(level: number) {
  const safeLevel = Math.max(1, Math.min(level, MAX_LEVEL));
  const currentLevelStartXp = (safeLevel - 1) * XP_PER_LEVEL;
  const nextLevelXp =
    safeLevel >= MAX_LEVEL ? currentLevelStartXp : safeLevel * XP_PER_LEVEL;

  return {
    currentLevelStartXp,
    nextLevelXp,
  };
}

function getStartOfWeek(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getStartOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categoryBudgets, setCategoryBudgets] = useState<CategoryBudget[]>([]);
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [badges, setBadges] = useState<BadgeKey[]>([]);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshTransactions = async () => {
    if (!user) {
      setTransactions([]);
      setCategoryBudgets([]);
      setXp(0);
      setCoins(0);
      setBadges([]);
      setCurrentStreak(0);
      setLongestStreak(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const [
        transactionData,
        budgetData,
        rewardData,
        badgeData,
        streakData,
      ] = await Promise.all([
        fetchUserTransactions(user.uid),
        fetchUserCategoryBudgets(user.uid),
        fetchUserRewards(user.uid),
        fetchUserBadges(user.uid),
        fetchUserStreak(user.uid),
      ]);

      setTransactions(transactionData);
      setCategoryBudgets(budgetData);
      setXp(rewardData.xp);
      setCoins(rewardData.coins);
      setBadges(badgeData);
      setCurrentStreak(streakData.currentStreak);
      setLongestStreak(streakData.longestStreak);
    } catch (error) {
      console.log("Failed to fetch budget data:", error);
      setTransactions([]);
      setCategoryBudgets([]);
      setXp(0);
      setCoins(0);
      setBadges([]);
      setCurrentStreak(0);
      setLongestStreak(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshTransactions();
  }, [user]);

  const getBudgetForCategory = (category: TransactionCategory) => {
    return categoryBudgets.find((item) => item.category === category);
  };

  const hasBudgetForCategory = (category: TransactionCategory) => {
    return !!getBudgetForCategory(category);
  };

  const getSpentForCategory = (category: TransactionCategory, cycle: BudgetCycle) => {
    const now = new Date();
    const start =
      cycle === "weekly" ? getStartOfWeek(now) : getStartOfMonth(now);

    return transactions
      .filter((item) => {
        if (item.type !== "expense") return false;
        if (item.category !== category) return false;

        const itemDate = new Date(item.date || item.createdAt || now.toISOString());
        return itemDate >= start;
      })
      .reduce((sum, item) => sum + item.amount, 0);
  };

  const saveBudgetForCategory = async (
    category: TransactionCategory,
    amount: number,
    cycle: BudgetCycle
  ) => {
    if (!user) {
      throw new Error("User not logged in.");
    }

    await saveCategoryBudget(user.uid, category, amount, cycle);
    await refreshTransactions();
  };

  const removeBudgetById = async (budgetId: string) => {
    await deleteCategoryBudget(budgetId);
    await refreshTransactions();
  };

  const addTransaction = async (data: {
    title: string;
    amount: number;
    category: TransactionCategory;
    type: TransactionType;
    note?: string;
  }) => {
    if (!user) {
      throw new Error("User not logged in.");
    }

    if (data.type === "expense" && !hasBudgetForCategory(data.category)) {
      throw new Error("Please set a budget for this category before adding an expense.");
    }

    await createUserTransaction(user.uid, data);

    const today = new Date();
    const todayKey = today.toISOString().split("T")[0];

    const streakData = await fetchUserStreak(user.uid);

    let nextCurrentStreak = streakData.currentStreak;
    let nextLongestStreak = streakData.longestStreak;

    if (!streakData.lastLoggedDate) {
      nextCurrentStreak = 1;
    } else {
      const lastDateKey = new Date(streakData.lastLoggedDate)
        .toISOString()
        .split("T")[0];

      const currentDate = new Date(todayKey);
      const previousDate = new Date(lastDateKey);

      const diffTime = currentDate.getTime() - previousDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        nextCurrentStreak = streakData.currentStreak;
      } else if (diffDays === 1) {
        nextCurrentStreak = streakData.currentStreak + 1;
      } else {
        nextCurrentStreak = 1;
      }
    }

    nextLongestStreak = Math.max(nextLongestStreak, nextCurrentStreak);

    await saveUserStreak(user.uid, {
      currentStreak: nextCurrentStreak,
      longestStreak: nextLongestStreak,
      lastLoggedDate: todayKey,
    });

    const oldLevel = getLevelFromXp(xp);
    const newXp = xp + XP_PER_LOG;
    const newCoins = coins + COINS_PER_LOG;
    const newLevel = getLevelFromXp(newXp);

    await saveUserRewards(user.uid, newXp, newCoins);

    const nextTransactions = [
      ...transactions,
      {
        id: "temp",
        title: data.title,
        amount: data.amount,
        category: data.category,
        type: data.type,
        note: data.note || "",
        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    const oldBadgeCount = badges.length;
    const unlocked = new Set<BadgeKey>(badges);

    if (nextTransactions.length >= 1) unlocked.add("first_transaction");
    if (nextTransactions.length >= 5) unlocked.add("five_transactions");
    if (nextTransactions.length >= 10) unlocked.add("ten_transactions");
    if (nextTransactions.length >= 50) unlocked.add("fifty_transactions");

    if (nextTransactions.some((item) => item.type === "income")) {
      unlocked.add("first_income");
    }

    if (newCoins >= 100) unlocked.add("coin_100");
    if (newCoins >= 500) unlocked.add("coin_500");

    if (newLevel >= 5) unlocked.add("level_5");
    if (newLevel >= 10) unlocked.add("level_10");
    if (newLevel >= 25) unlocked.add("level_25");
    if (newLevel >= 50) unlocked.add("level_50");
    if (newLevel >= 100) unlocked.add("level_100");
    if (newLevel >= 150) unlocked.add("level_150");
    if (newLevel >= 200) unlocked.add("level_200");
    if (newLevel >= 300) unlocked.add("level_300");
    if (newLevel >= 400) unlocked.add("level_400");
    if (newLevel >= 500) unlocked.add("level_500");
    if (newLevel >= 600) unlocked.add("level_600");
    if (newLevel >= 700) unlocked.add("level_700");
    if (newLevel >= 800) unlocked.add("level_800");
    if (newLevel >= 900) unlocked.add("level_900");
    if (newLevel >= 1000) unlocked.add("level_1000");

    const updatedBadges = Array.from(unlocked);
    await saveUserBadges(user.uid, updatedBadges);

    await createUserNotification(user.uid, {
      title: "Reward Earned",
      message: `You earned ${XP_PER_LOG} XP and ${COINS_PER_LOG} coins for logging a transaction.`,
      type: "reward",
    });

    await createUserNotification(user.uid, {
      title: "Streak Updated",
      message: `You are now on a ${nextCurrentStreak}-day streak.`,
      type: "reward",
    });

    if (newLevel > oldLevel) {
      await createUserNotification(user.uid, {
        title: "Level Up",
        message: `You reached level ${newLevel}.`,
        type: "reward",
      });
    }

    if (updatedBadges.length > oldBadgeCount) {
      await createUserNotification(user.uid, {
        title: "Badge Unlocked",
        message: "You unlocked a new badge in Budgetra.",
        type: "badge",
      });
    }

    setXp(newXp);
    setCoins(newCoins);
    setBadges(updatedBadges);
    setCurrentStreak(nextCurrentStreak);
    setLongestStreak(nextLongestStreak);

    await refreshTransactions();
  };

  const updateTransaction = async (
    id: string,
    data: {
      title: string;
      amount: number;
      category: TransactionCategory;
      type: TransactionType;
      note?: string;
    }
  ) => {
    if (data.type === "expense" && !hasBudgetForCategory(data.category)) {
      throw new Error("Please set a budget for this category before adding an expense.");
    }

    await editUserTransaction(id, data);
    await refreshTransactions();
  };

  const deleteTransaction = async (id: string) => {
    await removeUserTransaction(id);
    await refreshTransactions();
  };

  const getTransactionById = (id: string) => {
    return transactions.find((item) => item.id === id);
  };

  const totalIncome = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const totalExpenses = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const totalBalance = totalIncome - totalExpenses;

  const level = getLevelFromXp(xp);
  const { currentLevelStartXp, nextLevelXp } = getXpBoundsForLevel(level);
  const levelProgress =
    level >= MAX_LEVEL
      ? 1
      : (xp - currentLevelStartXp) /
        Math.max(nextLevelXp - currentLevelStartXp, 1);

  return (
    <BudgetContext.Provider
      value={{
        transactions,
        loading,
        categoryBudgets,
        xp,
        coins,
        level,
        levelProgress,
        xpForCurrentLevel: currentLevelStartXp,
        xpForNextLevel: nextLevelXp,
        badges,
        currentStreak,
        longestStreak,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        getTransactionById,
        refreshTransactions,
        saveBudgetForCategory,
        removeBudgetById,
        getBudgetForCategory,
        hasBudgetForCategory,
        getSpentForCategory,
        totalIncome,
        totalExpenses,
        totalBalance,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
}

export function useBudget() {
  const context = useContext(BudgetContext);

  if (!context) {
    throw new Error("useBudget must be used inside BudgetProvider");
  }

  return context;
}