import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";

import type { Transaction, TransactionType } from "./finance";

const TRANSACTIONS_KEY = ["transactions"] as const;

// Runs in the browser as the signed-in user; row-level security returns only their rows.
async function fetchTransactions(): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from("transactions")
    .select("id, amount, type, category, date, description")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((row) => ({
    id: row.id,
    amount: Number(row.amount),
    type: (row.type === "income" ? "income" : "expense") satisfies TransactionType,
    category: row.category,
    date: row.date,
    description: row.description,
  }));
}

export const transactionsQueryOptions = () =>
  queryOptions({ queryKey: TRANSACTIONS_KEY, queryFn: fetchTransactions });

export function useTransactions(): Transaction[] {
  return useSuspenseQuery(transactionsQueryOptions()).data;
}

export function useAddTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: Omit<Transaction, "id">) => {
      // user_id is filled in by the database from the signed-in user.
      const { error } = await supabase.from("transactions").insert(input);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("transactions").delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
  });
}
