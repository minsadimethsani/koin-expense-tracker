import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Expense, ExpenseCategory, LineItem } from '../types/expense';
import { sumItemsCents } from '../utils/currency';

const INITIAL_EXPENSES: Expense[] = [
  {
    id: 'exp-1',
    merchantName: 'Cafe Kumbuk',
    date: 'Nov 26, 2026',
    timestampLabel: 'Today, 10:42 AM',
    category: 'Food & Dining',
    items: [
      { id: 'i-1', name: 'Avocado toast', priceCents: 1400 },
      { id: 'i-2', name: 'Cappuccino', priceCents: 650 },
      { id: 'i-3', name: 'Banana pancakes', priceCents: 800 },
    ],
    totalCents: 2850,
    createdAt: Date.now() - 1000 * 60 * 120,
  },
  {
    id: 'exp-2',
    merchantName: 'Keells Super',
    date: 'Nov 25, 2026',
    timestampLabel: 'Yesterday, 6:18 PM',
    category: 'Groceries',
    items: [
      { id: 'i-4', name: 'Weekly Groceries', priceCents: 6420 },
    ],
    totalCents: 6420,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
  },
  {
    id: 'exp-3',
    merchantName: 'Uber',
    date: 'Nov 22, 2026',
    timestampLabel: 'Nov 22, 2026',
    category: 'Transport',
    items: [
      { id: 'i-5', name: 'City Ride', priceCents: 1280 },
    ],
    totalCents: 1280,
    createdAt: Date.now() - 1000 * 60 * 60 * 96,
  },
  {
    id: 'exp-4',
    merchantName: 'The Good Market',
    date: 'Nov 21, 2026',
    timestampLabel: 'Nov 21, 2026',
    category: 'Shopping',
    items: [
      { id: 'i-6', name: 'Artisan Goods', priceCents: 3500 },
    ],
    totalCents: 3500,
    createdAt: Date.now() - 1000 * 60 * 60 * 120,
  },
];

interface AddExpenseInput {
  merchantName: string;
  date: string;
  category: ExpenseCategory;
  items: LineItem[];
  receiptUri?: string;
}

interface ExpenseContextValue {
  expenses: Expense[];
  weeklyTotalCents: number;
  lastSavedMessage: string | null;
  clearSavedMessage: () => void;
  addExpense: (input: AddExpenseInput) => Expense;
  deleteExpense: (id: string) => void;
}

const ExpenseContext = createContext<ExpenseContextValue | undefined>(undefined);

function formatSavedTimestamp(dateStr: string): string {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  const todayStr = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  if (dateStr === todayStr) {
    return `Today, ${time}`;
  }
  return dateStr;
}

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>(INITIAL_EXPENSES);
  const [lastSavedMessage, setLastSavedMessage] = useState<string | null>(null);

  const addExpense = useCallback((input: AddExpenseInput): Expense => {
    const totalCents = sumItemsCents(input.items);
    const newExpense: Expense = {
      id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      merchantName: input.merchantName.trim(),
      date: input.date,
      timestampLabel: formatSavedTimestamp(input.date),
      category: input.category,
      items: input.items,
      totalCents,
      receiptUri: input.receiptUri,
      createdAt: Date.now(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
    setLastSavedMessage(`Saved ${newExpense.merchantName}`);
    return newExpense;
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const clearSavedMessage = useCallback(() => {
    setLastSavedMessage(null);
  }, []);

  const weeklyTotalCents = useMemo(
    () => expenses.reduce((sum, e) => sum + e.totalCents, 0),
    [expenses]
  );

  const value = useMemo(
    () => ({
      expenses,
      weeklyTotalCents,
      lastSavedMessage,
      clearSavedMessage,
      addExpense,
      deleteExpense,
    }),
    [expenses, weeklyTotalCents, lastSavedMessage, clearSavedMessage, addExpense, deleteExpense]
  );

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
}

export function useExpenses(): ExpenseContextValue {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
}
