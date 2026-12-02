import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { ExpenseChart } from "@/components/expense-chart";
import { RouteError, RouteLoading, RouteNotFound } from "@/components/route-states";
import { TransactionList } from "@/components/transaction-list";
import { Button } from "@/components/ui/button";
import {
  formatMoney,
  formatMonth,
  getExpensesByCategory,
  getTotals,
  latestMonth,
  shiftMonth,
  sortByDateDesc,
} from "@/lib/finance";
import { transactionsQueryOptions, useTransactions } from "@/lib/transactions-queries";

export const Route = createFileRoute("/_authenticated/")({
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(transactionsQueryOptions());
  },
  head: () => ({
    meta: [
      { title: "Огляд — FinTrack Student" },
      {
        name: "description",
        content: "Баланс, доходи та витрати за місяць і графік витрат за категоріями.",
      },
      { property: "og:title", content: "Огляд — FinTrack Student" },
      {
        property: "og:description",
        content: "Баланс, доходи та витрати за місяць і графік витрат за категоріями.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
  pendingComponent: RouteLoading,
  pendingMs: 150,
  pendingMinMs: 300,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function thisMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function Dashboard() {
  const transactions = useTransactions();
  const [pickedMonth, setPickedMonth] = useState<string>();
  const month = pickedMonth ?? latestMonth(transactions) ?? thisMonth();

  const overall = getTotals(transactions);
  const monthly = getTotals(transactions, month);
  const byCategory = getExpensesByCategory(transactions, month);
  const recent = sortByDateDesc(transactions).slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Привіт! Ось твої фінанси</p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Огляд
          </h1>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            aria-label="Попередній місяць"
            onClick={() => setPickedMonth(shiftMonth(month, -1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="min-w-32 text-center text-sm font-medium" aria-live="polite">
            {formatMonth(month)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 rounded-full"
            aria-label="Наступний місяць"
            onClick={() => setPickedMonth(shiftMonth(month, 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Підсумки">
        <div
          className="rounded-2xl bg-primary p-5 text-primary-foreground"
          data-testid="card-balance"
        >
          <p className="text-sm font-medium opacity-80">Загальний баланс</p>
          <p className="mt-3 font-display text-2xl font-semibold tracking-tight tabular-nums">
            {formatMoney(overall.balance)}
          </p>
          <p className="mt-2 text-xs opacity-70">За весь час</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5" data-testid="card-income">
          <p className="text-sm font-medium text-muted-foreground">Доходи за місяць</p>
          <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-income tabular-nums">
            {formatMoney(monthly.income)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{formatMonth(month)}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5" data-testid="card-expense">
          <p className="text-sm font-medium text-muted-foreground">Витрати за місяць</p>
          <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-expense tabular-nums">
            {formatMoney(monthly.expense)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">{formatMonth(month)}</p>
        </div>
      </section>

      <section
        className="rounded-2xl border border-border bg-linear-to-br from-card-gradient-from to-card-gradient-to p-5 sm:p-6"
        data-testid="card-chart"
      >
        <h2 className="font-display text-base font-semibold">Витрати за категоріями</h2>
        <p className="mt-1 text-sm text-muted-foreground">{formatMonth(month)}</p>
        <div className="mt-6">
          <ExpenseChart data={byCategory} />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-semibold">Останні транзакції</h2>
          <Link to="/transactions" className="text-sm font-medium text-primary hover:underline">
            Усі транзакції
          </Link>
        </div>
        <TransactionList transactions={recent} />
      </section>
    </div>
  );
}
