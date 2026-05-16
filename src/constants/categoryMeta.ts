import { TransactionCategory } from "../types/transaction";

export type CategoryMeta = {
  label: TransactionCategory;
  icon: string;
  color: string;
  background: string;
};

export const categoryMeta: CategoryMeta[] = [
  {
    label: "Food",
    icon: "silverware-fork-knife",
    color: "#F97316",
    background: "#FFF7ED",
  },
  {
    label: "Transport",
    icon: "bus",
    color: "#2563EB",
    background: "#EFF6FF",
  },
  {
    label: "School",
    icon: "school-outline",
    color: "#7C3AED",
    background: "#F5F3FF",
  },
  {
    label: "Bills",
    icon: "file-document-outline",
    color: "#DC2626",
    background: "#FEF2F2",
  },
  {
    label: "Shopping",
    icon: "cart-outline",
    color: "#DB2777",
    background: "#FDF2F8",
  },
  {
    label: "Health",
    icon: "heart-pulse",
    color: "#16A34A",
    background: "#F0FDF4",
  },
  {
    label: "Allowance",
    icon: "cash",
    color: "#0891B2",
    background: "#ECFEFF",
  },
  {
    label: "Other",
    icon: "shape-outline",
    color: "#64748B",
    background: "#F8FAFC",
  },
];

export function getCategoryMeta(category: TransactionCategory | string) {
  const found = categoryMeta.find((item) => item.label === category);

  if (found) {
    return found;
  }

  return {
    label: category,
    icon: "shape-outline",
    color: "#64748B",
    background: "#F8FAFC",
  };
}

export function getCategoryIcon(category: TransactionCategory | string) {
  return getCategoryMeta(category).icon;
}