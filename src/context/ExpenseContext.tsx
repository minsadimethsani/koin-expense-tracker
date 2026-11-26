import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Expense, ExpenseCategory, LineItem } from '../types/expense';
import { sumItemsCents } from '../utils/currency';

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
  const [expenses, setExpenses] = useState<Expense[]>([]);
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
