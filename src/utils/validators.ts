export function validateTransaction(title: string, amount: string) {
  if (!title.trim()) {
    return "Title is required.";
  }

  if (!amount.trim()) {
    return "Amount is required.";
  }

  const parsedAmount = Number(amount);

  if (Number.isNaN(parsedAmount) || parsedAmount <= 0) {
    return "Enter a valid amount greater than 0.";
  }

  return "";
}