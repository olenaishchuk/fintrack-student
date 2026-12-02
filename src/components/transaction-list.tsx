import { ArrowDownLeft, ArrowUpRight, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import { formatDate, formatMoney, type Transaction } from "@/lib/finance";
import { cn } from "@/lib/utils";

export function TransactionList({
  transactions,
  onDelete,
}: {
  transactions: Transaction[];
  onDelete?: (transaction: Transaction) => void;
}) {
  if (transactions.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
        Тут поки порожньо. Додай першу транзакцію.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {transactions.map((t) => {
        const income = t.type === "income";
        return (
          <li
            key={t.id}
            className={cn(
              "grid items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-5",
              onDelete
                ? "grid-cols-[auto_minmax(0,1fr)_auto_auto]"
                : "grid-cols-[auto_minmax(0,1fr)_auto]",
            )}
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full",
                income ? "bg-income/15 text-income" : "bg-expense/15 text-expense",
              )}
            >
              {income ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{t.description || t.category}</p>
              <p className="truncate text-xs text-muted-foreground">
                {t.category} · {formatDate(t.date)}
              </p>
            </div>
            <p
              className={cn(
                "shrink-0 text-sm font-semibold tabular-nums",
                income ? "text-income" : "text-foreground",
              )}
            >
              {income ? "+" : "−"}
              {formatMoney(t.amount)}
            </p>
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                className="-mr-2 size-8 shrink-0 text-muted-foreground hover:text-destructive"
                aria-label="Видалити транзакцію"
                onClick={() => onDelete(t)}
              >
                <Trash2 className="size-4" />
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
