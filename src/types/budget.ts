export type BudgetCycle = "weekly" | "monthly";

export type CategoryBudget = {
  id: string;
  userId: string;
  category: string;
  amount: number;
  cycle: BudgetCycle;
  createdAt?: string;
  updatedAt?: string;
};