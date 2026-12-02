import type { ReactNode } from "react";

import { LogoMark, LogoText } from "@/components/logo";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex items-center justify-center gap-2.5">
          <LogoMark />
          <LogoText />
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <h1 className="text-xl tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        {footer && <p className="text-center text-sm text-muted-foreground">{footer}</p>}
      </div>
    </div>
  );
}

/** Supabase Auth messages are English; show the common ones in Ukrainian. */
export function authErrorMessage(message: string): string {
  const text = message.toLowerCase();
  if (text.includes("invalid login credentials")) return "Неправильний email або пароль.";
  if (text.includes("email not confirmed")) return "Спершу підтвердь email за посиланням із листа.";
  if (text.includes("already registered")) return "Користувач із таким email уже існує.";
  if (text.includes("password should be at least"))
    return "Пароль має містити щонайменше 6 символів.";
  if (text.includes("rate limit") || text.includes("security purposes"))
    return "Забагато спроб. Зачекай хвилину та спробуй ще раз.";
  if (text.includes("invalid") && text.includes("email")) return "Вкажи правильний email.";
  return "Щось пішло не так. Спробуй ще раз.";
}
