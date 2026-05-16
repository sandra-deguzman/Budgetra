export type TransactionType = "income" | "expense";
export type TransactionCategory = string;

export type Transaction = {
  id: string;
  userId?: string;
  title: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  note?: string;
  date: string;
  createdAt: string;
  updatedAt: string;
};