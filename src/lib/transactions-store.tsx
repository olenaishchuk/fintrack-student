import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import type { Transaction } from "./finance";
import { MOCK_TRANSACTIONS } from "./mock-transactions";

interface TransactionsContextValue {
  transactions: Transaction[];
  addTransaction: (input: Omit<Transaction, "id">) => void;
}

const TransactionsContext = createContext<TransactionsContextValue | null>(null);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);

  const addTransaction = useCallback((input: Omit<Transaction, "id">) => {
    setTransactions((prev) => [{ ...input, id: crypto.randomUUID() }, ...prev]);
  }, []);

  const value = useMemo(() => ({ transactions, addTransaction }), [transactions, addTransaction]);

  return <TransactionsContext.Provider value={value}>{children}</TransactionsContext.Provider>;
}

export function useTransactions(): TransactionsContextValue {
  const ctx = useContext(TransactionsContext);
  if (!ctx) throw new Error("useTransactions must be used inside TransactionsProvider");
  return ctx;
}
