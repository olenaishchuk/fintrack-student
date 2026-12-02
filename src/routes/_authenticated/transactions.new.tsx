import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORIES, TYPE_LABELS, type TransactionType } from "@/lib/finance";
import { useAddTransaction } from "@/lib/transactions-queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/transactions/new")({
  head: () => ({
    meta: [
      { title: "Нова транзакція — FinTrack Student" },
      { name: "description", content: "Додай дохід або витрату: сума, категорія, дата й опис." },
      { property: "og:title", content: "Нова транзакція — FinTrack Student" },
      {
        property: "og:description",
        content: "Додай дохід або витрату: сума, категорія, дата й опис.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NewTransactionPage,
});

const schema = z.object({
  amount: z
    .number({ error: "Вкажи суму" })
    .positive("Сума має бути більшою за нуль")
    .max(10_000_000, "Завелика сума"),
  category: z.string().min(1, "Обери категорію"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Вкажи дату"),
  description: z.string().trim().max(120, "Не більше 120 символів"),
});

type Errors = Partial<Record<"amount" | "category" | "date" | "description", string>>;

function todayIso(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function NewTransactionPage() {
  const addTransaction = useAddTransaction();
  const navigate = useNavigate();

  const [type, setType] = useState<TransactionType>("expense");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  // Today's date depends on the visitor's clock, so it is filled in after the page loads.
  useEffect(() => {
    setDate((current) => current || todayIso());
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = schema.safeParse({
      amount: amount.trim() === "" ? undefined : Number(amount.replace(",", ".")),
      category,
      date,
      description,
    });

    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          (field === "amount" ||
            field === "category" ||
            field === "date" ||
            field === "description") &&
          next[field] === undefined
        ) {
          next[field] = issue.message;
        }
      }
      setErrors(next);
      return;
    }

    addTransaction.mutate(
      { ...parsed.data, type },
      {
        onSuccess: () => {
          toast.success("Транзакцію додано");
          void navigate({ to: "/transactions" });
        },
        onError: () => toast.error("Не вдалося зберегти транзакцію. Спробуй ще раз."),
      },
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Нова транзакція
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Запиши дохід або витрату.</p>
      </div>

      <form
        onSubmit={onSubmit}
        noValidate
        className="space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-6"
      >
        <div className="space-y-2">
          <Label id="type-label">Тип</Label>
          <div
            role="radiogroup"
            aria-labelledby="type-label"
            className="grid grid-cols-2 gap-1 rounded-xl bg-secondary p-1"
          >
            {(["expense", "income"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={type === value}
                onClick={() => {
                  setType(value);
                  setCategory("");
                }}
                className={cn(
                  "rounded-lg py-2 text-sm font-medium text-muted-foreground transition-colors",
                  type === value && value === "expense" && "bg-expense/20 text-expense",
                  type === value && value === "income" && "bg-income/20 text-income",
                )}
              >
                {TYPE_LABELS[value]}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="amount">Сума, ₴</Label>
          <Input
            id="amount"
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            aria-invalid={errors.amount !== undefined}
            className="h-12 font-display text-lg font-semibold"
          />
          {errors.amount && <p className="text-sm text-destructive">{errors.amount}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Категорія</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="category" aria-invalid={errors.category !== undefined}>
              <SelectValue placeholder="Обери категорію" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES[type].map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Дата</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-invalid={errors.date !== undefined}
          />
          {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Опис</Label>
          <Textarea
            id="description"
            rows={3}
            maxLength={120}
            placeholder="Наприклад, обід у їдальні"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
        </div>

        <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button asChild variant="ghost">
            <Link to="/transactions">Скасувати</Link>
          </Button>
          <Button type="submit" className="font-semibold" disabled={addTransaction.isPending}>
            {addTransaction.isPending ? "Зберігаємо…" : "Зберегти"}
          </Button>
        </div>
      </form>
    </div>
  );
}
