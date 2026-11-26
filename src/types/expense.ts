export type ExpenseCategory =
  | 'Food & Dining'
  | 'Groceries'
  | 'Transport'
  | 'Shopping'
  | 'Utilities'
  | 'Health'
  | 'Entertainment'
  | 'Other';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food & Dining',
  'Groceries',
  'Transport',
  'Shopping',
  'Utilities',
  'Health',
  'Entertainment',
  'Other',
];

export interface LineItem {
  id: string;
  name: string;
  /** Stored as integer cents to prevent IEEE-754 floating-point drift. */
  priceCents: number;
}

export interface Expense {
  id: string;
  merchantName: string;
  date: string;
  timestampLabel: string;
  category: ExpenseCategory;
  items: LineItem[];
  /** Integer cents total. */
  totalCents: number;
  receiptUri?: string;
  createdAt: number;
}

export interface ExtractedReceipt {
  merchantName: string;
  date: string;
  category: ExpenseCategory;
  items: LineItem[];
  receiptUri?: string;
  source: 'live-api' | 'simulated';
}
