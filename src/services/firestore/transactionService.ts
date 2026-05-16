import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
  Timestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { Transaction, TransactionCategory, TransactionType } from "../../types/transaction";

type TransactionInput = {
  title: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  note?: string;
};

const COLLECTION_NAME = "transactions";

export async function fetchUserTransactions(userId: string): Promise<Transaction[]> {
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
      title: data.title,
      amount: data.amount,
      category: data.category,
      type: data.type,
      note: data.note || "",
      date: data.date?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      createdAt: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
      updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
    };
  });
}

export async function createUserTransaction(userId: string, data: TransactionInput) {
  const now = Timestamp.now();

  await addDoc(collection(db, COLLECTION_NAME), {
    userId,
    title: data.title,
    amount: data.amount,
    category: data.category,
    type: data.type,
    note: data.note || "",
    date: now,
    createdAt: now,
    updatedAt: now,
  });
}

export async function editUserTransaction(id: string, data: TransactionInput) {
  await updateDoc(doc(db, COLLECTION_NAME, id), {
    title: data.title,
    amount: data.amount,
    category: data.category,
    type: data.type,
    note: data.note || "",
    updatedAt: Timestamp.now(),
  });
}

export async function removeUserTransaction(id: string) {
  await deleteDoc(doc(db, COLLECTION_NAME, id));
}