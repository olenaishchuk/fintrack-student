import { toast } from "sonner";

import { TransactionForm } from "@/components/transaction-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Transaction } from "@/lib/finance";
import { useUpdateTransaction } from "@/lib/transactions-queries";

export function EditTransactionDialog({
  transaction,
  onClose,
}: {
  transaction: Transaction | null;
  onClose: () => void;
}) {
  const updateTransaction = useUpdateTransaction();

  return (
    <Dialog open={transaction !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Редагування транзакції</DialogTitle>
          <DialogDescription>Зміни потрібні поля та збережи.</DialogDescription>
        </DialogHeader>
        {transaction && (
          <TransactionForm
            key={transaction.id}
            initial={transaction}
            pending={updateTransaction.isPending}
            submitLabel="Зберегти зміни"
            pendingLabel="Зберігаємо…"
            cancel={
              <Button type="button" variant="ghost" onClick={onClose}>
                Скасувати
              </Button>
            }
            onSubmit={(values) =>
              updateTransaction.mutate(
                { id: transaction.id, values },
                {
                  onSuccess: () => {
                    toast.success("Зміни збережено");
                    onClose();
                  },
                  onError: () => toast.error("Не вдалося зберегти зміни. Спробуй ще раз."),
                },
              )
            }
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
