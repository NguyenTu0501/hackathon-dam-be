export const EXPENSE_CATEGORIES = [
  'food',
  'transport',
  'study',
  'other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: string;
  note: string;
  settled: boolean;
}

export interface CreateExpenseDto {
  title: string;
  amount: number;
  category: ExpenseCategory;
  paidBy: string;
  note?: string;
}

export interface UpdateExpenseDto {
  title?: string;
  amount?: number;
  category?: ExpenseCategory;
  paidBy?: string;
  note?: string;
  settled?: boolean;
}

export interface ExpenseSummary {
  count: number;
  total: number;
  unsettled: number;
  byCategory: Record<ExpenseCategory, number>;
}
