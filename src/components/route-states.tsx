import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";

export function RouteError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div role="alert" className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <h1 className="text-lg">Не вдалося завантажити дані</h1>
      <p className="mt-2 text-sm text-muted-foreground">Перевір з'єднання та спробуй ще раз.</p>
      <Button
        className="mt-6"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Спробувати ще раз
      </Button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
      <h1 className="text-lg">Сторінку не знайдено</h1>
      <Button asChild className="mt-6">
        <Link to="/">На головну</Link>
      </Button>
    </div>
  );
}

export function RouteLoading() {
  return (
    <div
      role="status"
      className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground"
    >
      <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
      Завантаження…
    </div>
  );
}
