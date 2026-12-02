import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Search, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DeleteTransactionDialog } from "@/components/delete-transaction-dialog";
import { EditTransactionDialog } from "@/components/edit-transaction-dialog";
import { RouteError, RouteLoading, RouteNotFound } from "@/components/route-states";
import { TransactionList } from "@/components/transaction-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  categoriesForFilter,
  filterTransactions,
  formatDate,
  formatMoney,
  TYPE_LABELS,
  type Transaction,
  type TransactionFilters,
  type TypeFilter,
} from "@/lib/finance";
import {
  transactionsQueryOptions,
  useDeleteTransaction,
  useTransactions,
} from "@/lib/transactions-queries";
import { cn } from "@/lib/utils";

interface TransactionsSearch {
  type?: "income" | "expense";
  category?: string;
  q?: string;
}

/** Filters as they appear in the address bar: unset filters are left out. */
function toSearch(filters: TransactionFilters): TransactionsSearch {
  const search: TransactionsSearch = {};
  if (filters.type !== "all") search.type = filters.type;
  if (filters.category !== "") search.category = filters.category;
  if (filters.query !== "") search.q = filters.query;
  return search;
}

const ALL_CATEGORIES = "all";

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Всі" },
  { value: "income", label: "Доходи" },
  { value: "expense", label: "Витрати" },
];

export const Route = createFileRoute("/_authenticated/transactions/")({
  validateSearch: (search: Record<string, unknown>): TransactionsSearch => {
    const type = search["type"];
    const category = search["category"];
    const q = search["q"];
    return toSearch({
      type: type === "income" || type === "expense" ? type : "all",
      category: typeof category === "string" ? category : "",
      query: typeof q === "string" ? q : "",
    });
  },
  loader: async ({ context }) => {
    await context.queryClient.ensureQueryData(transactionsQueryOptions());
  },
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
  pendingComponent: RouteLoading,
  pendingMs: 150,
  pendingMinMs: 300,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function TransactionsPage() {
  const transactions = useTransactions();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const deleteTransaction = useDeleteTransaction();

  const filters: TransactionFilters = {
    type: search.type ?? "all",
    category: search.category ?? "",
    query: search.q ?? "",
  };
  // The box keeps its own text so typing stays smooth while the address bar follows.
  const [queryText, setQueryText] = useState(filters.query);
  const [toDelete, setToDelete] = useState<Transaction | null>(null);
  const [toEdit, setToEdit] = useState<Transaction | null>(null);

  const categoryOptions = categoriesForFilter(filters.type);
  const visible = filterTransactions(transactions, filters);
  const hasFilters = filters.type !== "all" || filters.category !== "" || filters.query !== "";

  function setFilters(next: TransactionFilters) {
    void navigate({ to: ".", search: toSearch(next), replace: true });
  }

  function onTypeChange(type: TypeFilter) {
    const keepCategory = categoriesForFilter(type).includes(filters.category);
    setFilters({ ...filters, type, category: keepCategory ? filters.category : "" });
  }

  function onReset() {
    setQueryText("");
    setFilters({ type: "all", category: "", query: "" });
  }

  function onConfirmDelete(transaction: Transaction) {
    setToDelete(null);
    deleteTransaction.mutate(transaction.id, {
      onSuccess: () => toast.success("Транзакцію видалено"),
      onError: () => toast.error("Не вдалося видалити транзакцію. Спробуй ще раз."),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Транзакції
          </h1>
          <p className="mt-1 text-sm text-muted-foreground" data-testid="transactions-count">
            {hasFilters
              ? `Знайдено: ${visible.length} з ${transactions.length}`
              : `Записів: ${transactions.length}`}
          </p>
        </div>
        <Button asChild className="font-semibold">
          <Link to="/transactions/new">
            <Plus className="size-4" />
            Нова транзакція
          </Link>
        </Button>
      </div>

      <section
        aria-label="Фільтри"
        className="grid gap-3 rounded-2xl border border-border bg-card p-4 lg:grid-cols-[auto_minmax(0,12rem)_minmax(0,1fr)_auto] lg:items-center"
      >
        <div
          role="radiogroup"
          aria-label="Тип"
          className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1"
        >
          {TYPE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={filters.type === option.value}
              onClick={() => onTypeChange(option.value)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                filters.type === option.value && "bg-background text-foreground shadow-xs",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        <Select
          value={filters.category === "" ? ALL_CATEGORIES : filters.category}
          onValueChange={(value) =>
            setFilters({ ...filters, category: value === ALL_CATEGORIES ? "" : value })
          }
        >
          <SelectTrigger aria-label="Категорія" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>Усі категорії</SelectItem>
            {categoryOptions.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Пошук за описом"
            placeholder="Пошук за описом"
            value={queryText}
            onChange={(e) => {
              setQueryText(e.target.value);
              setFilters({ ...filters, query: e.target.value });
            }}
            className="pl-9"
          />
        </div>

        <Button variant="ghost" onClick={onReset} disabled={!hasFilters}>
          <X className="size-4" />
          Скинути фільтри
        </Button>
      </section>

      {visible.length === 0 && transactions.length > 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
          За цими фільтрами нічого не знайдено.
        </p>
      ) : (
        <>
          <div className="md:hidden">
            <TransactionList transactions={visible} onDelete={setToDelete} onEdit={setToEdit} />
          </div>

          {visible.length === 0 ? (
            <div className="hidden md:block">
              <TransactionList transactions={visible} />
            </div>
          ) : (
            <div className="hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">Дата</TableHead>
                    <TableHead>Опис</TableHead>
                    <TableHead>Категорія</TableHead>
                    <TableHead>Тип</TableHead>
                    <TableHead className="text-right">Сума</TableHead>
                    <TableHead className="w-12 pr-3">
                      <span className="sr-only">Дії</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visible.map((t) => {
                    const income = t.type === "income";
                    return (
                      <TableRow key={t.id} className="cursor-pointer" onClick={() => setToEdit(t)}>
                        <TableCell className="pl-5 whitespace-nowrap text-muted-foreground">
                          {formatDate(t.date)}
                        </TableCell>
                        <TableCell className="max-w-64 font-medium">
                          {/* The click bubbles to the row; the button serves keyboard users. */}
                          <button
                            type="button"
                            aria-label={`Редагувати: ${t.description || t.category}`}
                            className="block max-w-full truncate text-left"
                          >
                            {t.description || "—"}
                          </button>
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
                            "text-right font-semibold whitespace-nowrap tabular-nums",
                            income && "text-income",
                          )}
                        >
                          {income ? "+" : "−"}
                          {formatMoney(t.amount)}
                        </TableCell>
                        <TableCell className="pr-3 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-8 text-muted-foreground hover:text-destructive"
                            aria-label="Видалити транзакцію"
                            onClick={(event) => {
                              event.stopPropagation();
                              setToDelete(t);
                            }}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </>
      )}

      <EditTransactionDialog transaction={toEdit} onClose={() => setToEdit(null)} />

      <DeleteTransactionDialog
        transaction={toDelete}
        onCancel={() => setToDelete(null)}
        onConfirm={onConfirmDelete}
      />
    </div>
  );
}
