import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TransactionList } from "@/components/transaction-list";
import { formatDate, formatMoney, sortByDateDesc, TYPE_LABELS } from "@/lib/finance";
import { useTransactions } from "@/lib/transactions-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/transactions/")({
  head: () => ({
    meta: [
      { title: "Транзакції — FinTrack Student" },
      { name: "description", content: "Усі твої доходи та витрати: сума, категорія, дата й опис." },
      { property: "og:title", content: "Транзакції — FinTrack Student" },
      {
        property: "og:description",
        content: "Усі твої доходи та витрати: сума, категорія, дата й опис.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const { transactions } = useTransactions();
  const sorted = sortByDateDesc(transactions);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Транзакції</h1>
          <p className="mt-1 text-sm text-muted-foreground">Записів: {sorted.length}</p>
        </div>
        <Button asChild className="font-semibold">
          <Link to="/transactions/new">
            <Plus className="size-4" />
            Нова транзакція
          </Link>
        </Button>
      </div>

      <div className="md:hidden">
        <TransactionList transactions={sorted} />
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="pl-5">Дата</TableHead>
              <TableHead>Опис</TableHead>
              <TableHead>Категорія</TableHead>
              <TableHead>Тип</TableHead>
              <TableHead className="pr-5 text-right">Сума</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((t) => {
              const income = t.type === "income";
              return (
                <TableRow key={t.id}>
                  <TableCell className="pl-5 whitespace-nowrap text-muted-foreground">
                    {formatDate(t.date)}
                  </TableCell>
                  <TableCell className="max-w-64 truncate font-medium">
                    {t.description || "—"}
                  </TableCell>
                  <TableCell>{t.category}</TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        income ? "bg-income/15 text-income" : "bg-expense/15 text-expense",
                      )}
                    >
                      {TYPE_LABELS[t.type]}
                    </span>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "pr-5 text-right font-semibold whitespace-nowrap tabular-nums",
                      income && "text-income",
                    )}
                  >
                    {income ? "+" : "−"}
                    {formatMoney(t.amount)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
