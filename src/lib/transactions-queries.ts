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
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) throw new Error("Not signed in");
      // Row-level security rejects any user_id other than the signed-in user's.
      const { error } = await supabase.from("transactions").insert({
        user_id: auth.user.id,
        amount: input.amount,
        type: input.type,
        category: input.category,
        date: input.date,
        description: input.description,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
  });
}

export function useUpdateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: Omit<Transaction, "id"> }) => {
      const { data, error } = await supabase
        .from("transactions")
        .update({
          amount: values.amount,
          type: values.type,
          category: values.category,
          date: values.date,
          description: values.description,
        })
        .eq("id", id)
        .select("id");
      if (error) throw new Error(error.message);
      // No row comes back when the record is gone or belongs to someone else.
      if (data.length === 0) throw new Error("Transaction not found");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("transactions")
        .delete()
        .eq("id", id)
        .select("id");
      if (error) throw new Error(error.message);
      if (data.length === 0) throw new Error("Transaction not found");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY }),
  });
}
