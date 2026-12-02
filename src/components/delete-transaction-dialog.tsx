import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { formatDate, formatMoney, type Transaction } from "@/lib/finance";

export function DeleteTransactionDialog({
  transaction,
  onCancel,
  onConfirm,
}: {
  transaction: Transaction | null;
  onCancel: () => void;
  onConfirm: (transaction: Transaction) => void;
}) {
  return (
    <AlertDialog open={transaction !== null} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Ви впевнені, що хочете видалити цю транзакцію?</AlertDialogTitle>
          {transaction && (
            <AlertDialogDescription>
              {transaction.description || transaction.category} · {formatMoney(transaction.amount)}{" "}
              · {formatDate(transaction.date)}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Скасувати</AlertDialogCancel>
          <AlertDialogAction
            className={buttonVariants({ variant: "destructive" })}
            onClick={() => transaction && onConfirm(transaction)}
          >
            Видалити
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
