import { useEffect, useState, type FormEvent, type ReactNode } from "react";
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
import { CATEGORIES, TYPE_LABELS, type Transaction, type TransactionType } from "@/lib/finance";
import { cn } from "@/lib/utils";

export type TransactionValues = Omit<Transaction, "id">;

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

/** The add and edit form; `initial` pre-fills it when an existing transaction is edited. */
export function TransactionForm({
  initial,
  pending,
  submitLabel,
  pendingLabel,
  cancel,
  onSubmit,
  className,
}: {
  initial?: TransactionValues;
  pending: boolean;
  submitLabel: string;
  pendingLabel: string;
  cancel: ReactNode;
  onSubmit: (values: TransactionValues) => void;
  className?: string;
}) {
  const [type, setType] = useState<TransactionType>(initial?.type ?? "expense");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [date, setDate] = useState(initial?.date ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [errors, setErrors] = useState<Errors>({});

  // Today's date depends on the visitor's clock, so it is filled in after the page loads.
  useEffect(() => {
    setDate((current) => current || todayIso());
  }, []);

  // A saved category that is no longer offered stays selectable while editing.
  const categories =
    CATEGORIES[type].includes(category) || category === ""
      ? CATEGORIES[type]
      : [...CATEGORIES[type], category];

  function handleSubmit(event: FormEvent) {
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

    setErrors({});
    onSubmit({ ...parsed.data, type });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn("space-y-5", className)}>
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
                if (value === type) return;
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
            {categories.map((c) => (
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
        {cancel}
        <Button type="submit" className="font-semibold" disabled={pending}>
          {pending ? pendingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
