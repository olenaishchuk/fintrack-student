import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { AuthCard, authErrorMessage } from "@/components/auth-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Реєстрація — FinTrack Student" },
      { name: "description", content: "Створи акаунт і почни стежити за своїми фінансами." },
      { property: "og:title", content: "Реєстрація — FinTrack Student" },
      {
        property: "og:description",
        content: "Створи акаунт і почни стежити за своїми фінансами.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string>();

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/", replace: true });
    });
  }, [navigate]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError(undefined);
    if (password.length < 6) {
      setError("Пароль має містити щонайменше 6 символів.");
      return;
    }
    setPending(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin },
    });
    setPending(false);
    if (signUpError) {
      setError(authErrorMessage(signUpError.message));
      return;
    }
    // With email confirmation on there is no session until the link in the email is opened.
    if (data.session) void navigate({ to: "/", replace: true });
    else setSentTo(email.trim());
  }

  const footer = (
    <>
      Вже маєш акаунт?{" "}
      <Link to="/auth" className="font-medium text-primary hover:underline">
        Увійти
      </Link>
    </>
  );

  if (sentTo) {
    return (
      <AuthCard title="Перевір пошту" subtitle={`Ми надіслали лист на ${sentTo}.`} footer={footer}>
        <div className="flex items-start gap-3 text-sm text-muted-foreground">
          <MailCheck className="mt-0.5 size-5 shrink-0 text-primary" />
          <p>Відкрий посилання з листа, щоб підтвердити email, а потім увійди.</p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Реєстрація" subtitle="Створи акаунт за хвилину." footer={footer}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Пароль</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">Щонайменше 6 символів.</p>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full font-semibold" disabled={pending}>
          {pending ? "Створюємо…" : "Зареєструватися"}
        </Button>
      </form>
    </AuthCard>
  );
}
