import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { BudgetCycle, CategoryBudget } from "../../types/budget";

const COLLECTION_NAME = "categoryBudgets";

export async function fetchUserCategoryBudgets(
  userId: string
): Promise<CategoryBudget[]> {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId)
  );

  const snapshot = await getDocs(q);

  return snapshot.docs.map((item) => {
    const data = item.data();

    return {
      id: item.id,
      userId: data.userId,
      category: data.category,
      amount: typeof data.amount === "number" ? data.amount : 0,
      cycle: data.cycle === "weekly" ? "weekly" : "monthly",
      createdAt: data.createdAt?.toDate?.()?.toISOString?.() || "",
      updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || "",
    };
  });
}

export async function saveCategoryBudget(
  userId: string,
  category: string,
  amount: number,
  cycle: BudgetCycle
) {
  const existing = await fetchUserCategoryBudgets(userId);
  const found = existing.find((item) => item.category === category);

  if (found) {
    await setDoc(
      doc(db, COLLECTION_NAME, found.id),
      {
        userId,
        category,
        amount,
        cycle,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return found.id;
  }

  const result = await addDoc(collection(db, COLLECTION_NAME), {
    userId,
    category,
    amount,
    cycle,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return result.id;
}

export async function deleteCategoryBudget(budgetId: string) {
  await deleteDoc(doc(db, COLLECTION_NAME, budgetId));
}