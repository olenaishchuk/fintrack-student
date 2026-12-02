import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { TransactionForm } from "@/components/transaction-form";
import { Button } from "@/components/ui/button";
import { useAddTransaction } from "@/lib/transactions-queries";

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

function NewTransactionPage() {
  const addTransaction = useAddTransaction();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Нова транзакція
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Запиши дохід або витрату.</p>
      </div>

      <TransactionForm
        className="rounded-2xl border border-border bg-card p-5 sm:p-6"
        pending={addTransaction.isPending}
        submitLabel="Зберегти"
        pendingLabel="Зберігаємо…"
        cancel={
          <Button asChild variant="ghost">
            <Link to="/transactions">Скасувати</Link>
          </Button>
        }
        onSubmit={(values) =>
          addTransaction.mutate(values, {
            onSuccess: () => {
              toast.success("Транзакцію додано");
              void navigate({ to: "/transactions" });
            },
            onError: () => toast.error("Не вдалося зберегти транзакцію. Спробуй ще раз."),
          })
        }
      />
    </div>
  );
}
